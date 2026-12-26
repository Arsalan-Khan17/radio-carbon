---
title: Time zones
description: Convert between zones, handle clock changes, and look up offsets and abbreviations.
group: Zones and languages
---
Every Carbon date has a timezone. You can give an IANA name (`'Asia/Karachi'`), an offset (`'+05:30'`), an abbreviation (`'EST'`) or a `CarbonTimeZone`. Prefer IANA names: only they know about daylight saving time.

## Convert or relabel

```sig
setTimezone(timezone: TimeZoneInput): this
shiftTimezone(timezone: TimeZoneInput): this
utc(): this
```

| Method | Instant | Wall-clock time |
|---|---|---|
| `setTimezone()` | stays the same | changes |
| `shiftTimezone()` | changes | stays the same |

Use `setTimezone()` to show a moment to someone elsewhere. Use `shiftTimezone()` only to correct a date that was read in the wrong zone.

```ts run title="Same instant or same clock time"
import { CarbonImmutable } from 'radiocarbon';

const d = CarbonImmutable.parse('2026-06-15 12:00', 'UTC');

console.log(d.setTimezone('Asia/Karachi').toIso8601String());
console.log(d.shiftTimezone('Asia/Karachi').toIso8601String());
console.log(d.setTimezone('Asia/Karachi').utc().toIso8601String());
```

## Reading the zone

```ts run title="Name and offset"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-07-15 12:00', 'Europe/Paris');

console.log(d.tzName(), d.getOffsetString());
console.log(d.utcOffset(), 'minutes');
console.log(d.isDST(), d.isUtc());
```

## The default zone

```sig
getDefaultTimezone(): string
setDefaultTimezone(timezone: string): void
```

Dates created without a timezone use the default, which starts as the machine’s own zone. On a server, set it once at startup so results do not depend on where the code runs.

```ts run title="Set the default"
import { Carbon, getDefaultTimezone, setDefaultTimezone } from 'radiocarbon';

console.log('Your timezone:', getDefaultTimezone());

setDefaultTimezone('Asia/Karachi');
console.log(Carbon.parse('2026-06-15 12:00').toIso8601String());
```

## Clock changes

When clocks go forward, some local times do not exist. They move forward by the length of the gap.

```ts run title="A time that does not exist"
import { CarbonImmutable } from 'radiocarbon';

console.log(CarbonImmutable.parse('2026-03-29 01:30', 'Europe/London').toIso8601String());

const before = CarbonImmutable.parse('2026-03-29 00:30', 'Europe/London');
console.log(before.addHour().toIso8601String());
```

[Arithmetic](/docs/arithmetic#hours-across-a-clock-change) shows how adding a day differs from adding 24 hours.

## Abbreviations and locations

Names such as `PKT` and `CEST` come from a dataset extracted from PHP. Node.js loads it by itself. In browsers, import it:

```ts run title="With the dataset"
import { Carbon, CarbonTimeZone } from 'radiocarbon';
import 'radiocarbon/data/tz';

console.log(Carbon.parse('2026-06-15', 'Asia/Karachi').format('T'));
console.log(Carbon.parse('2026-07-15', 'Europe/Paris').format('T'));
console.log(new CarbonTimeZone('Asia/Karachi').getLocation());
console.log(CarbonTimeZone.listIdentifiers(CarbonTimeZone.PER_COUNTRY, 'NZ'));
```

Without it, `format('T')` falls back to the browser’s own short names, and the location and list methods throw `UnsupportedOperationError`. Remove the import above and run the example again to see the difference.

## CarbonTimeZone

```sig
new CarbonTimeZone(timezone: string | number)
getName(): string
toOffsetName(date?): string
getOffset(date?): number
```

Create one when you need facts about a zone rather than about a date. The offset depends on the moment, so pass a date to `toOffsetName()` and `getOffset()`.

```ts run title="Offsets through the year"
import { Carbon, CarbonTimeZone } from 'radiocarbon';

const zone = new CarbonTimeZone('America/New_York');

console.log(zone.getName());
console.log(zone.toOffsetName(Carbon.parse('2026-01-01')));
console.log(zone.toOffsetName(Carbon.parse('2026-07-01')));
```

An unknown name throws `InvalidTimeZoneError`:

```ts run throws title="An unknown zone"
import { Carbon } from 'radiocarbon';

Carbon.now('Mars/Olympus_Mons');
```
