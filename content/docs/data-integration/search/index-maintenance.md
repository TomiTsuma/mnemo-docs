---
title: "Index maintenance"
sidebar_label: "Index maintenance"
sidebar_position: 3
description: "How a search index stays in sync with its table, what survives a restart, and how to list, describe and drop indexes."
doc_type: concept
---

A search index on a table column is a copy of that column in a form that is fast to search. The table is the source
of truth, so the copy has to be refreshed when the table changes. Mnemosyne does this lazily: the index is rebuilt on
the first search after the table changed. This page describes that rule, its consequences, and the statements that
list and drop indexes.

## Staying in sync {#sync}

Every table storage keeps a count of the writes made to it. When an index is built it remembers which table it read
and the count at that moment. Each `SEARCH` compares them:

```mermaid
flowchart TD
    S[SEARCH index FOR '...'] --> E{index empty?}
    E -- yes --> R[rebuild from the table]
    E -- no --> C{table object or<br/>write count changed?}
    C -- yes --> R
    C -- no --> Q[rank documents]
    R --> Q
```

A rebuild reads the whole indexed column, empties the index and adds every row again. Then the query runs.

What this means in practice:

- **`INSERT`, `UPDATE`, `DELETE` and `TRUNCATE` are all picked up.** The next `SEARCH` sees them. The writes themselves
  do nothing to the index and cost nothing extra.
- **`DROP TABLE` followed by `CREATE TABLE` with the same name is picked up** too, because the new table is a different
  object.
- **The first search after any write pays for a rebuild**, proportional to the number of rows. Searches with no write
  between them are served from the index. A workload that alternates a write and a search rebuilds on every search.
- The first search after `CREATE SEARCH_INDEX` builds the index, because it starts empty.
- An index is rebuilt only when it is searched. An index nobody searches costs nothing after it is built.

### Example {#example}

```sql
CREATE DATABASE docs_search_sync;
USE docs_search_sync;
CREATE TABLE notes (id Int64, txt String);
INSERT INTO notes VALUES (1, 'alpha beta'), (2, 'beta gamma');
CREATE SEARCH_INDEX notes_idx ON notes(txt);
SEARCH notes_idx FOR 'beta';
```

```result
doc_id  score               content     rank
------  ------------------  ----------  ----
1       0.1823215567939546  alpha beta  1
2       0.1823215567939546  beta gamma  2
(2 rows)
```

Insert a row, and the next search finds it:

```sql
INSERT INTO notes VALUES (3, 'beta beta delta');
SEARCH notes_idx FOR 'delta';
```

```result
doc_id  score               content          rank
------  ------------------  ---------------  ----
3       0.8781843311849178  beta beta delta  1
(1 row)
```

An `UPDATE` changes what is found:

```sql
UPDATE notes SET txt = 'epsilon beta' WHERE id = 3;
SEARCH notes_idx FOR 'delta';
```

```result
doc_id  score  content  rank
------  -----  -------  ----
(0 rows)
```

A `DELETE` removes a row from the results, and the rows after it move up. `doc_id` is a position (see
[`SEARCH`](/docs/data-integration/search/search-statement#results)), so the row that was third is now second:

```sql
DELETE FROM notes WHERE id = 1;
SEARCH notes_idx FOR 'epsilon';
```

```result
doc_id  score               content       rank
------  ------------------  ------------  ----
2       0.6931471805599453  epsilon beta  1
(1 row)
```

`TRUNCATE TABLE` empties the index at the next search:

```sql
TRUNCATE TABLE notes;
SEARCH notes_idx FOR 'beta';
```

```result
doc_id  score  content  rank
------  -----  -------  ----
(0 rows)
```

## Where the table is looked up {#current-database}

The index stores only the table's bare name. At search time the server looks the table up in the **current database**.
Searching from a database where that name does not exist cannot rebuild the index, so the server answers from the
contents it already holds, which can be out of date, and says nothing. The same happens when the table has been
dropped and not recreated.

```sql
CREATE DATABASE docs_search_other;
USE docs_search_other;
INSERT INTO docs_search_sync.notes VALUES (10, 'zeta beta');
SEARCH notes_idx FOR 'zeta';
```

```result
doc_id  score  content  rank
------  -----  -------  ----
(0 rows)
```

The row was inserted, but no rows are found: the index was built when `notes` was empty, and from this database the
table `notes` cannot be found, so no rebuild happens. After `USE docs_search_sync` the same search finds it:

```sql
USE docs_search_sync;
SEARCH notes_idx FOR 'zeta';
```

```result
doc_id  score                content    rank
------  -------------------  ---------  ----
1       0.28768207245178085  zeta beta  1
(1 row)
```

:::warning[Search from the database that holds the table]
A `SEARCH` run with another database current returns the index's last-built contents, or nothing if it was never built.
It does not report an error. Run `USE <database>` first.
:::

## Listing and describing {#show}

```syntax
SHOW SEARCH_INDEXES
DESCRIBE SEARCH_INDEX <index_name>
```

`SHOW SEARCH_INDEXES` lists the indexes of every database, sorted by name, with the columns `name`, `kind` (always
`search_index`), `type` (the `TYPE` label, empty if none was given), `parent` (the table or collection) and `target` (the
indexed column).

```sql
SHOW SEARCH_INDEXES;
```

```result
name       kind          type  parent  target
---------  ------------  ----  ------  ------
notes_idx  search_index        notes   txt
(1 row)
```

`DESCRIBE SEARCH_INDEX <name>` returns the same attributes plus `created_at` as `field` and `value` rows. The
properties `k1` and `b` are not shown by either statement.

## Dropping {#drop}

```syntax
DROP SEARCH_INDEX [IF EXISTS] <index_name>
```

`DROP SEARCH_INDEX` removes the index, its definition and its files. The table is not touched. There is no `ALTER` for
an index: to change `k1`, `b` or the column, drop it and create it again.

```sql
DROP SEARCH_INDEX notes_idx;
DROP SEARCH_INDEX IF EXISTS notes_idx;
SHOW SEARCH_INDEXES;
```

```result
name  kind  type  parent  target
----  ----  ----  ------  ------
(0 rows)
```

## Persistence {#persistence}

A search index is not part of the DDL journal. The server writes its definition to `data/search/search_catalog.json`
and its documents to `data/search/<index_name>.index.json` when an index is created, rebuilt or dropped, and loads
them again at startup. After a restart `SHOW SEARCH_INDEXES` lists the index, and the first search rebuilds it from the
table, so the results match the table as it is then.

## Limits and failure modes {#limits}

- Table and column names are not validated when the index is created; a wrong name returns empty results (see
  [`CREATE SEARCH_INDEX`](/docs/data-integration/search/create-search-index#unchecked)).
- The tokenizer splits on every non-ASCII-alphanumeric byte and does no stemming (see
  [tokenization](/docs/data-integration/search/search-statement#tokenization)).
- A table of 100,500 rows was fully indexed in testing; no row limit was found.
- Index names are global to the server. Two databases cannot each have an index called `notes_idx`.
- A table dropped after the index was built does not invalidate the index: searches keep returning the old rows until
  the index is dropped or the table is created again.

## Errors {#errors}

```sql error="Search index not found: notes_idx"
DROP SEARCH_INDEX notes_idx;
```

## See also {#see-also}

- [`CREATE SEARCH_INDEX`](/docs/data-integration/search/create-search-index)
- [`SEARCH`](/docs/data-integration/search/search-statement)
