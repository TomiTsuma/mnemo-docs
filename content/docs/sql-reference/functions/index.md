---
title: "Functions"
sidebar_label: "Functions"
sidebar_position: 5
description: "Scalar, aggregate and window functions."
doc_type: overview
---

| Page | Contents |
|---|---|
| [Aggregate and window functions](./aggregate-and-window.md) | count, sum, avg, min, max and the functions used with OVER. |
| [Math functions](./math.md) | ABS, SIGN, ROUND, FLOOR, CEIL, TRUNC, SQRT, EXP, LN, LOG2, LOG10, POWER, MOD, GREATEST and LEAST: signatures, NULL handling, exact errors and rounding rules. |
| [String functions](./string.md) | UPPER, LOWER, LENGTH, CONCAT, SUBSTRING, TRIM, REPLACE, STARTS_WITH, ENDS_WITH and CONTAINS: arguments, NULL handling, UTF-8 behaviour and exact errors. |
| [Date and time functions](./date-and-time.md) | YEAR, MONTH, DAY and QUARTER: the only date functions, the arguments they accept, the supported range, and the long list of date functions that do not exist. |
| [Conditional functions](./conditional.md) | IF, COALESCE, IFNULL and NULLIF, plus CASE: argument rules, lazy evaluation, truthiness and exact errors. |

`IF`, `COALESCE` and `IFNULL` are listed with the conditional functions. Full-text matching is done with
[search](/docs/data-integration/search). JSON helpers are `JSONHas`, `JSONExtractString`, `JSONExtractInt`,
`JSONExtractUInt`, `JSONExtractFloat`, `JSONExtractBool` and `JSONExtractRaw`, described with the
[conversion functions](/docs/sql-reference/functions/conversion-and-json).
A function that is not listed is not available and reports an unknown-function error.
