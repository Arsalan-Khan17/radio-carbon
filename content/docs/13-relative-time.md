---
title: Relative time
description: Print differences as people say them, such as “3 days ago”.
group: Working with dates
---
## diffForHumans

```sig
diffForHumans(other?: DateInput | HumanDiffOptions, syntax?, short?: boolean, parts?: number, options?: number): string
```

With no argument it compares with now. With a date it compares with that date, and the wording changes from “ago” and “from now” to “before” and “after”.

```ts run title="Relative to now, or to a date"
import { Carbon } from 'radiocarbon';

console.log(Carbon.now().subDays(2).diffForHumans());
console.log(Carbon.now().addHours(5).addMinute().diffForHumans());
console.log(Carbon.parse('2026-06-15').diffForHumans('2026-06-01'));
console.log(Carbon.parse('2026-06-01').diffForHumans('2026-06-15'));
```

The result is rounded down to one unit: 1 day and 23 hours is “1 day ago”. Ask for more parts when that is too coarse.

### Options

Pass an object as the first argument, or as the second after a date.

| Option | Type | Effect |
|---|---|---|
| `other` | `DateInput` | The date to compare with. |
| `parts` | `number` | How many units to print. Default 1. |
| `join` | `boolean` or `string` | `true` joins the parts as a sentence; a string is used as the separator. |
| `short` | `boolean` | Short units, such as `3d`. |
| `syntax` | constant | `Carbon.DIFF_ABSOLUTE` removes “ago” and “from now”. |
| `aUnit` | `boolean` | “a day” instead of “1 day”. |
| `minimumUnit` | `string` | The smallest unit to print. |
| `skip` | `string` or `string[]` | Units to leave out. |
| `options` | flags | Combine with `\|`; see below. |

```ts run title="Options"
import { Carbon } from 'radiocarbon';

const from = Carbon.parse('2024-02-10 08:30');
const other = Carbon.parse('2026-06-15 10:20');

console.log(from.diffForHumans({ other, parts: 3 }));
console.log(from.diffForHumans({ other, parts: 3, join: true }));
console.log(from.diffForHumans({ other, parts: 3, short: true }));
console.log(from.diffForHumans({ other, syntax: Carbon.DIFF_ABSOLUTE }));
console.log(from.diffForHumans({ other, parts: 2, skip: 'month' }));
```

### Flags

| Flag | Effect |
|---|---|
| `Carbon.JUST_NOW` | “just now” for a difference of zero. |
| `Carbon.ONE_DAY_WORDS` | “yesterday” and “tomorrow”. |
| `Carbon.TWO_DAY_WORDS` | “before yesterday” and “after tomorrow”. |
| `Carbon.ROUND`, `Carbon.FLOOR`, `Carbon.CEIL` | How to round the last part. |

```ts run title="Flags"
import { Carbon } from 'radiocarbon';

const words = Carbon.JUST_NOW | Carbon.ONE_DAY_WORDS | Carbon.TWO_DAY_WORDS;

console.log(Carbon.now().diffForHumans({ options: words }));
console.log(Carbon.now().subDay().diffForHumans({ options: words }));
console.log(Carbon.now().addDays(2).addMinute().diffForHumans({ options: words }));

const d = Carbon.parse('2026-06-15 00:00');
console.log(d.diffForHumans('2026-06-16 20:00'));
console.log(d.diffForHumans('2026-06-16 20:00', { options: Carbon.ROUND }));
```

## Shortcuts

| Method | Same as |
|---|---|
| `ago()`, `fromNow()` | `diffForHumans()` relative to now |
| `from(date)`, `since(date)` | `diffForHumans(date)` |
| `to(date)`, `until(date)` | The same difference seen from the other side |
| `timespan(date)` | All the parts, with no “ago” |

```ts run title="Shortcuts"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15');

console.log(d.from('2026-06-20'));
console.log(d.to('2026-06-20'));
console.log(d.timespan('2027-08-20'));
```

## calendar

```sig
calendar(referenceTime?: DateInput, formats?: Record<string, unknown>): string
```

Prints the day relative to today for nearby dates, and a plain date beyond a week.

```ts run title="Calendar wording"
import { Carbon } from 'radiocarbon';

console.log(Carbon.now().setTime(9, 0).calendar());
console.log(Carbon.yesterday().setTime(17, 30).calendar());
console.log(Carbon.now().addDays(3).setTime(12, 0).calendar());
console.log(Carbon.parse('2020-03-01').calendar());
```

All of these follow the [locale](/docs/localization).
