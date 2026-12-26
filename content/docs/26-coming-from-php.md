---
title: Coming from PHP
description: Most Carbon code translates line by line. These are the differences.
group: Advanced
---
Replace `->` and `::` with a dot, and add parentheses to properties.

```php title="PHP"
$due = Carbon::parse('2026-01-31')->addMonthNoOverflow();
echo $due->year, ' ', $due->isoFormat('LL');
```

```ts run title="JavaScript"
import { Carbon } from 'radiocarbon';

const due = Carbon.parse('2026-01-31').addMonthNoOverflow();
console.log(due.year(), due.isoFormat('LL'));
```

## What changes

| PHP Carbon | Radiocarbon | Reason |
|---|---|---|
| `$d->year` | `d.year()` | An object cannot have a property and a method with the same name. |
| `$d->year = 2027` | `d.year(2027)` | The same. |
| `$d == $other` | `d.eq(other)` | `==` compares object identity. |
| `Carbon::sleep(5)` | `await Carbon.sleep(5)` | JavaScript cannot block. |
| `$d->anything()` with a generic macro | `d.callMacro('anything')` | There is no catch-all for unknown methods. |
| `date_default_timezone_set()` | `setDefaultTimezone()` | It is a PHP function, not a Carbon one. |
| `$interval->invert` | `interval.inverted` | `invert()` is already a method. |
| `diffInRealDays()` and other deprecated methods | not provided | Use the current names, such as `diffInUTCDays()`. |

`CarbonImmutable` is stricter than in PHP: `locale()` and `settings()` return a new date instead of changing the one you call them on.

## Things that stay the same

These surprise people in both languages:

```ts run title="Same as in PHP"
import { Carbon } from 'radiocarbon';

// addMonth() overflows by default.
console.log(Carbon.parse('2026-01-31').addMonth().toDateString());

// diffIn methods are signed and fractional since Carbon 3.
console.log(Carbon.parse('2026-06-15').diffInDays('2026-06-13 12:00'));

// Carbon is mutable.
const d = Carbon.parse('2026-06-15');
d.addDay();
console.log(d.toDateString());
```

Results can also differ where the browser’s timezone database is older or newer than PHP’s. The [compatibility report](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/API-COMPATIBILITY.md#5-behavioural-differences-that-cannot-be-eliminated) lists every known difference.
