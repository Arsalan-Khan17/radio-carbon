---
title: Home
description: Examples on the landing page
---
```ts run auto title="Ship dates, the Carbon way"
import { Carbon } from 'radiocarbon';

const invoice = Carbon.parse('2026-01-31');
const due = invoice.copy().addMonthNoOverflow();

console.log(due.toDateString());
console.log(due.isoFormat('dddd, MMMM Do YYYY'));
console.log(due.diffForHumans(invoice));
console.log(due.isWeekend(), due.copy().nextWeekday().toDateString());
```

## Parsing
Read dates the way people write them. The parser is a port of PHP’s own, so relative phrases, ISO 8601, RFC 2822 and custom formats all work. [Parsing dates](/docs/parsing-dates)

```ts run title="Parsing"
import { Carbon } from 'radiocarbon';

const inputs = [
  'first monday of january 2027',
  'last day of february 2028',
  '2026-06-15T10:20:30+05:00',
  'Sat, 28 Feb 2026 18:30:00 +0000',
];

for (const input of inputs) {
  console.log(Carbon.parse(input).toIso8601String());
}
```

## Arithmetic
Add and subtract any unit from microseconds to millennia. You decide what happens when a month is too short. [Arithmetic](/docs/arithmetic)

```ts run title="Arithmetic"
import { Carbon } from 'radiocarbon';

const start = Carbon.parse('2028-01-31');

console.log(start.copy().addMonth().toDateString());
console.log(start.copy().addMonthNoOverflow().toDateString());
console.log(start.copy().addWeekdays(10).toDateString());
console.log(start.copy().sub('2 weeks 3 days').toDateString());
```

## Comparison
Ask direct questions about dates, across timezones, without comparing timestamps by hand. [Comparison](/docs/comparison)

```ts run title="Comparison"
import { Carbon } from 'radiocarbon';

const karachi = Carbon.parse('2026-06-15 17:00', 'Asia/Karachi');
const london = Carbon.parse('2026-06-15 13:00', 'Europe/London');

console.log(karachi.eq(london));
console.log(karachi.between('2026-06-01', '2026-06-30'));
console.log(karachi.isWeekday(), karachi.isMonday());
```

## Formatting
PHP format letters, localized ISO tokens and ready-made strings for the common standards. [Formatting](/docs/formatting)

```ts run title="Formatting"
import { Carbon } from 'radiocarbon';

const date = Carbon.parse('2026-06-15 14:05:09', 'UTC');

console.log(date.format('D, d M Y H:i'));
console.log(date.isoFormat('dddd, MMMM Do YYYY, h:mm a'));
console.log(date.toDayDateTimeString());
console.log(date.toRfc7231String());
```

## Relative time
Turn a difference into a sentence, with as much or as little detail as the interface needs. [Relative time](/docs/relative-time)

```ts run title="Relative time"
import { Carbon } from 'radiocarbon';

const opened = Carbon.now().subDays(3).subHours(4);

console.log(opened.diffForHumans());
console.log(opened.diffForHumans({ parts: 2, join: true }));
console.log(opened.diffForHumans({ short: true }));
console.log(Carbon.parse('2025-03-01').timespan('2026-06-15'));
```

## Time zones
Convert an instant or keep the wall-clock time. Daylight saving changes come from Temporal’s timezone rules. [Time zones](/docs/timezones)

```ts run title="Time zones"
import { Carbon } from 'radiocarbon';

const call = Carbon.parse('2026-06-15 12:00', 'UTC');

for (const zone of ['America/New_York', 'Asia/Karachi', 'Asia/Tokyo']) {
  console.log(zone, call.copy().setTimezone(zone).format('D H:i P'));
}
```

## Localization
Carbon’s 824 locales, with each language’s own grammar for dates and relative time. [Localization](/docs/localization)

```ts run title="Localization"
import { Carbon } from 'radiocarbon';
import 'radiocarbon/locales/fr';
import 'radiocarbon/locales/ur';
import 'radiocarbon/locales/ja';

const date = Carbon.parse('2026-06-15 14:05');

for (const locale of ['fr', 'ur', 'ja']) {
  console.log(date.copy().locale(locale).isoFormat('LLLL'));
  console.log(date.copy().locale(locale).diffForHumans('2026-06-20'));
}
```

## Intervals and periods
Treat durations and date ranges as values. Add them, compare them, filter them, loop over them. [Periods](/docs/periods)

```ts run title="Intervals and periods"
import { CarbonInterval, CarbonPeriod } from 'radiocarbon';

const sprint = CarbonPeriod.create('2026-06-01', '2026-06-14');
const working = sprint.filter('isWeekday');

console.log(working.count(), 'working days');
console.log(CarbonInterval.minutes(135).cascade().forHumans());

for (const day of CarbonPeriod.create('2026-06-01', '1 week', '2026-06-30')) {
  console.log(day.format('D j M'));
}
```
