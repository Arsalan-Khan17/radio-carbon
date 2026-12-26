---
title: Serialization
description: Send dates as JSON, store them without loss, and read dates serialized by PHP.
group: Advanced
---
## JSON

`JSON.stringify()` prints the instant in UTC with microseconds, as Carbon and Laravel do.

```ts run title="JSON"
import { Carbon } from 'radiocarbon';

const event = { name: 'Launch', at: Carbon.parse('2026-06-15 10:20:30', 'Asia/Karachi') };
const json = JSON.stringify(event);

console.log(json);
console.log(Carbon.parse(JSON.parse(json).at).toIso8601String());
```

The instant survives, but the original timezone does not. Store the zone name in its own field if you need it, or use `serialize()`.

To change the format, set `toJsonFormat`:

```ts run title="A shorter JSON format"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15').settings({ toJsonFormat: 'Y-m-d' });

console.log(JSON.stringify({ d }));
```

## serialize

```sig
serialize(): string
Carbon.fromSerialized(value: string): Carbon
```

`serialize()` keeps the timezone and full precision. Intervals, periods and timezones have it too. Settings and macros are not saved.

```ts run title="Round trip"
import { Carbon } from 'radiocarbon';

const text = Carbon.parse('2026-06-15 10:20:30.123456', 'Asia/Karachi').serialize();
const back = Carbon.fromSerialized(text);

console.log(text);
console.log(back.tzName(), back.format('Y-m-d H:i:s.u'));
```

## Dates from PHP

`fromSerialized()` also reads the output of PHP’s `serialize()`, for example a date cached by a Laravel application.

```ts run title="Read a PHP date"
import { Carbon } from 'radiocarbon';

const fromPhp =
  'O:13:"Carbon\\Carbon":3:{s:4:"date";s:26:"2026-06-15 10:20:30.000000";' +
  's:13:"timezone_type";i:3;s:8:"timezone";s:3:"UTC";}';

console.log(Carbon.fromSerialized(fromPhp).toIso8601String());
```
