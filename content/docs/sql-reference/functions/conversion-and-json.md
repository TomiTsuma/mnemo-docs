---
title: "Conversion and JSON functions"
sidebar_label: "Conversion and JSON"
sidebar_position: 60
description: "Strict and lenient type conversion, and reading values out of JSON text."
doc_type: reference
---

## Conversion {#conversion}

Unlike `CAST`, these are strict: text that is not wholly a number is an error. The `OrNull` forms give `NULL` instead.

| Function | Result |
|---|---|
| `toFloat64(x)`, `toFloat64OrNull(x)` | A number from text or a number |
| `toInt64(x)`, `toInt64OrNull(x)` | A whole number from text, or a number cut toward zero; text such as `2.5` is refused |
| `toString(x)` | The text of a value |

```sql
SELECT toFloat64('2.50') AS f, toInt64('42') AS i, toInt64OrNull('2.5') AS refused, toString(7) AS s;
```

```result
f    i   refused  s
---  --  -------  -
2.5  42  NULL     7
(1 row)
```

```sql error
SELECT toInt64('12abc') AS n;
```

## JSON {#json}

| Function | Result |
|---|---|
| `JSONExtractString(json, key, ...)` | A string value |
| `JSONExtractInt`, `JSONExtractUInt`, `JSONExtractFloat`, `JSONExtractBool` | A number or boolean; `0` or false when missing |
| `JSONExtractRaw(json, key, ...)` | The value as compact JSON text; empty when missing |
| `JSONHas(json, key, ...)` | Whether the path exists |
| `JSONExtractKeys(json, key, ...)` | The keys of the object at the path, as a JSON array of strings; `[]` when the value is not an object |
| `JSONExtractKeysAndValues(json, key, ..., Type)` | The pairs of the object as `[["key", value], ...]`, values read as `Type` (`String`, `Int64`, `UInt64`, `Float64` or `Bool`) |
| `JSONExtractKeysAndValuesRaw(json, key, ...)` | The same, each value as compact JSON text |

Each `key` is an object key or an array index.

```sql
SELECT JSONExtractString('{"a":{"b":["x","y"]}}', 'a', 'b', 1) AS second,
       JSONExtractRaw('{"a":{"b":1}}', 'a') AS raw, JSONHas('{"a":1}', 'z') AS has_z;
```

```result
second  raw      has_z
------  -------  -----
x       {"b":1}  0
(1 row)
```

Arrays are JSON text in this engine, so the key functions return text such as `["a","b"]`; read an element with `JSONExtractString` and an index.

```sql
SELECT JSONExtractKeys('{"a":1,"b":{"c":2}}') AS top_keys,
       JSONExtractKeys('{"a":1,"b":{"c":2}}', 'b') AS inner_keys,
       JSONExtractKeysAndValues('{"a":1,"b":2}', 'Int64') AS pairs,
       JSONExtractKeysAndValuesRaw('{"a":1,"b":{"c":2}}') AS raw_pairs;
```

```result
top_keys   inner_keys  pairs              raw_pairs
---------  ----------  -----------------  -----------------------------
["a","b"]  ["c"]       [["a",1],["b",2]]  [["a","1"],["b","{\"c\":2}"]]
(1 row)
```

## See also {#see-also}

- [String functions](/docs/sql-reference/functions/string)
- [Conditional functions](/docs/sql-reference/functions/conditional)
