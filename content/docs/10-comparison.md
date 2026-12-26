---
title: Comparison
description: Order dates, test ranges, and ask questions such as “is it a weekend?”.
group: Working with dates
---
Comparison methods take a Carbon date, a `Date`, a Temporal object or a string. Strings are read in the timezone of the date you compare with.

## Order

| Short | Long | True when the date is |
|---|---|---|
| `eq(date)` | `equalTo(date)` | the same instant |
| `ne(date)` | `notEqualTo(date)` | a different instant |
| `gt(date)` | `greaterThan(date)`, `isAfter(date)` | later |
| `gte(date)` | `greaterThanOrEqualTo(date)` | later or the same |
| `lt(date)` | `lessThan(date)`, `isBefore(date)` | earlier |
| `lte(date)` | `lessThanOrEqualTo(date)` | earlier or the same |

```ts run title="Compare instants"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05', 'UTC');

console.log(d.gt('2026-01-01'));
console.log(d.lte('2026-06-15'));
console.log(d.eq(Carbon.parse('2026-06-15 19:05', 'Asia/Karachi')));
```

The second line is `false`: `'2026-06-15'` means midnight, and 14:05 is after it. To compare days, use `isSameDay()`.

### Operators

`<` and `>` work, because dates convert to milliseconds. `==` and `===` do not: they ask whether both sides are the same object.

```ts run title="Operators"
import { Carbon } from 'radiocarbon';

const a = Carbon.parse('2026-06-15');
const b = Carbon.parse('2026-06-15');

console.log(a < Carbon.parse('2026-07-01'));
console.log(a === b, a.eq(b));
```

## Ranges

```sig
between(date1: DateInput, date2: DateInput, equal?: boolean): boolean
betweenIncluded(date1: DateInput, date2: DateInput): boolean
betweenExcluded(date1: DateInput, date2: DateInput): boolean
```

`between()` includes both ends unless `equal` is `false`. The two dates can be in either order.

```ts run title="Inside a range"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-30');

console.log(d.between('2026-06-01', '2026-06-30'));
console.log(d.betweenExcluded('2026-06-01', '2026-06-30'));
console.log(d.between('2026-07-15', '2026-06-01'));
```

## Same unit

`isSame…`, `isCurrent…`, `isNext…` and `isLast…` exist for every unit. They compare calendar units, not durations.

```ts run title="Same day, month, quarter"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05');

console.log(d.isSameDay('2026-06-15 23:00'));
console.log(d.isSameMonth('2026-06-30'));
console.log(d.isSameMonth('2025-06-30'), d.isSameMonth('2025-06-30', false));
console.log(d.isSameQuarter('2026-04-01'));
console.log(Carbon.now().addWeek().isNextWeek());
```

`isSameMonth()` and `isSameQuarter()` also compare the year. Pass `false` as the second argument to ignore it.

## Questions about one date

```ts run title="Weekdays, past and future"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15');

console.log('weekday', d.isWeekday(), 'weekend', d.isWeekend());
console.log('Monday', d.isMonday(), 'Friday', d.isFriday());
console.log('past', d.isPast(), 'future', d.isFuture());
console.log('leap year', d.isLeapYear());
console.log('last of month', d.isLastOfMonth());
console.log('birthday', d.isBirthday('1990-06-15'));
console.log('today', Carbon.now().isToday());
```

`is()` answers the same kind of question from a string or an enum, which suits rules stored as data.

```ts run title="is()"
import { Carbon, Month } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05');

console.log(d.is('2026'), d.is('2026-06'), d.is('June'), d.is('Monday'));
console.log(d.is('2pm'), d.is(Month.July));
```

## Picking a date

```sig
min(date?: DateInput): CarbonBase
max(date?: DateInput): CarbonBase
closest(date1: DateInput, date2: DateInput): CarbonBase
farthest(date1: DateInput, date2: DateInput): CarbonBase
```

`min()` returns the earlier of the two dates and `max()` the later. Without an argument they compare with now.

```ts run title="Earliest, latest, closest"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15');

console.log(d.min('2026-01-01').toDateString());
console.log(d.max('2026-01-01').toDateString());
console.log(d.closest(Carbon.parse('2026-01-01'), Carbon.parse('2026-07-01')).toDateString());
```

`closest()` and `farthest()` return the argument you passed, unchanged. Pass Carbon dates rather than strings if you want to call methods on the result.
