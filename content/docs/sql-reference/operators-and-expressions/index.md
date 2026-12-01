---
title: "Operators and expressions"
sidebar_label: "Operators and expressions"
sidebar_position: 3
description: "Arithmetic, comparison, logic, predicates and CASE."
doc_type: reference
---

| Group | Operators |
|---|---|
| Arithmetic | `+` `-` `*` `/` `%`, unary `-` |
| Comparison | `=` `!=` `<` `>` `<=` `>=` |
| Predicates | `IN`, `NOT IN`, `BETWEEN`, `LIKE`, `IS NULL`, `IS NOT NULL`, `EXISTS` |
| Logic | `NOT`, then `AND`, then `OR` (binding from tightest to loosest) |
| Conditional | `CASE WHEN ... THEN ... ELSE ... END` |

Multiplication, division and modulo bind tighter than addition and subtraction, which bind tighter than
comparisons. Use parentheses when in doubt.

```sql
SELECT 2 + 3 * 4 AS a, (2 + 3) * 4 AS b, 7 % 3 AS m, CASE WHEN 5 BETWEEN 1 AND 9 THEN 'in' ELSE 'out' END AS c;
```

```result
a   b   m  c
--  --  -  --
14  20  1  in
(1 row)
```

A statement may chain at most 4,000 operators and nest at most 200 levels. For `NULL` behaviour see
[NULLs and defaults](/docs/sql-reference/data-types/nulls-and-defaults).
