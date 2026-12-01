---
title: "Document collection"
sidebar_position: 10
description: "A named set of documents that a search index can cover."
doc_type: reference
---

Documents are added over the [HTTP API](/docs/interfaces/http-api). See [creating a search index](./create-search-index.md).

## Syntax {#syntax}

```syntax
CREATE DOCUMENT_COLLECTION <collection> [STORAGE_UNIT <unit>]
SHOW DOCUMENT_COLLECTIONS
DESCRIBE DOCUMENT_COLLECTION <collection>
DROP DOCUMENT_COLLECTION <collection>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE DOCUMENT_COLLECTION support_tickets;
CREATE SEARCH_INDEX ticket_text ON support_tickets TYPE BM25;
SHOW DOCUMENT_COLLECTIONS;
DESCRIBE DOCUMENT_COLLECTION support_tickets;
```
