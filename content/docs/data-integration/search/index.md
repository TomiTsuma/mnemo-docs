---
title: "Search"
sidebar_label: "Search"
sidebar_position: 4
description: "Full-text search indexes and the SEARCH statement."
doc_type: overview
---

Mnemosyne has a built-in full-text search. You create a search index on a text column, then ask for the rows that
best match a piece of free text. Results come back ranked by relevance, with a score, using the Okapi BM25 formula.

```mermaid
flowchart LR
    T[(table column)] -->|first SEARCH, and after<br/>any INSERT / UPDATE / DELETE| I[inverted index<br/>words to rows]
    Q["SEARCH idx FOR 'text'"] --> I
    I --> R[ranked rows<br/>doc_id, score, content, rank]
```

The index is a separate structure from the table. It is created empty, filled by the first search, and rebuilt by the
first search after the table changes, so it never needs a manual refresh and a write never has to update it.

## A first search {#first-search}

```sql
CREATE DATABASE docs_search_intro;
USE docs_search_intro;
CREATE TABLE articles (id Int64, title String, body String);
INSERT INTO articles VALUES
  (1, 'Resetting a password', 'How to reset your password and recover a locked account'),
  (2, 'Network errors', 'Troubleshooting network connectivity and HTTP 500 errors'),
  (3, 'Billing FAQ', 'Update your credit card and view monthly invoices'),
  (4, 'Connection pools', 'Resetting the database connection pool and max connections');
CREATE SEARCH_INDEX article_idx ON articles(body);
SEARCH article_idx FOR 'database connection' LIMIT 3;
```

```result
doc_id  score               content                                                     rank
------  ------------------  ----------------------------------------------------------  ----
4       2.4381708673378792  Resetting the database connection pool and max connections  1
(1 row)
```

## Pages {#pages}

| Page | What it covers |
|---|---|
| [`CREATE SEARCH_INDEX`](/docs/data-integration/search/create-search-index) | Creating an index on a table column or a document collection, the `TYPE` label, the BM25 parameters `k1` and `b`. |
| [`SEARCH`](/docs/data-integration/search/search-statement) | The statement, its result columns, the BM25 formula, tokenization and `MATCH ... AGAINST`. |
| [Index maintenance](/docs/data-integration/search/index-maintenance) | How the index stays in sync, the current-database rule, `SHOW`, `DESCRIBE`, `DROP`, persistence. |

The HTTP endpoints `GET /v1/search` and `POST /v1/search/query` return the same results as JSON; they are described in
the [HTTP API](/docs/interfaces/http-api) section.

## What search does not do {#limits}

- No stemming, synonyms or stop words: `reset` does not find `resetting`.
- No phrase queries, boolean operators or wildcards: a query is a bag of words, matched with "any word".
- Only ASCII letters and digits make up words; other bytes separate words.
- It searches one column of one table per index. To search several columns, create an index for each and run each
  `SEARCH`.
- Creating an index does not check that the table or column exists; a wrong name returns no rows and no error.
