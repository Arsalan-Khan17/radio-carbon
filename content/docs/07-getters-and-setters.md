---
title: Getters and setters
description: Read any part of a date, or move the date by setting one.
group: Working with dates
---
In PHP you read `$date->year` and write `$date->year = 2027`. Here one method does both: `date.year()` reads and `date.year(2027)` sets.

## Reading

```ts run title="Common getters"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05:09.123456', 'UTC');

console.log(d.year(), d.month(), d.day());
console.log(d.hour(), d.minute(), d.second(), d.micro());
console.log(d.dayName(), d.shortDayName(), d.monthName());
console.log(d.dayOfWeek(), d.dayOfWeekIso(), d.dayOfYear());
console.log(d.weekOfYear(), d.daysInMonth(), d.quarter());
console.log(d.timestamp(), d.tzName());
```

| Method | Returns |
|---|---|
| `month()` | 1 to 12. |
| `dayOfWeek()` | 0 for Sunday to 6 for Saturday. |
| `dayOfWeekIso()` | 1 for Monday to 7 for Sunday. |
| `dayOfYear()` | 1 to 366. |
| `weekOfYear()` | The ISO week number, 1 to 53. |
| `timestamp()` | Unix seconds. `getTimestampMs()` gives milliseconds. |
| `age()` | Whole years from the date to now. |
| `offset()` | Seconds east of UTC. `utcOffset()` gives minutes. |

ISO weeks belong to the year that holds their Thursday, so the last days of December can be in week 1. Pair `weekOfYear()` with `isoWeekYear()`, not `year()`.

```ts run title="Week numbers around New Year"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2025-12-30');

console.log(d.year(), d.weekOfYear(), d.isoWeekYear());
```

### Units inside units

There is a getter for the position of any unit in a larger one, and for how many fit in it.

```ts run title="Position and count"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05');

console.log(d.hourOfWeek(), d.dayOfQuarter(), d.minuteOfDay());
console.log(d.daysInQuarter(), d.daysInYear(), d.weeksInYear());
```

### By name

```sig
get(name: Unit | string): unknown
```

`get()` reads a part whose name is only known at run time. An unknown name throws `UnknownGetterError`.

## Setting

Each unit method accepts a value. Setters return the date, so they chain.

```ts run title="Setters"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15 14:05:09');

d.year(2027).month(1).day(10);
console.log(d.toDateTimeString());

d.setTime(8, 0);
console.log(d.toDateTimeString());

d.set({ hour: 20, minute: 30 });
console.log(d.toDateTimeString());
```

```sig
set(name: Unit | string | Record<string, unknown>, value?: unknown): this
setDate(year: number, month: number, day: number): this
setTime(hour: number, minute: number, second?: number, microseconds?: number): this
setDateTime(year, month, day, hour, minute, second?, microseconds?): this
setISODate(year: number, week: number, day?: number): this
setTimeFromTimeString(time: string): this
setTimestamp(timestamp: number | string): this
```

### Values that overflow

A value past the end of its unit rolls over, and setting a month overflows when the day does not exist in it. Pass `false` as the second argument to stop at the end of the month.

```ts run title="Overflow when setting"
import { Carbon } from 'radiocarbon';

console.log(Carbon.parse('2026-01-31').month(2).toDateString());
console.log(Carbon.parse('2026-01-31').month(2, false).toDateString());
console.log(Carbon.parse('2026-01-15').day(32).toDateString());
```

### Copying parts from another date

`setDateFrom()`, `setTimeFrom()` and `setDateTimeFrom()` take the day, the time or both from another date.

```ts run title="Combine a day and a time"
import { Carbon } from 'radiocarbon';

const day = Carbon.parse('2026-06-15');
const time = Carbon.parse('2020-01-01 09:45');

console.log(day.setTimeFrom(time).toDateTimeString());
```
