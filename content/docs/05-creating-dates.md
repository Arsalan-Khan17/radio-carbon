---
title: Creating dates
description: Build a date from its parts, a timestamp or another date object.
group: Working with dates
---
## Now and nearby days

```sig
Carbon.now(timezone?): Carbon
Carbon.today(timezone?): Carbon
Carbon.tomorrow(timezone?): Carbon
Carbon.yesterday(timezone?): Carbon
```

`now()` includes the time. The other three return midnight. `timezone` is an IANA name such as `'Asia/Karachi'`, an offset such as `'+05:30'`, or a `CarbonTimeZone`; the default is the machine’s timezone.

```ts run title="Now and nearby days"
import { Carbon } from 'radiocarbon';

console.log(Carbon.now().toDateTimeString());
console.log(Carbon.today().toDateTimeString());
console.log(Carbon.tomorrow('Asia/Tokyo').toDateTimeString());
```

The timezone decides which day “today” is. Pass it explicitly when the day matters to someone in a known place.

## From parts

```sig
Carbon.create(year?, month?, day?, hour?, minute?, second?, timezone?): Carbon | null
Carbon.createFromDate(year?, month?, day?, timezone?): Carbon
Carbon.createFromTime(hour?, minute?, second?, timezone?): Carbon
Carbon.createMidnightDate(year?, month?, day?, timezone?): Carbon
```

| Argument | Type | Notes |
|---|---|---|
| `year` … `second` | `number` or `null` | In `create()`, a month or day you leave out is 1 and a time you leave out is 0. Passing `null` takes the current value. |
| `month` | `number` or `Month` | 1 to 12. |
| `timezone` | `TimeZoneInput` | The default timezone when left out. |

`createFromDate()` keeps the current time of day. `createFromTime()` uses today’s date. `createMidnightDate()` sets the time to 00:00:00.

```ts run title="From parts"
import { Carbon, Month } from 'radiocarbon';

console.log(Carbon.create(2026, 2, 28, 18, 30, 0, 'Europe/London')?.toIso8601String());
console.log(Carbon.create(2026, Month.August)?.toDateTimeString());
console.log(Carbon.createMidnightDate(2026, 12, 25).toDateTimeString());
console.log(Carbon.createFromTime(9, 30).toDateTimeString());
```

`create()` is typed as possibly `null`, because it returns `null` for invalid values when strict mode is off.

### Out-of-range values

As in PHP, values that are slightly out of range overflow into the next unit. `createSafe()` rejects them instead, which is what you usually want for user input.

```sig
Carbon.createSafe(year?, month?, day?, hour?, minute?, second?, timezone?): Carbon | null
```

```ts run throws title="Overflow or reject"
import { Carbon } from 'radiocarbon';

console.log(Carbon.create(2026, 2, 30)?.toDateString());
console.log(Carbon.createSafe(2026, 2, 30)?.toDateString());
```

The second call throws `InvalidDateError`. `create()` has a limit too: a month, day, hour, minute or second above 99 throws `OutOfRangeError`.

## From a timestamp

```sig
Carbon.createFromTimestamp(timestamp, timezone?): Carbon
Carbon.createFromTimestampMs(timestamp, timezone?): Carbon
```

`createFromTimestamp()` takes Unix **seconds**. `createFromTimestampMs()` takes **milliseconds**, the unit of `Date.now()`. Both default to UTC, not to the machine’s timezone.

```ts run title="From a timestamp"
import { Carbon } from 'radiocarbon';

console.log(Carbon.createFromTimestamp(1781500830).toIso8601String());
console.log(Carbon.createFromTimestamp(1781500830, 'Asia/Karachi').toIso8601String());
console.log(Carbon.createFromTimestampMs(1781500830123).format('Y-m-d H:i:s.v'));
```

If a date lands in January 1970, you probably passed seconds to the millisecond method.

## From other date objects

```sig
Carbon.instance(date): Carbon
Carbon.make(value, timezone?): Carbon | null
```

`instance()` converts a JavaScript `Date`, a Temporal object or another Carbon date. `make()` accepts the same objects plus strings, and returns `null` for `null`, `undefined`, numbers and other values that are not dates. Use it for optional values. A string that cannot be read still throws `InvalidFormatError`.

```ts run title="From other objects"
import { Carbon, CarbonImmutable } from 'radiocarbon';

console.log(Carbon.instance(new Date('2026-06-15T05:20:30Z')).toIso8601String());
console.log(Carbon.instance(CarbonImmutable.parse('2026-06-15')).isMutable());

console.log(Carbon.make('2026-06-15')?.toDateString());
console.log(Carbon.make(null));
```

A JavaScript `Date` has no timezone, so `instance()` gives you a UTC date. Follow it with `setTimezone()` to show it somewhere else.
