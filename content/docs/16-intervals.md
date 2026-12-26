---
title: Intervals
description: CarbonInterval holds a length of time that you can add, total, compare and print.
group: Intervals and periods
---
Use an interval when the length of time is the value: a trial period, a cache lifetime, the time logged on a task.

## Creating an interval

```sig
CarbonInterval.days(value?: number): CarbonInterval
CarbonInterval.create(years?, months?, weeks?, days?, hours?, minutes?, seconds?, microseconds?): CarbonInterval
CarbonInterval.make(interval: unknown, unit?: Unit | string | null): CarbonInterval | null
CarbonInterval.fromString(definition: string): CarbonInterval
```

```ts run title="Create"
import { CarbonInterval } from 'radiocarbon';

console.log(CarbonInterval.days(3).addHours(5).forHumans());
console.log(CarbonInterval.create('P1Y2M10DT2H30M').forHumans());
console.log(CarbonInterval.fromString('2 weeks 3 days').forHumans());
console.log(CarbonInterval.make('90 minutes')?.forHumans());
```

`create()` takes an ISO 8601 duration or separate numbers. `make()` accepts any of these forms, returns `null` for a value of another type, and throws `InvalidFormatError` for text it cannot read. The difference between two dates is an interval too: see [`diff()`](/docs/differences#diff).

## Reading

The fields hold what you put in: `y`, `m`, `d`, `h`, `i` for minutes, `s` and `f` for the fraction of a second. The `total…` methods convert the whole interval to one unit.

```ts run title="Fields and totals"
import { CarbonInterval } from 'radiocarbon';

const interval = CarbonInterval.hours(36).addMinutes(30);

console.log(interval.h, interval.i);
console.log(interval.totalHours(), interval.totalDays());
console.log(interval.toArray());
```

Totals that involve months or years use fixed factors, because an interval on its own does not know which months it covers: one month counts as 4 weeks, so `CarbonInterval.months(1).totalDays()` is 28. For exact figures, use `diffIn…` on two dates.

## cascade

```sig
cascade(): this
```

Intervals do not carry over by themselves: 36 hours stays 36 hours. `cascade()` moves full units up.

```ts run title="Carry over"
import { CarbonInterval } from 'radiocarbon';

console.log(CarbonInterval.hours(36).forHumans());
console.log(CarbonInterval.hours(36).cascade().forHumans());
console.log(CarbonInterval.seconds(98765).cascade().forHumans({ parts: 2 }));
```

## Printing

```sig
forHumans(options?): string
format(format: string): string
spec(): string
```

`forHumans()` takes the [same options](/docs/relative-time#options) as `diffForHumans()` and follows the locale. `format()` uses PHP’s interval codes. `spec()` returns the ISO 8601 duration.

```ts run title="Print"
import { CarbonInterval } from 'radiocarbon';
import 'radiocarbon/locales/es';

const interval = CarbonInterval.create('P1Y2M10DT2H30M');

console.log(interval.forHumans({ parts: 2, join: true }));
console.log(interval.forHumans({ short: true }));
console.log(interval.copy().locale('es').forHumans({ parts: 2, join: true }));
console.log(CarbonInterval.minutes(95).cascade().format('%h:%I'));
console.log(interval.spec());
```

## Arithmetic and comparison

Intervals are mutable, so call `copy()` before changing one that is shared.

```ts run title="Calculate and compare"
import { Carbon, CarbonInterval } from 'radiocarbon';

const session = CarbonInterval.minutes(45);

console.log(session.copy().times(3).cascade().forHumans());
console.log(session.copy().add(CarbonInterval.minutes(20)).cascade().forHumans());
console.log(CarbonInterval.days(2).gt(CarbonInterval.hours(47)));

console.log(Carbon.parse('2026-06-15').add(CarbonInterval.weeks(2)).toDateString());
```
