---
title: "Running statements"
sidebar_position: 1
description: "Running statements in Mnemosyne."
doc_type: reference
---

## Run a statement {#query}

```bash
# GET: the statement is URL encoded
curl -u admin:$MNEMO_ADMIN_PASSWORD 'http://localhost:1143/query?query=SELECT+1&format=JSON'

# POST: the body is the statement; use this for long statements
curl -u admin:$MNEMO_ADMIN_PASSWORD --data-binary 'SHOW DATABASES' http://localhost:1143/query
```

One request runs one statement. A second statement after `;` is a syntax error (a single trailing `;` is fine). A request larger than 65,536 bytes is rejected with `413`.

A successful response in the default `JSON` format:

```json
{
  "rows": 2,
  "columns": ["id"],
  "data": [[1], [2]],
  "duration_ms": 1.66,
  "bytes_read": 0,
  "bytes_written": 0
}
```

DDL and `INSERT` answer with one column, `result`, holding `OK`. `UPDATE` and `DELETE` answer with
`rows_updated` and `rows_deleted`.

`format=CSV` and `format=TSV` currently produce the **same** output: a tab-separated header and rows, each line
ending with a tab, followed by a line such as `0 rows in 0.08 ms`. Values are not quoted. Use `JSON` in programs.
