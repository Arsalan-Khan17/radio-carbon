---
title: Arithmetic
description: Add and subtract time, and decide what happens when months have different lengths.
group: Working with dates
---
## Adding and subtracting units

Every unit has `add…` and `sub…` methods in singular and plural: microseconds, milliseconds, seconds, minutes, hours, days, weekdays, weeks, months, quarters, years, decades, centuries and millennia.

```sig
addDays(value?: number): this
subMonths(value?: number, anchorDay?: number | null): this
addWeekdays(value?: number): this
```

`value` defaults to 1. A negative value goes the other way. The methods return the date itself for `Carbon` and a new date for `CarbonImmutable`.

```ts run title="Add and subtract"
import { CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-15 14:05:09');

console.log(d.addDays(10).toDateTimeString());
console.log(d.subWeeks(2).toDateTimeString());
console.log(d.addHours(3).addMinutes(30).toDateTimeString());
console.log(d.addHours(1.5).toDateTimeString());
console.log(d.addDays(-1).toDateTimeString());
```

## Month overflow

One month after 31 January is not obvious. By default Carbon keeps the day number and overflows into March. The `NoOverflow` methods stop at the last day of the month.

```ts run title="Overflow or stop"
import { Carbon } from 'radiocarbon';

console.log(Carbon.parse('2026-01-31').addMonth().toDateString());
console.log(Carbon.parse('2026-01-31').addMonthNoOverflow().toDateString());

console.log(Carbon.parse('2028-02-29').addYear().toDateString());
console.log(Carbon.parse('2028-02-29').addYearNoOverflow().toDateString());
```

For subscriptions, invoices and anything described as “monthly”, use `NoOverflow`. To make that the default, change the setting on one date or on a [factory](/docs/factories-and-settings):

```ts run title="Change the default"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-01-31').settings({ monthOverflow: false });

console.log(d.addMonth().toDateString());
```

Repeated steps lose the original day: after stopping at 28 February, the next month gives 28 March. Pass the anchor day as the second argument to keep it.

```ts run title="Keep the billing day"
import { CarbonImmutable } from 'radiocarbon';

let plain = CarbonImmutable.parse('2026-01-31');
let anchored = plain;

for (let i = 0; i < 3; i++) {
  plain = plain.addMonthNoOverflow();
  anchored = anchored.addMonthNoOverflow(1, 31);
  console.log(plain.toDateString(), anchored.toDateString());
}
```

## Weekdays

`addWeekdays()` and `subWeekdays()` count Monday to Friday and skip weekends. They know nothing about public holidays.

```ts run title="Working days"
import { Carbon } from 'radiocarbon';

const friday = Carbon.parse('2026-06-19 16:00');

console.log(friday.copy().addWeekday().format('D Y-m-d H:i'));
console.log(friday.copy().addWeekdays(10).format('D Y-m-d H:i'));
```

## add and sub

```sig
add(unit: Unit | string | number | IntervalLike, value?: number | string | Unit): this
sub(unit: Unit | string | number | IntervalLike, value?: number | string | Unit): this
```

The general form takes a number and a unit, a phrase, a plain object, or a [`CarbonInterval`](/docs/intervals). Use it when the amount or the unit comes from data.

```ts run title="Amounts from data"
import { CarbonImmutable, CarbonInterval, Unit } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-15');

console.log(d.add(3, 'days').toDateString());
console.log(d.add(Unit.Month, 2).toDateString());
console.log(d.sub('1 week 2 days').toDateString());
console.log(d.add({ months: 1, days: 3 }).toDateString());
console.log(d.add(CarbonInterval.weeks(2)).toDateString());
```

## Hours across a clock change

Adding hours moves along the real timeline. Adding days keeps the wall-clock time. The two differ on the day the clocks change.

```ts run title="24 hours or one day"
import { CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-03-28 12:00', 'Europe/London');

console.log(d.addHours(24).toIso8601String());
console.log(d.addDay().toIso8601String());
```
