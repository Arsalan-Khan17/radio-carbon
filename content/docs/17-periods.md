---
title: Periods
description: CarbonPeriod is a range of dates with a step. Loop over it, filter it and test it.
group: Intervals and periods
---
## Creating a period

```sig
CarbonPeriod.create(start?, interval?, end?, options?): CarbonPeriod
```

Arguments are recognized by type: the first date is the start, an interval is the step, the second date is the end, and a number limits how many dates there are. The step is one day by default. Both ends are included.

```ts run title="Loop over dates"
import { CarbonPeriod } from 'radiocarbon';

for (const day of CarbonPeriod.create('2026-06-01', '2026-06-05')) {
  console.log(day.format('D j M'));
}
```

```ts run title="Steps and limits"
import { CarbonPeriod } from 'radiocarbon';

const dates = (period: CarbonPeriod) => period.toArray().map((d) => d.toDateString());

console.log(dates(CarbonPeriod.create('2026-06-01', '1 week', '2026-06-30')));
console.log(dates(CarbonPeriod.create('2026-06-01', '1 month', 3)));
console.log(dates(CarbonPeriod.create('R3/2026-06-01T00:00:00Z/P1M')));
```

```js alt
import { CarbonPeriod } from 'radiocarbon';

const dates = (period) => period.toArray().map((d) => d.toDateString());

console.log(dates(CarbonPeriod.create('2026-06-01', '1 week', '2026-06-30')));
console.log(dates(CarbonPeriod.create('2026-06-01', '1 month', 3)));
console.log(dates(CarbonPeriod.create('R3/2026-06-01T00:00:00Z/P1M')));
```

### From a date

`daysUntil()`, `weeksUntil()` and the other `…Until()` methods build a period from an existing date.

```ts run title="From a date"
import { Carbon } from 'radiocarbon';

console.log(Carbon.parse('2026-06-01').daysUntil('2026-06-05').count());

const opening = Carbon.parse('2026-06-01 09:00');
console.log(opening.hoursUntil('2026-06-01 17:00', 2).toArray().map((d) => d.format('H:i')));
```

## Reading

| Method | Returns |
|---|---|
| `toArray()` | All dates, as an array. |
| `count()` | How many dates there are. |
| `first()`, `last()` | The first or last date, or `null`. |
| `getStartDate()`, `getEndDate()` | The limits as given. The end is `null` for an open period. |
| `map(fn)` | A generator over the results of `fn`. |

```ts run title="Read a period"
import { CarbonPeriod } from 'radiocarbon';

const period = CarbonPeriod.create('2026-06-01', '3 days', '2026-06-12');

console.log(period.count());
console.log(period.last()?.toDateString(), period.getEndDate()?.toDateString());
console.log([...period.map((d) => d.format('j M'))]);
console.log(String(period));
```

The last date is 10 June, not 12 June, because the step does not land on the end.

## Filtering

```sig
filter(callback: PeriodFilter | string, name?: string | null): this
excludeStartDate(state?: boolean): this
excludeEndDate(state?: boolean): this
```

A filter is a function that returns `true` for the dates to keep, or the name of a Carbon method such as `'isWeekday'`. Filters add up.

```ts run title="Working days without holidays"
import { CarbonPeriod } from 'radiocarbon';

const holidays = ['2026-06-10'];

const days = CarbonPeriod.create('2026-06-08', '2026-06-14')
  .filter('isWeekday')
  .filter((day) => !holidays.includes(day.toDateString()));

console.log([...days.map((d) => d.format('D j M'))]);
```

Return `END_ITERATION` from a filter to stop early. It is exported by the package.

## Periods without an end

A period with no end and no limit can be used in `for…of`, because dates are produced one at a time. Stop the loop yourself. `toArray()` and `count()` throw `EndlessPeriodError`.

```ts run throws title="Open periods"
import { CarbonPeriod } from 'radiocarbon';

const fridays = CarbonPeriod.create('2026-06-05', '1 week');

for (const friday of fridays) {
  if (friday.month() > 6) break;
  console.log(friday.toDateString());
}

fridays.toArray();
```

## Comparing periods

```ts run title="Overlap and contain"
import { CarbonPeriod } from 'radiocarbon';

const booking = CarbonPeriod.create('2026-06-01', '2026-06-10');

console.log(booking.overlaps('2026-06-05', '2026-06-20'));
console.log(booking.overlaps('2026-06-15', '2026-06-20'));
console.log(booking.contains('2026-06-03'));
console.log(booking.isFollowedBy(CarbonPeriod.create('2026-06-11', '2026-06-20')));
```

`CarbonPeriodImmutable` has the same methods, returns a new period from each change, and yields `CarbonImmutable` dates.
