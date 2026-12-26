---
title: Carbon and CarbonImmutable
description: Two classes with the same methods. One changes in place, the other never changes.
group: Getting started
---
Choose the class once, at the point where you create the date. Everything else in this documentation works with both.

- **`Carbon`** changes the date you call it on and returns that same object, so calls can be chained. Most Laravel code works this way.
- **`CarbonImmutable`** returns a new date and leaves the original alone. Prefer it when dates are shared, stored in state or passed between functions.

```ts run title="The difference"
import { Carbon, CarbonImmutable } from 'radiocarbon';

const a = Carbon.parse('2026-01-15');
const b = a.addDay();
console.log(a.toDateString(), a === b);

const c = CarbonImmutable.parse('2026-01-15');
const d = c.addDay();
console.log(c.toDateString(), d.toDateString(), c === d);
```

A common mistake with `CarbonImmutable` is to ignore the return value: `date.addDay()` on its own line does nothing useful.

## Copying

```sig
copy(): this
clone(): this
```

Both return an independent date with the same timezone, locale and settings. Copy a `Carbon` before changing it if something else holds a reference to it.

```ts run title="Copy before changing"
import { Carbon } from 'radiocarbon';

const start = Carbon.parse('2026-06-15');
const end = start.copy().addWeeks(2);

console.log(start.toDateString(), end.toDateString());
```

## Converting

```sig
toImmutable(): CarbonBase
toMutable(): CarbonBase
toDate(): Date
toTemporal(): Temporal.ZonedDateTime
```

| Method | Returns |
|---|---|
| `toImmutable()` | A `CarbonImmutable` copy. |
| `toMutable()` | A `Carbon` copy. |
| `toDate()` | A JavaScript `Date`. The timezone and anything finer than a millisecond are lost. |
| `toTemporal()` | The underlying `Temporal.ZonedDateTime`, with nothing lost. |

```ts run title="Convert"
import { Carbon } from 'radiocarbon';

const date = Carbon.parse('2026-06-15 14:05:09.123456', 'Asia/Karachi');

console.log(date.toImmutable().isImmutable());
console.log(date.toDate().toISOString());
console.log(date.toTemporal().toString());
```

To go the other way, pass a `Date` or Temporal object to [`Carbon.instance()`](/docs/creating-dates#from-other-date-objects).
