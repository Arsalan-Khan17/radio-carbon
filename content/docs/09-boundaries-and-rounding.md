---
title: Boundaries and rounding
description: Jump to the start or end of a unit, find a weekday, or round to a step.
group: Working with dates
---
## Start and end of a unit

```sig
startOfMonth(): this
endOfMonth(): this
startOf(unit: Unit | string): this
endOf(unit: Unit | string): this
```

There is a `startOf…` and `endOf…` for every unit up to the millennium. The start is the first microsecond of the unit and the end is the last.

```ts run title="Start and end"
import { CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-17 14:05:09');

console.log(d.startOfDay().toDateTimeString());
console.log(d.endOfMonth().format('Y-m-d H:i:s.u'));
console.log(d.startOfQuarter().toDateString());
console.log(d.startOf('year').toDateString());
```

For “everything in June”, compare with `>= startOfMonth()` and `< startOfMonth()` of the next month. It avoids depending on the last microsecond.

### The first day of the week

`startOfWeek()` follows the locale: Monday in plain English (`en`), Sunday in `en_US`. Pass a day to fix it.

```ts run title="Start of the week"
import { Carbon, CarbonImmutable } from 'radiocarbon';
import 'radiocarbon/locales/en_US';

const d = CarbonImmutable.parse('2026-06-17');

console.log(d.startOfWeek().format('D Y-m-d'));
console.log(d.locale('en_US').startOfWeek().format('D Y-m-d'));
console.log(d.startOfWeek(Carbon.SATURDAY).format('D Y-m-d'));
```

## Finding a weekday

```sig
next(modifier?: string | number | null): this
previous(modifier?: string | number | null): this
nextWeekday(): this
firstOfMonth(dayOfWeek?: number | null): this
lastOfMonth(dayOfWeek?: number | null): this
nthOfMonth(nth: number, dayOfWeek: number): this | false
```

`next()` and `previous()` never return the current day, and set the time to midnight. Days are numbers from 0 for Sunday, available as `Carbon.MONDAY` and so on, or English names. The `…OfMonth` methods also exist for quarters and years.

```ts run title="Find a weekday"
import { Carbon, CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-17 14:05');

console.log(d.next(Carbon.FRIDAY).toDateTimeString());
console.log(d.previous('monday').toDateString());
console.log(d.firstOfMonth(Carbon.MONDAY).toDateString());
console.log(d.lastOfMonth(Carbon.FRIDAY).toDateString());
```

`nthOfMonth()` returns `false` when the month has no such day, so check before using the result.

```ts run title="The fifth Friday"
import { Carbon, CarbonImmutable } from 'radiocarbon';

const june = CarbonImmutable.parse('2026-06-01');

const second = june.nthOfMonth(2, Carbon.TUESDAY);
const fifth = june.nthOfMonth(5, Carbon.FRIDAY);

console.log(second && second.toDateString());
console.log(fifth);
```

## Rounding

```sig
roundHour(precision?: number): this
floorMinutes(precision?: number): this
ceilMinutes(precision?: number): this
roundUnit(unit: string, precision?: number): this
```

`round…` goes to the nearest step, `floor…` down and `ceil…` up. `precision` is the size of the step in that unit, 1 by default.

```ts run title="Round to a step"
import { CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-17 14:08:30');

console.log(d.roundHour().toDateTimeString());
console.log(d.floorMinutes(15).toDateTimeString());
console.log(d.ceilMinutes(15).toDateTimeString());
console.log(d.roundUnit('minute', 5).toDateTimeString());
```
