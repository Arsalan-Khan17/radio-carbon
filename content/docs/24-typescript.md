---
title: TypeScript
description: Types ship with the package. This page covers the ones you will name yourself.
group: Advanced
---
Declarations are included for ES modules and CommonJS. There is nothing else to install.

## Useful types

| Type | Use it for |
|---|---|
| `DateInput` | A parameter that accepts anything Carbon can read as a date. |
| `CarbonBase` | A value that may be `Carbon` or `CarbonImmutable`. |
| `TimeZoneInput` | A timezone name, offset or `CarbonTimeZone`. |
| `Settings` | The options of `settings()` and factories. |
| `HumanDiffOptions` | The options of `diffForHumans()`. |

```ts run title="Accept any date"
import { Carbon, type CarbonBase, type DateInput } from 'radiocarbon';

function nightsBetween(from: DateInput, to: DateInput): number {
  const start: CarbonBase = Carbon.parse(from).startOfDay();
  return start.diffInDays(Carbon.parse(to).startOfDay());
}

console.log(nightsBetween('2026-06-15 15:00', '2026-06-18 11:00'));
console.log(nightsBetween(new Date(2026, 5, 15), '2026-06-20'));
```

```js alt
import { Carbon } from 'radiocarbon';

function nightsBetween(from, to) {
  const start = Carbon.parse(from).startOfDay();
  return start.diffInDays(Carbon.parse(to).startOfDay());
}

console.log(nightsBetween('2026-06-15 15:00', '2026-06-18 11:00'));
console.log(nightsBetween(new Date(2026, 5, 15), '2026-06-20'));
```

Without an annotation, `const d = Carbon.parse(…)` is inferred as `CarbonBase`. Annotate it as `Carbon` when you want the narrower name.

## Per-unit methods

The 530 generated methods, such as `addMonthNoOverflow()`, `addWeekdays()`, `isMonday()`, `isSameDay()`, `floorMinutes()` and `daysUntil()`, are fully typed. They are listed under [per-unit methods](/api/carbon#per-unit-methods). (In the release candidates 1.0.0-rc.1 to rc.3 their declarations were not connected to the entry point; upgrade to the latest version if TypeScript reports `Property 'addMonthNoOverflow' does not exist`.)

## Typing macros

Declare your own methods by extending the `CarbonMacros` interface. [Macros](/docs/macros) has a complete example.
