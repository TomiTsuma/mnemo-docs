---
title: "Predicates, logic and CASE"
sidebar_position: 2
description: "IN, BETWEEN, LIKE, AND, OR, NOT and CASE."
doc_type: reference
---


```sql
SELECT 'b' IN ('a', 'b') AS in_list, 5 BETWEEN 1 AND 9 AS between_, 'mnemosyne' LIKE 'mnemo%' AS like_, NOT (1 = 2) AS negated;
```

```result
in_list  between_  like_  negated
-------  --------  -----  -------
1        1         1      1
(1 row)
```

`NOT` binds tighter than `AND`, which binds tighter than `OR`:

```sql
SELECT 1 = 1 OR 1 = 2 AND 1 = 3 AS without_parentheses, (1 = 1 OR 1 = 2) AND 1 = 3 AS with_parentheses;
```

```result
without_parentheses  with_parentheses
-------------------  ----------------
1                    0
(1 row)
```

```sql
SELECT CASE WHEN 15 > 10 THEN 'large' WHEN 15 > 5 THEN 'medium' ELSE 'small' END AS size;
```

```result
size
-----
large
(1 row)
```
