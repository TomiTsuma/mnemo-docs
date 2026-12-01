---
title: "CREATE SEARCH_INDEX"
sidebar_label: "CREATE SEARCH_INDEX"
sidebar_position: 1
description: "Create a full-text search index over a text column of a table, with BM25 ranking."
doc_type: reference
---

`CREATE SEARCH_INDEX` registers a full-text index on a text column. Rows are then found with the
[`SEARCH` statement](/docs/data-integration/search/search-statement) and ranked by relevance with BM25.

## Syntax {#syntax}

```syntax
CREATE SEARCH_INDEX [IF NOT EXISTS] <index_name>
    ON <table> (<column>)
    [TYPE <type>]
    [PROPERTIES (k1 = <number>, b = <number>)]
```

An index can instead read from a document collection, which has no column:

```syntax
CREATE SEARCH_INDEX [IF NOT EXISTS] <index_name>
    ON <document_collection>
    [TYPE <type>]
    [PROPERTIES (k1 = <number>, b = <number>)]
```

| Part | Required | Default | Meaning |
|---|---|---|---|
| `IF NOT EXISTS` | optional | off | Do nothing when an index of that name exists. Without it, a duplicate name is an exception. |
| `<index_name>` | required | | The name used by `SEARCH`. Index names are global: they are not scoped to a database. |
| `ON <table> (<column>)` | required for a table | | The table and the text column to index. Use an unqualified table name. |
| `ON <document_collection>` | | | A collection created with `CREATE DOCUMENT_COLLECTION`, filled through the HTTP API. See [Document collections](#collections). |
| `TYPE <type>` | optional | `BM25` | A label. `BM25`, `FULLTEXT` and `HYBRID` are the names the product uses, but any word is accepted, stored and shown, and none changes how the index ranks. |
| `PROPERTIES (k1 = ..., b = ...)` | optional | `k1 = 1.2`, `b = 0.75` | The BM25 parameters. Values may be quoted (`'1.5'`) or bare (`1.5`). |

The two BM25 parameters:

| Property | Default | Effect |
|---|---|---|
| `k1` | `1.2` | Term-frequency saturation: how quickly extra occurrences of a word stop adding to the score. Larger values let repeated words keep counting. |
| `b` | `0.75` | Length normalisation: `0` ignores document length, `1` scales fully by length relative to the average. |

A value that is not a number is ignored and the default is used. Values are not range-checked.

## Examples {#examples}

Create a table of articles and an index on its `body` column:

```sql
CREATE DATABASE docs_search;
USE docs_search;
CREATE TABLE articles (id Int64, title String, body String);
INSERT INTO articles VALUES
  (1, 'Resetting a password', 'How to reset your password and recover a locked account'),
  (2, 'Network errors', 'Troubleshooting network connectivity and HTTP 500 errors'),
  (3, 'Billing FAQ', 'Update your credit card and view monthly invoices'),
  (4, 'Connection pools', 'Resetting the database connection pool and max connections');
CREATE SEARCH_INDEX article_idx ON articles(body);
SEARCH article_idx FOR 'password reset account';
```

```result
doc_id  score              content                                                  rank
------  -----------------  -------------------------------------------------------  ----
1       3.323514281143079  How to reset your password and recover a locked account  1
(1 row)
```

Set the BM25 parameters, here on the `title` column:

```sql
CREATE SEARCH_INDEX article_title_idx ON articles(title) TYPE BM25 PROPERTIES (k1 = '1.5', b = '0.3');
SEARCH article_title_idx FOR 'billing';
```

```result
doc_id  score               content      rank
------  ------------------  -----------  ----
3       1.2285436778836083  Billing FAQ  1
(1 row)
```

`IF NOT EXISTS` makes the statement idempotent:

```sql
CREATE SEARCH_INDEX IF NOT EXISTS article_idx ON articles(body);
SHOW SEARCH_INDEXES;
```

```result
name               kind          type  parent    target
-----------------  ------------  ----  --------  ------
article_idx        search_index        articles  body
article_title_idx  search_index  BM25  articles  title
(2 rows)
```

`SHOW SEARCH_INDEXES` returns the columns `name`, `kind`, `type`, `parent` (the table or collection) and `target` (the
column). The `type` is empty for an index created without `TYPE`, although such an index ranks with BM25.

```sql
DESCRIBE SEARCH_INDEX article_idx;
```

This returns the `name`, `kind`, `type`, `parent`, `target` and `created_at` of the index as `field` and `value` rows.
`created_at` varies, so the result is not shown.

## Behaviour {#behaviour}

### Nothing is read at creation {#lazy}

`CREATE SEARCH_INDEX` stores the definition and creates an empty index. The rows are read and indexed by the first
`SEARCH` (and again whenever the table changes; see [Index maintenance](/docs/data-integration/search/index-maintenance)).
For that reason creation is fast whatever the size of the table.

### Nothing is checked at creation {#unchecked}

The server does not look for the table or the column when it creates the index. An index on a table or a column
that does not exist is created, and a `SEARCH` on it returns no rows and no error. Check the names with `SHOW SEARCH_INDEXES`
if a search returns nothing unexpectedly.

### What can be indexed {#columns}

Index a `String` column. A column of another type is created without complaint and finds nothing. Rows are indexed as
they are at search time; see the [tokenization rules](/docs/data-integration/search/search-statement#tokenization).

### Names and databases {#names}

An index name is global to the server, not to a database: the same name in two databases is a duplicate.
`SHOW SEARCH_INDEXES` lists the indexes of all databases.
The table is looked up by its bare name in the **current database at search time**, not in the database that was current
when the index was created. Search from the database that holds the table (see
[Index maintenance](/docs/data-integration/search/index-maintenance#current-database)).

### Document collections {#collections}

An index created `ON <collection>` has no column to read from, so it is not rebuilt from a table. Documents reach it
through the HTTP API, `POST /v1/collections/<name>/documents`, and stay in the index until it is dropped.
The [HTTP API](/docs/interfaces/http-api) section covers the HTTP interface in general. The statements that create the
collection and the index run in SQL:

```sql
CREATE DOCUMENT_COLLECTION support_articles;
CREATE SEARCH_INDEX support_idx ON support_articles TYPE BM25;
SEARCH support_idx FOR 'password';
```

```result
doc_id  score  content  rank
------  -----  -------  ----
(0 rows)
```

The index is empty until documents are posted. With a server on port 1143:

```bash
curl -s -X POST http://127.0.0.1:1143/v1/collections/support_articles/documents \
  -H 'Content-Type: application/json' \
  -d '{"documents":[{"id":"doc1","content":"reset your password"},{"id":"doc2","content":"billing invoices"}]}'
```

```json
{"ok": true, "indexed_documents": 2}
```

After that `SEARCH support_idx FOR 'password'` returns `doc1` in `doc_id`: for a collection the document's own `id` is the
`doc_id`; for an index on a table it is the row's position (see [`SEARCH`](/docs/data-integration/search/search-statement#results)).

### Durability {#durability}

The index definition and its contents are written to the server's `data/search` directory when the index is created,
rebuilt or dropped, and read back at startup. Unlike views, search indexes are not restored from the DDL journal;
they have their own files.

## Errors {#errors}

The name is taken:

```sql error="SEARCH_INDEX already exists: article_idx"
CREATE SEARCH_INDEX article_idx ON articles(body);
```

An unknown clause:

```sql error="unexpected token 'WITH' in CREATE SEARCH_INDEX"
CREATE SEARCH_INDEX bad_idx ON articles(body) WITH STEMMING;
```

## See also {#see-also}

- [`SEARCH`](/docs/data-integration/search/search-statement)
- [Index maintenance](/docs/data-integration/search/index-maintenance)
- [HTTP API](/docs/interfaces/http-api), which has the `/v1/search` endpoints and the collection endpoint
