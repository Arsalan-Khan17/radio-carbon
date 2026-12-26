---
title: Basic usage
description: Create a date, read it, change it, compare it and print it.
group: Getting started
---
## Create a date

`Carbon.now()` is the current moment. `Carbon.parse()` reads a string. Both take a timezone as the last argument and otherwise use the default one, which is the timezone of the machine.

```ts run title="Create"
import { Carbon } from 'radiocarbon';

console.log(Carbon.now().toDateTimeString());
console.log(Carbon.now('Asia/Karachi').toDateTimeString());
console.log(Carbon.parse('2026-06-15 14:05:09').toDateTimeString());
console.log(Carbon.parse('tomorrow noon').toDateTimeString());
```

## Read its parts

Every part of a date is a method. Call it with no argument to read, or with a value to set.

```ts run title="Read"
import { Carbon } from 'radiocarbon';

const date = Carbon.parse('2026-06-15 14:05:09');

console.log(date.year(), date.month(), date.day());
console.log(date.dayName(), date.weekOfYear(), date.quarter());
```

Months count from 1, unlike JavaScript’s `Date`.

## Change it

```ts run title="Change"
import { Carbon } from 'radiocarbon';

const date = Carbon.parse('2026-06-15 14:05:09');

date.addDays(10).startOfDay();
console.log(date.toDateTimeString());

const nextMonth = date.copy().addMonth();
console.log(date.toDateString(), nextMonth.toDateString());
```

`Carbon` is mutable, so `date` itself changed. Call `copy()` first, or use [`CarbonImmutable`](/docs/carbon-and-immutable), when other code still needs the original.

## Compare two dates

```ts run title="Compare"
import { Carbon } from 'radiocarbon';

const deadline = Carbon.parse('2026-07-01');

console.log(deadline.gt('2026-06-15'));
console.log(deadline.isSameMonth('2026-07-20'));
console.log(deadline.diffInDays('2026-07-15'));
```

Methods that take a date accept a Carbon date, a string, a JavaScript `Date`, a timestamp or a Temporal object.

## Print it

```ts run title="Print"
import { Carbon } from 'radiocarbon';

const date = Carbon.parse('2026-06-15 14:05:09', 'UTC');

console.log(date.toDateString());
console.log(date.format('D, d M Y'));
console.log(date.isoFormat('LLLL'));
console.log(date.toISOString());
console.log(`${date}`);
```
