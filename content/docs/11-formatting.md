---
title: Formatting
description: Print a date with PHP letters, localized ISO tokens or a ready-made standard format.
group: Working with dates
---
There are two format languages, as in Carbon. Use `format()` for fixed, machine-friendly or English output. Use `isoFormat()` for text people read, because it follows the date’s locale.

## format

```sig
format(format: string): string
```

`format()` uses PHP’s letters. Any other character is printed as it is. Put a backslash before a letter to print the letter itself, which means two backslashes inside a JavaScript string.

```ts run title="PHP letters"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-05 14:05:09', 'UTC');

console.log(d.format('Y-m-d H:i:s'));
console.log(d.format('D, j M Y'));
console.log(d.format('g:i A'));
console.log(d.format('l jS \\of F Y'));
```

| Letters | Meaning | Example |
|---|---|---|
| `Y` `y` | Year, four or two digits | 2026, 26 |
| `m` `n` | Month, padded or not | 06, 6 |
| `F` `M` | Month name, full or short | June, Jun |
| `d` `j` `S` | Day, padded or not, and its suffix | 05, 5, th |
| `l` `D` `N` | Weekday name, short name, ISO number | Friday, Fri, 5 |
| `H` `G` | Hour from 0 to 23, padded or not | 14, 14 |
| `h` `g` | Hour from 1 to 12, padded or not | 02, 2 |
| `i` `s` | Minutes, seconds | 05, 09 |
| `v` `u` | Milliseconds, microseconds | 000, 000000 |
| `A` `a` | AM or PM, am or pm | PM, pm |
| `P` `O` `e` | Offset, offset without colon, zone name | +00:00, +0000, UTC |
| `W` `z` `t` | ISO week, day of year from 0, days in month | 23, 155, 30 |
| `U` | Unix timestamp | 1780668309 |

`format()` always prints English names. `translatedFormat()` takes the same letters and follows the locale.

## isoFormat

```sig
isoFormat(format: string): string
```

The tokens are those of Moment.js. Put literal text in square brackets.

```ts run title="ISO tokens"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05:09');

console.log(d.isoFormat('dddd, MMMM Do YYYY, h:mm a'));
console.log(d.isoFormat('[Week] W [of] GGGG'));
console.log(d.isoFormat('LT'), '|', d.isoFormat('L'), '|', d.isoFormat('LL'));
console.log(d.isoFormat('LLLL'));
```

| Tokens | Meaning |
|---|---|
| `YYYY` `YY` | Year |
| `MMMM` `MMM` `MM` `M` | Month name, short name, padded, plain |
| `DD` `D` `Do` | Day padded, plain, ordinal |
| `dddd` `ddd` `dd` | Weekday name, short, shortest |
| `HH` `H` `hh` `h` `a` `A` | Hours and meridiem |
| `mm` `ss` `SSS` | Minutes, seconds, milliseconds |
| `W` `GGGG` | ISO week and its year |
| `Z` `z` | Offset, zone |
| `LT` `LTS` `L` `LL` `LLL` `LLLL` | The locale’s own time and date formats |

The `L` tokens are the best choice for interfaces in several languages: each locale puts the parts in its own order.

```ts run title="One format, three locales"
import { Carbon } from 'radiocarbon';
import 'radiocarbon/locales/de';
import 'radiocarbon/locales/es';
import 'radiocarbon/locales/ja';

const d = Carbon.parse('2026-06-15 14:05');

for (const locale of ['de', 'es', 'ja']) {
  console.log(d.copy().locale(locale).isoFormat('LLLL'));
}
console.log(d.copy().locale('de').translatedFormat('l, j. F Y'));
```

## Ready-made formats

```ts run title="Named formats"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05:09', 'UTC');

console.log(d.toDateString());
console.log(d.toTimeString());
console.log(d.toDateTimeString());
console.log(d.toFormattedDateString());
console.log(d.toDayDateTimeString());
console.log(d.toIso8601String());
console.log(d.toISOString());
console.log(d.toRfc2822String());
console.log(d.toCookieString());
```

`toISOString()` always converts to UTC and prints microseconds. `toIso8601String()` keeps the date’s own offset and stops at seconds. For an HTML `datetime-local` input, use `toDateTimeLocalString('minute')`.

## Converting to text

A date used as a string prints `Y-m-d H:i:s`. Change that for one date with `settings()`.

```ts run title="String conversion"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05:09');

console.log(`${d}`);
console.log(`${d.settings({ toStringFormat: 'jS F Y' })}`);
```

## Objects

`toArray()` and `toObject()` return the parts as plain data.

```ts run title="Parts as data"
import { Carbon } from 'radiocarbon';

const { year, month, day, hour, dayOfWeek } = Carbon.parse('2026-06-15 14:05').toArray();

console.log({ year, month, day, hour, dayOfWeek });
```
