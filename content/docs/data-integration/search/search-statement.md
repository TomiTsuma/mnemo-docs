---
title: "SEARCH"
sidebar_label: "SEARCH"
sidebar_position: 2
description: "Find and rank rows by free text with SEARCH <index> FOR '<text>', and filter with MATCH ... AGAINST."
doc_type: reference
---

`SEARCH` runs a free-text query against a [search index](/docs/data-integration/search/create-search-index) and returns
the best-matching documents, most relevant first, each with a BM25 score and a rank.

## Syntax {#syntax}

```syntax
SEARCH <index_name> FOR '<query_text>' [LIMIT <n>]
```

| Part | Required | Default | Meaning |
|---|---|---|---|
| `<index_name>` | required | | An index created with `CREATE SEARCH_INDEX`. |
| `FOR '<query_text>'` | required | | The text to look for, as a quoted string. Anything else after `FOR` is a syntax error. |
| `LIMIT <n>` | optional | `10` | The most rows to return: a non-negative integer. `LIMIT 0` returns nothing. |

`SEARCH` is a statement of its own, not a clause of `SELECT`: you cannot add `WHERE`, `ORDER BY`, a column list or a
join to it. To filter table rows by text inside a `SELECT`, use [`MATCH ... AGAINST`](#match-against).

## Result {#results}

One row per matching document, in descending score order:

| Column | Type | Meaning |
|---|---|---|
| `doc_id` | String | For an index on a table column, the 1-based position of the row among the rows of the table when the index was last built. For a document collection, the `id` given when the document was posted. |
| `score` | Float64 | The BM25 score. Higher is more relevant. Scores are only comparable within one query on one index. |
| `content` | String | The indexed text of the document: for a table, the value of the indexed column. |
| `rank` | UInt64 | 1 for the best match, 2 for the next, and so on. |

:::note[doc_id is a position, not your id column]
For a table-backed index, `doc_id` is the row's position, counted from 1 in the table's current row order, and not the
value of an `id` column. Delete a row and the positions of the rows after it change at the next search. To get your own
key, join on the returned `content` or put the key in the indexed text. The scores in this page use tables whose
`id` equals the position, so the two agree.
:::

A query with no matching documents, an empty query, or a query made only of punctuation returns zero rows and no
error.

## Examples {#examples}

```sql
CREATE DATABASE docs_search_stmt;
USE docs_search_stmt;
CREATE TABLE docs (id Int64, txt String);
INSERT INTO docs VALUES (1, 'alpha beta'), (2, 'beta beta gamma'), (3, 'alpha alpha alpha delta'), (4, 'gamma');
CREATE SEARCH_INDEX docs_idx ON docs(txt);
SEARCH docs_idx FOR 'alpha';
```

```result
doc_id  score               content                  rank
------  ------------------  -----------------------  ----
3       0.9651416438176454  alpha alpha alpha delta  1
1       0.7549127709068711  alpha beta               2
(2 rows)
```

Document 3 contains `alpha` three times and ranks above document 1, which contains it once.

A query with several words matches documents that contain **any** of them, and the score of a document adds up over the
query words it contains:

```sql
SEARCH docs_idx FOR 'alpha gamma';
```

```result
doc_id  score               content                  rank
------  ------------------  -----------------------  ----
3       0.9651416438176454  alpha alpha alpha delta  1
4       0.9186287935131805  gamma                    2
1       0.7549127709068711  alpha beta               3
2       0.64072428455121    beta beta gamma          4
(4 rows)
```

Limit the number of rows:

```sql
SEARCH docs_idx FOR 'alpha gamma' LIMIT 2;
```

```result
doc_id  score               content                  rank
------  ------------------  -----------------------  ----
3       0.9651416438176454  alpha alpha alpha delta  1
4       0.9186287935131805  gamma                    2
(2 rows)
```

Case and punctuation do not matter:

```sql
SEARCH docs_idx FOR 'ALPHA, Gamma!' LIMIT 1;
```

```result
doc_id  score               content                  rank
------  ------------------  -----------------------  ----
3       0.9651416438176454  alpha alpha alpha delta  1
(1 row)
```

No match is an empty result:

```sql
SEARCH docs_idx FOR 'omega';
```

```result
doc_id  score  content  rank
------  -----  -------  ----
(0 rows)
```

## How the score is computed {#ranking}

The index is an inverted index with Okapi BM25 ranking (Robertson and Zaragoza, "The Probabilistic Relevance Framework:
BM25 and Beyond", Foundations and Trends in Information Retrieval, 2009). It is implemented inside Mnemosyne; no
external search library is used. For a document `d` and a query:

```text
score(d) = sum over the distinct words t of the query of
           IDF(t) * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(d) / avglen)) * qtf

IDF(t)   = ln(1 + (N - n + 0.5) / (n + 0.5))
```

| Symbol | Meaning |
|---|---|
| `N` | The number of documents in the index. |
| `n` | The number of documents that contain the word `t`. |
| `tf` | How many times `t` occurs in `d`. |
| `len(d)`, `avglen` | The word count of `d` and the average word count of all documents. |
| `qtf` | How many times `t` occurs in the query. A word repeated in the query counts for more: `alpha alpha` scores exactly twice as much as `alpha`. |
| `k1`, `b` | The index's parameters (defaults `1.2` and `0.75`). |

Only documents that contain at least one query word are scored. The IDF is always positive, so a word that occurs in
every document still adds a small score; there are no stop words.

Ties (scores that differ by less than one millionth) are ordered by the position of the document in the index, so the
order of equal results is stable.

## Tokenization {#tokenization}

Both the indexed text and the query go through the same tokenizer:

- A word is a run of ASCII letters and digits, lowercased.
- Every other byte ends a word, including spaces, punctuation, `_` and `-`. `file_not_found` is the three words
  `file`, `not` and `found`; `Error-404` is `error` and `404`.
- Bytes outside ASCII are separators. A letter such as `é` ends a word instead of being part of it, so a word with an
  accent is cut at the accent.
- There is no stemming and no stop-word list: `reset` does not match `resetting`, and `the` is a word like any other.
- There are no operators. `AND`, `NOT`, quotation marks and `*` are not special: `AND` and `NOT` are searched as the
  words `and` and `not`, a quoted phrase is searched as separate words in any order, and `qui*` finds nothing because
  the `*` is dropped and `qui` is not a word.

## MATCH ... AGAINST {#match-against}

```syntax
MATCH(<column> [, <column> ...]) AGAINST('<text>')
```

An expression for `SELECT` that ranks rows with BM25, with no search index to create. It uses the same formula and
defaults as a search index, so the two give the same score for the same text.

- The statistics (number of rows, average length, how many rows hold each word) come from **all rows of the table**,
  before any `WHERE`. The score of a row is therefore the same in `WHERE`, the select list and `ORDER BY`.
- Several columns are joined with a space into one text per row.
- A row with none of the query words scores `0`, so in `WHERE` it keeps the rows that contain at least one word.
- The column is read once per statement. For repeated searches over a large table, create a search index.

```sql
SELECT id FROM docs WHERE MATCH(txt) AGAINST('gamma delta') ORDER BY id;
```

```result
id
--
2
3
4
(3 rows)
```

In the select list, it returns the score:

```sql
SELECT id, MATCH(txt) AGAINST('alpha') AS relevance FROM docs ORDER BY id;
```

```result
id  relevance
--  ------------------
1   0.7549127709068711
2   0
3   0.9651416438176454
4   0
(4 rows)
```

## Behaviour {#behaviour}

- The index is kept in step with its table by rebuilding it on the first search after a write: see
  [Index maintenance](/docs/data-integration/search/index-maintenance).
- All documents that contain a query word are scored and sorted before `LIMIT` cuts the list, so the cost grows with
  the number of matching documents, not with `n`.
- `doc_id` of an index over a table is the row's position, not a column. To get rows with their scores, use
  `MATCH ... AGAINST`.
- The HTTP search endpoints, `GET /v1/search` and `POST /v1/search/query`, return the matching documents as JSON; see
  the [HTTP API](/docs/interfaces/http-api).

## Errors {#errors}

The index does not exist:

```sql error="Search index not found: no_such_index"
SEARCH no_such_index FOR 'alpha';
```

`FOR` is required, and the query must be a quoted string:

```sql error="expected FOR after search index name"
SEARCH docs_idx 'alpha';
```

```sql error="expected string literal query after FOR"
SEARCH docs_idx FOR alpha;
```

`LIMIT` takes a non-negative integer:

```sql error="expected integer limit after LIMIT"
SEARCH docs_idx FOR 'alpha' LIMIT -1;
```

## See also {#see-also}

- [`CREATE SEARCH_INDEX`](/docs/data-integration/search/create-search-index)
- [Index maintenance](/docs/data-integration/search/index-maintenance)
- [HTTP API](/docs/interfaces/http-api) for `GET /v1/search` and `POST /v1/search/query`
