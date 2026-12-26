---
title: TypeScript
description: Types ship with the package. This page covers the ones you will name yourself, and a gap in 1.0.0-rc.3.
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

## Missing declarations in 1.0.0-rc.3

The per-unit methods work at run time, but version 1.0.0-rc.3 does not connect their declaration file to the package’s entry point. TypeScript therefore reports an error such as:

```text
Property 'addMonthNoOverflow' does not exist on type 'CarbonBase'.
```

It affects 530 generated methods, among them `addMonthNoOverflow()`, `addWeekdays()`, `isMonday()`, `isSameDay()`, `floorMinutes()` and `daysUntil()`. They are listed under [per-unit methods](/api/carbon#per-unit-methods). The file itself is in the package, so one reference fixes it. Add this declaration file to your project and adjust the path to `node_modules`:

```ts title="src/radiocarbon.d.ts"
/// <reference path="../node_modules/radiocarbon/dist/generated/magic.d.ts" />
```

JavaScript projects are not affected.

## Typing macros

Declare your own methods by extending the `CarbonMacros` interface. [Macros](/docs/macros) has a complete example.
