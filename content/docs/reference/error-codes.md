---
title: "Error codes"
sidebar_position: 4
description: "Error codes in Mnemosyne."
doc_type: reference
---

## Error codes {#error-codes}

| Code | Name | Code | Name |
|---|---|---|---|
| 1000 | `UNKNOWN_ERROR` | 1300 | `NET_ERROR` |
| 1001 | `UNKNOWN_TYPE` | 1301 | `CANNOT_CONNECT` |
| 1002 | `UNKNOWN_DATABASE` | 1302 | `CANNOT_WRITE` |
| 1003 | `UNKNOWN_TABLE` | 1303 | `CANNOT_READ` |
| 1004 | `UNKNOWN_COLUMN` | 1400 | `STORAGE_ERROR` |
| 1005 | `UNKNOWN_FUNCTION` | 1401 | `CANNOT_OPEN_FILE` |
| 1100 | `SYNTAX_ERROR` | 1402 | `CANNOT_MKDIR` |
| 1101 | `BAD_TYPE_NAME` | 1403 | `PARTIAL_KILLED` |
| 1102 | `ILLEGAL_TYPE` | 1404 | `CORRUPT_DATA` |
| 1200 | `NO_DATA` | 1500 | `AUTHENTICATION_FAILED` |
| 1201 | `TOO_LARGE_STRING` | 1501 | `ACCESS_DENIED` |
| 1202 | `MEMORY_LIMIT_EXCEED` | 1600 | `DEPENDENCY_CONFLICT` |
| 1204 | `QUERY_TIMEOUT` | 9900 | `LOGICAL_ERROR` |
| 9901 | `NOT_IMPLEMENTED` | 9902 | `INCORRECT_DATA` |

A response carries the message and the HTTP status, see [HTTP errors](/docs/interfaces/http-api/errors#errors).
