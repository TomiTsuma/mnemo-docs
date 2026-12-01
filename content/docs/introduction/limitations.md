---
title: "Limitations"
sidebar_position: 2
description: "Limitations in Mnemosyne."
doc_type: reference
---

## Know the limits {#limits}

- Statements run **one at a time** on one server. It scales up, not out.
- Replica groups and shard groups do **not** distribute data.
- No multi-statement transactions.
- No `Nullable`, `Array`, `UUID`, `Bool` or `Decimal` column types in this release; see
  [data types](/docs/sql-reference/data-types).
- Plain HTTP only; terminate TLS in front of it.
