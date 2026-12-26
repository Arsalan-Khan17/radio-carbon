---
title: Enums
description: WeekDay, Month and Unit replace bare numbers and strings.
group: Intervals and periods
---
The enums mirror Carbon’s PHP enums. You can pass them wherever Carbon takes a day, a month or a unit. Each case has a `name` and a `value`.

```ts run title="Use enums as arguments"
import { CarbonImmutable, Month, Unit } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-17 14:05');

console.log(d.startOf(Unit.Month).toDateString());
console.log(d.add(Unit.Week, 2).toDateString());
console.log(CarbonImmutable.create(2026, Month.February, 1)?.toDateString());
```

## WeekDay

Values run from 0 for Sunday to 6 for Saturday, like `dayOfWeek()`.

```ts run title="WeekDay"
import { Carbon, WeekDay } from 'radiocarbon';

const d = Carbon.parse('2026-06-15');

console.log(d.dayOfWeek() === WeekDay.Monday.value);
console.log(WeekDay.Friday.next(d).toDateString());
console.log(WeekDay.from(3).name, WeekDay.fromNumber(-1).name);
console.log(WeekDay.cases().map((day) => day.name));
```

`from()` throws `ValueError` for an unknown value and `tryFrom()` returns `null`. `fromNumber()` wraps any integer into range.

## Month

```ts run title="Month"
import { Month } from 'radiocarbon';

console.log(Month.February.value);
console.log(Month.February.ofTheYear(2028).endOfMonth().toDateString());
console.log(Month.fromName('August').value);
```

## Unit

```ts run title="Unit"
import { Unit } from 'radiocarbon';
import 'radiocarbon/locales/fr';

console.log(Unit.Day.interval(3).forHumans());
console.log(Unit.Hour.plural(), Unit.Hour.plural('fr'));
console.log(Unit.cases().map((unit) => unit.value));
```
