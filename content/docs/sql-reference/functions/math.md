---
title: "Math functions"
sidebar_label: "Math"
sidebar_position: 30
description: "ABS, SIGN, ROUND, FLOOR, CEIL, TRUNC, SQRT, EXP, LN, LOG2, LOG10, POWER, MOD, GREATEST and LEAST: signatures, NULL handling, exact errors and rounding rules."
doc_type: reference
---

Mnemosyne has 15 math functions plus the aliases `ceiling` and `pow`. Function names are case-insensitive: `abs`, `ABS` and `Abs` call the same function.

All of them follow the same rules:

- **NULL in, NULL out.** If a required argument is `NULL` the result is `NULL`. The exception is `greatest` and `least`, which skip `NULL` arguments.
- **Numeric arguments only.** A string (even `'5'`) or a boolean (`TRUE`, `1 > 0`) raises `<NAME>: needs a numeric argument`. The server does not convert text to numbers for you; use [`CAST`](/docs/sql-reference/functions).
- **The argument count is checked**, and the message names the function in upper case: `ABS: expects 1 argument(s), got 0`.
- **A `NaN` or infinite result becomes `NULL`.** `exp(710)`, `power(0, -1)` and `power(-8, 1/3)` all return `NULL`; no exception is raised.
- Most functions compute in `Float64`. A `Float64` cannot hold every integer above 2^53 exactly; the functions that keep integers exact are called out below.

:::note[TRUNCATE is a reserved word]
`TRUNC` works, but its usual alias `TRUNCATE` is a reserved keyword of the SQL grammar, so `SELECT truncate(2.7)` fails to parse with `Parser: unexpected token 'truncate'`. Use `trunc`.
:::

## abs {#abs}

```syntax
abs(x)
```

Absolute value. An integer argument gives an `Int64`, any other number gives a `Float64`.

```sql
SELECT abs(-5) AS int_arg, abs(-2.5) AS float_arg, abs(NULL) AS null_arg;
```

```result
int_arg  float_arg  null_arg
-------  ---------  --------
5        2.5        NULL
(1 row)
```

`abs` of the smallest `Int64` wraps instead of raising an error, because +9223372036854775808 does not fit in an `Int64`:

```sql
SELECT abs(-9223372036854775807 - 1) AS smallest_int64;
```

```result
smallest_int64
--------------------
-9223372036854775808
(1 row)
```

```sql error="ABS: needs a numeric argument"
SELECT abs('5') AS r;
```

## sign {#sign}

```syntax
sign(x)
```

`-1`, `0` or `1` according to the sign of `x`. The result is a `Float64` (it prints as `-1`, `0`, `1`).

```sql
SELECT sign(-3) AS negative, sign(0) AS zero, sign(2.5) AS positive, sign(NULL) AS null_arg;
```

```result
negative  zero  positive  null_arg
--------  ----  --------  --------
-1        0     1         NULL
(1 row)
```

## round {#round}

```syntax
round(x [, digits])
```

| Argument | Meaning |
|---|---|
| `x` | A number. |
| `digits` | Optional integer, default `0`. A negative value rounds to tens, hundreds and so on. |

Rounds half away from zero (`round(2.5)` is `3`, `round(-2.5)` is `-3`). An integer `x` with `digits >= 0` is returned unchanged and stays an exact `Int64`; every other case returns a `Float64`. The computation is `round(x * 10^digits) / 10^digits` in binary floating point, so a decimal that is not exactly representable rounds the way its binary value says: `round(1.005, 2)` is `1`, not `1.01`.

```sql
SELECT round(2.5) AS half_up, round(-2.5) AS half_away, round(3.14159, 2) AS two_digits,
       round(1234, -2) AS hundreds, round(1.005, 2) AS binary_case, round(NULL) AS null_arg;
```

```result
half_up  half_away  two_digits  hundreds  binary_case  null_arg
-------  ---------  ----------  --------  -----------  --------
3        -3         3.14        1200      1            NULL
(1 row)
```

An integer is exact when `digits` is zero or positive:

```sql
SELECT round(9007199254740993) AS exact_integer;
```

```result
exact_integer
----------------
9007199254740993
(1 row)
```

`digits` must be an integer. A `NULL` `digits` gives `NULL`. A text `digits` is not validated and also returns `NULL`, and a `digits` large enough to overflow `10^digits` returns `NULL` as well (the `NaN` rule above).

```sql error="ROUND: expects 1 to 2 argument(s), got 3"
SELECT round(1, 2, 3) AS r;
```

## floor {#floor}

```syntax
floor(x)
```

Largest whole number not above `x`. The result is always a `Float64`, so an integer argument above 2^53 loses its low digits.

```sql
SELECT floor(2.7) AS up, floor(-2.1) AS down, floor(5) AS whole, floor(9007199254740993) AS above_2_53;
```

```result
up  down  whole  above_2_53
--  ----  -----  ----------------
2   -3    5      9007199254740992
(1 row)
```

## ceil {#ceil}

```syntax
ceil(x)
ceiling(x)
```

Smallest whole number not below `x`. `ceiling` is an alias. The result is a `Float64`.

```sql
SELECT ceil(2.1) AS up, ceiling(-2.1) AS toward_zero, ceil(-0.5) AS minus_half;
```

```result
up  toward_zero  minus_half
--  -----------  ----------
3   -2           0
(1 row)
```

## ceiling {#ceiling}

Alias of [`ceil`](#ceil).

## trunc {#trunc}

```syntax
trunc(x)
```

Removes the fractional part (rounds toward zero). The result is a `Float64`. The alias `TRUNCATE` cannot be used, see the note at the top of this page.

```sql
SELECT trunc(2.7) AS positive, trunc(-2.7) AS negative;
```

```result
positive  negative
--------  --------
2         -2
(1 row)
```

```sql error="Parser: unexpected token 'truncate'"
SELECT truncate(2.7) AS r;
```

## sqrt {#sqrt}

```syntax
sqrt(x)
```

Square root as a `Float64`. A negative `x` raises an exception.

```sql
SELECT sqrt(16) AS exact, sqrt(2) AS irrational, sqrt(NULL) AS null_arg;
```

```result
exact  irrational          null_arg
-----  ------------------  --------
4      1.4142135623730951  NULL
(1 row)
```

```sql error="SQRT: cannot take the square root of a negative number"
SELECT sqrt(-1) AS r;
```

## exp {#exp}

```syntax
exp(x)
```

`e` raised to `x`, as a `Float64`. A result too large for a `Float64` (`x` above about 709.78) is `NULL`.

```sql
SELECT exp(0) AS zero, exp(1) AS e, exp(709) AS large, exp(710) AS overflow;
```

```result
zero  e                  large                   overflow
----  -----------------  ----------------------  --------
1     2.718281828459045  8.218407461554972e+307  NULL
(1 row)
```

## ln {#ln}

```syntax
ln(x)
```

Natural logarithm as a `Float64`. `x` must be greater than zero.

```sql
SELECT ln(1) AS zero, ln(2.718281828459045) AS one;
```

```result
zero  one
----  ---
0     1
(1 row)
```

```sql error="LN: needs a positive argument"
SELECT ln(0) AS r;
```

## log2 {#log2}

```syntax
log2(x)
```

Base 2 logarithm. `x` must be greater than zero.

```sql
SELECT log2(8) AS three, log2(1) AS zero;
```

```result
three  zero
-----  ----
3      0
(1 row)
```

```sql error="LOG2: needs a positive argument"
SELECT log2(-1) AS r;
```

## log10 {#log10}

```syntax
log10(x)
```

Base 10 logarithm. `x` must be greater than zero.

```sql
SELECT log10(1000) AS three, log10(1) AS zero;
```

```result
three  zero
-----  ----
3      0
(1 row)
```

```sql error="LOG10: needs a positive argument"
SELECT log10(0) AS r;
```

:::note
There is no `LOG(x)` or `LOG(base, x)`; see the [unsupported list](/docs/sql-reference/functions).
:::

## power {#power}

```syntax
power(base, exponent)
pow(base, exponent)
```

`base` raised to `exponent`, always as a `Float64`. `pow` is an alias. A `NULL` in either argument gives `NULL`. A result that is not a finite number (a negative base with a fractional exponent, `0` to a negative power, overflow) is `NULL`.

```sql
SELECT power(2, 10) AS integer_power, pow(2, 0.5) AS root, power(2, -1) AS negative_exponent,
       power(2, 64) AS beyond_int64, power(-8, 1/3) AS undefined, power(NULL, 2) AS null_arg;
```

```result
integer_power  root                negative_exponent  beyond_int64          undefined  null_arg
-------------  ------------------  -----------------  --------------------  ---------  --------
1024           1.4142135623730951  0.5                18446744073709551616  NULL       NULL
(1 row)
```

## pow {#pow}

Alias of [`power`](#power).

## mod {#mod}

```syntax
mod(dividend, divisor)
```

Remainder of the division. With two integer arguments the result is an `Int64` and takes the sign of the dividend (`mod(-10, 3)` is `-1`, `mod(10, -3)` is `1`). If either argument is not an integer the result is the floating point `fmod`, a `Float64`. The operator `%` is the same operation, see [operators as functions](/docs/sql-reference/functions).

```sql
SELECT mod(10, 3) AS r1, mod(-10, 3) AS r2, mod(10, -3) AS r3, mod(10.5, 3) AS r4,
       mod(9007199254740993, 10) AS exact_integer, mod(NULL, 3) AS null_arg;
```

```result
r1  r2  r3  r4   exact_integer  null_arg
--  --  --  ---  -------------  --------
1   -1  1   1.5  3              NULL
(1 row)
```

A zero integer divisor raises an exception; a zero float divisor gives `NULL`:

```sql
SELECT mod(10, 0.0) AS float_zero;
```

```result
float_zero
----------
NULL
(1 row)
```

```sql error="MOD: division by zero"
SELECT mod(10, 0) AS r;
```

:::warning[Two defects in integer remainder]
`mod(-9223372036854775807 - 1, -1)` (the smallest `Int64` modulo `-1`) and the equivalent `%` expression terminate the server process instead of raising an exception. An integer above 9223372036854775807 (the `UInt64` range) is read as a negative `Int64`: `mod(18446744073709551615, 10)` returns `-1`. Avoid both inputs.
:::

## greatest {#greatest}

```syntax
greatest(x1 [, x2, ...])
```

The largest argument, with its original type. `NULL` arguments are skipped; the result is `NULL` only if every argument is `NULL`. If every non-`NULL` argument is a number the comparison is numeric. If any argument is text, **all of them are compared as text** (`greatest(3, 'a')` is `'a'`, and `greatest('10', '9')` is `'9'`). At least one argument is required.

```sql
SELECT greatest(1, 5, 3) AS numbers, greatest(1, 2.5) AS mixed_numbers, greatest('a', 'c', 'b') AS text,
       greatest(1, NULL, 3) AS skips_null, greatest(NULL, NULL) AS all_null, greatest('10', '9') AS text_order;
```

```result
numbers  mixed_numbers  text  skips_null  all_null  text_order
-------  -------------  ----  ----------  --------  ----------
5        2.5            c     3           NULL      9
(1 row)
```

```sql error="GREATEST: expects at least one argument"
SELECT greatest() AS r;
```

## least {#least}

```syntax
least(x1 [, x2, ...])
```

The smallest argument; the same rules as [`greatest`](#greatest).

```sql
SELECT least(1, 5, 3) AS numbers, least(1.5, 2) AS mixed_numbers, least('b', 'a') AS text,
       least(NULL, NULL, 3) AS skips_null, least(10, '9') AS number_vs_text;
```

```result
numbers  mixed_numbers  text  skips_null  number_vs_text
-------  -------------  ----  ----------  --------------
1        1.5            a     3           10
(1 row)
```

```sql error="LEAST: expects at least one argument"
SELECT least() AS r;
```

## See also

- [Functions overview and A to Z index](/docs/sql-reference/functions)
- [Operators as functions](/docs/sql-reference/functions): `+ - * / %` and comparisons.
- [Type conversion](/docs/sql-reference/functions)
