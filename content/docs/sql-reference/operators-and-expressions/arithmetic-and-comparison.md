---
title: "Arithmetic and comparison"
sidebar_position: 1
description: "Arithmetic and comparison operators and their precedence."
doc_type: reference
---


```sql
SELECT 7 + 2 AS add, 7 - 2 AS sub, 7 * 2 AS mul, 7 / 2 AS quotient, 7 % 2 AS rest, 2 + 3 * 4 AS precedence;
```

```result
add  sub  mul  quotient  rest  precedence
---  ---  ---  --------  ----  ----------
9    5    14   3.5       1     14
(1 row)
```

```sql
SELECT 2 = 2 AS eq, 2 != 3 AS ne, 2 <> 3 AS ne2, 2 < 3 AS lt, 3 >= 3 AS ge;
```

```result
eq  ne  ne2  lt  ge
--  --  ---  --  --
1   1   1    1   1
(1 row)
```
