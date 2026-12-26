---
title: Differences
description: Measure the time between two dates, as a number or as an interval.
group: Working with dates
---
## diffIn methods

```sig
diffInDays(date?: DateInput, absolute?: boolean, utc?: boolean): number
diffInHours(date?: DateInput, absolute?: boolean): number
diffInMonths(date?: DateInput, absolute?: boolean, utc?: boolean): number
```

| Argument | Type | Notes |
|---|---|---|
| `date` | `DateInput` | The other date. Now when left out. |
| `absolute` | `boolean` | `true` drops the sign. |
| `utc` | `boolean` | Measure on the UTC timeline. Available from days upward. |

The result is a **signed number with a fraction**, as in Carbon 3. It is positive when `date` is later than the date you call it on.

```ts run title="Signed and fractional"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 12:00');

console.log(d.diffInDays('2026-07-01'));
console.log(d.diffInDays('2026-06-01'));
console.log(d.diffInDays('2026-06-01', true));
console.log(d.diffInMonths('2026-08-30 12:00'));
console.log(d.diffInHours('2026-06-14 12:00'));
```

For whole units, round the result. Use `Math.trunc()` rather than `Math.floor()` if it can be negative.

```ts run title="Whole days"
import { Carbon } from 'radiocarbon';

const start = Carbon.parse('2026-06-15 18:00');
const end = Carbon.parse('2026-06-20 09:00');

console.log(Math.trunc(start.diffInDays(end)));
console.log(start.copy().startOfDay().diffInDays(end.copy().startOfDay()));
```

The first line counts complete 24-hour days. The second counts calendar days, which is what “in 5 days” usually means.

## Weekdays and filters

```sig
diffInWeekdays(date?: DateInput, absolute?: boolean): number
diffInWeekendDays(date?: DateInput, absolute?: boolean): number
diffInDaysFiltered(callback: Filter, date?: DateInput, absolute?: boolean): number
```

`diffInDaysFiltered()` counts the days for which your function returns true.

```ts run title="Count the days that matter"
import { Carbon } from 'radiocarbon';

const start = Carbon.parse('2026-06-01');
const holidays = ['2026-06-10'];

console.log(start.diffInWeekdays('2026-07-01'));
console.log(start.diffInWeekendDays('2026-07-01'));
console.log(
  start.diffInDaysFiltered((day) => day.isWeekday() && !holidays.includes(day.toDateString()), '2026-07-01'),
);
```

## diff

```sig
diff(date?: DateInput, absolute?: boolean): CarbonInterval
```

`diff()` splits the difference into years, months, days and so on. It returns a [`CarbonInterval`](/docs/intervals).

```ts run title="Difference as an interval"
import { Carbon } from 'radiocarbon';

const interval = Carbon.parse('2026-06-15 14:05').diff('2027-08-20 16:00');

console.log(interval.y, interval.m, interval.d, interval.h, interval.i);
console.log(interval.forHumans());
console.log(interval.totalDays());
```

To print a difference as a sentence, see [Relative time](/docs/relative-time).
