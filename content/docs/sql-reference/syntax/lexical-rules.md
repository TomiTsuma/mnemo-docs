---
title: "Lexical rules"
sidebar_position: 1
description: "Lexical rules in Mnemosyne."
doc_type: reference
---

## Lexical rules {#lexical}

- A request holds **one statement**.
- Keywords are written in upper case in these docs.
- String literals use single quotes; double a quote to include it: `'it''s'`.
- A column name or alias can be quoted with double quotes or backticks (`"my id"`, `` `day` ``). Table and database names cannot.
- Comments start with `--` or are written `/* ... */`.
- A table can be qualified as `database.table`.
- Some keywords cannot be used as names (for example `publish`); if a name is rejected with
  `Parser: expected table name`, choose another.
