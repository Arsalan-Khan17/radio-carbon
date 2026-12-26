---
title: Parsing dates
description: Turn text into dates, from loose phrases to strict formats.
group: Working with dates
---
## parse

```sig
Carbon.parse(time?, timezone?): Carbon
```

| Argument | Type | Notes |
|---|---|---|
| `time` | `string`, date object or `number` | Left out or empty: the current moment. A number is a Unix timestamp in seconds. |
| `timezone` | `TimeZoneInput` | Used only when the text has no offset or zone of its own. |

Returns a date, or throws `InvalidFormatError` if the text cannot be read. `parse()` is a port of PHP’s date parser rather than a wrapper around `Date.parse()`, so results do not vary between browsers.

```ts run title="Absolute dates"
import { Carbon } from 'radiocarbon';

const inputs = [
  '2026-06-15',
  '2026-06-15 14:05',
  '2026-06-15T10:20:30+05:00',
  '15 June 2026 2:05pm',
  'Sat, 28 Feb 2026 18:30:00 +0000',
];

for (const input of inputs) {
  console.log(Carbon.parse(input, 'UTC').toIso8601String());
}
```

### Slashes and dashes

PHP’s rule applies: with slashes the month comes first, with dashes or dots the day comes first. For user input in a known layout, use `createFromFormat()` and avoid the question.

```ts run title="Month first or day first"
import { Carbon } from 'radiocarbon';

console.log(Carbon.parse('03/04/2026').toDateString());
console.log(Carbon.parse('03-04-2026').toDateString());
```

### Relative phrases

Phrases are resolved from the current moment. `modify()` applies the same phrases to an existing date.

```ts run title="Relative phrases"
import { Carbon } from 'radiocarbon';

const phrases = ['tomorrow noon', '+2 weeks', 'next friday 9am', 'last day of next month', 'first monday of january 2027'];

for (const phrase of phrases) {
  console.log(phrase.padEnd(30), Carbon.parse(phrase).toDateTimeString());
}

console.log(Carbon.parse('2026-06-15').modify('last friday of this month').toDateString());
```

`Carbon.hasRelativeKeywords(text)` tells you whether the result depends on the current moment.

### Invalid text

```ts run throws title="Text that cannot be read"
import { Carbon } from 'radiocarbon';

Carbon.parse('2026-13-45');
```

[Errors](/docs/errors) shows how to catch this.

## createFromFormat

```sig
Carbon.createFromFormat(format, time, timezone?): Carbon | null
```

| Argument | Type | Notes |
|---|---|---|
| `format` | `string` | PHP format letters, such as `'d/m/Y H:i'`. See [Formatting](/docs/formatting#format). |
| `time` | `string` or `number` | The text to read. It must match the whole format. |
| `timezone` | `TimeZoneInput` | Used when the format has no zone letter. |

Use it whenever you know the layout. It throws `InvalidFormatError` when the text does not match, or returns `null` if strict mode is off.

```ts run title="A known layout"
import { Carbon } from 'radiocarbon';

const date = Carbon.createFromFormat('d/m/Y H:i', '03/04/2026 09:15', 'UTC');
console.log(date?.toIso8601String());

// Parts missing from the format come from the current time...
console.log(Carbon.createFromFormat('Y-m-d', '2026-04-03')?.toDateTimeString());
// ...unless the format starts with "!".
console.log(Carbon.createFromFormat('!Y-m-d', '2026-04-03')?.toDateTimeString());
```

An impossible day still overflows here, and `hasFormat()` accepts it too, because it only checks the pattern. To reject such dates, print the result with the same format and compare:

```ts run title="Reject impossible days"
import { Carbon } from 'radiocarbon';

const isRealDate = (text: string) => Carbon.createFromFormat('Y-m-d', text)?.format('Y-m-d') === text;

console.log(Carbon.createFromFormat('Y-m-d', '2026-02-30')?.toDateString());
console.log(isRealDate('2026-02-30'), isRealDate('2026-02-28'));
```

```js alt
import { Carbon } from 'radiocarbon';

const isRealDate = (text) => Carbon.createFromFormat('Y-m-d', text)?.format('Y-m-d') === text;

console.log(Carbon.createFromFormat('Y-m-d', '2026-02-30')?.toDateString());
console.log(isRealDate('2026-02-30'), isRealDate('2026-02-28'));
```

## Checking a format

```sig
Carbon.hasFormat(date: string, format: string): boolean
Carbon.canBeCreatedFromFormat(date, format: string): boolean
```

`hasFormat()` checks the text against the format’s pattern. `canBeCreatedFromFormat()` checks that `createFromFormat()` would accept it.

```ts run title="Check before parsing"
import { Carbon } from 'radiocarbon';

console.log(Carbon.hasFormat('2026-06-15', 'Y-m-d'));
console.log(Carbon.hasFormat('15/06/2026', 'Y-m-d'));
console.log(Carbon.hasFormat('2026-6-15', 'Y-m-d'));
console.log(Carbon.canBeCreatedFromFormat('2026-06-15', 'Y-m-d'));
```

## ISO tokens and other languages

```sig
Carbon.createFromIsoFormat(format, time, timezone?, locale?): Carbon | null
Carbon.parseFromLocale(time, locale?, timezone?): Carbon
Carbon.createFromLocaleIsoFormat(format, locale, time, timezone?): Carbon | null
```

`createFromIsoFormat()` uses the tokens of [`isoFormat()`](/docs/formatting#isoformat), such as `YYYY-MM-DD`. The other two read month and day names in another language, once its locale is loaded.

```ts run title="ISO tokens and French"
import { Carbon } from 'radiocarbon';
import 'radiocarbon/locales/fr';

console.log(Carbon.createFromIsoFormat('D MMMM YYYY', '3 June 2026')?.toDateString());
console.log(Carbon.parseFromLocale('3 juin 2026', 'fr').toDateString());
console.log(Carbon.createFromLocaleIsoFormat('D MMMM YYYY', 'fr', '3 juin 2026')?.toDateString());
```
