---
title: Factories and settings
description: Give a group of dates its own locale, timezone, clock and overflow rules.
group: Advanced
---
Static settings such as `Carbon.setLocale()` affect the whole process. A factory keeps them to the dates it creates, which suits servers that handle several users at once.

## Factories

```sig
new Factory(settings?: Settings)
new FactoryImmutable(settings?: Settings)
```

`Factory` creates `Carbon` dates and `FactoryImmutable` creates `CarbonImmutable` dates. A factory has the same creation methods as the classes.

```ts run title="A factory for one user"
import { FactoryImmutable } from 'radiocarbon';
import 'radiocarbon/locales/fr';

const paris = new FactoryImmutable({ locale: 'fr', timezone: 'Europe/Paris' });

console.log(paris.make('2026-06-15 12:00').isoFormat('LLLL'));
console.log(paris.parse('2026-06-15').tzName());

paris.setTestNow('2026-01-01');
console.log(paris.now().toDateString());
```

The test clock set on `paris` does not affect other dates.

## Settings

| Setting | Type | Effect |
|---|---|---|
| `locale` | `string` or `string[]` | Language, with optional fallbacks. |
| `timezone` | `TimeZoneInput` | Default timezone of new dates. |
| `monthOverflow` | `boolean` | Whether `addMonth()` may spill into the next month. |
| `yearOverflow` | `boolean` | The same for years. |
| `strictMode` | `boolean` | `false` makes `createFromFormat()` and `createSafe()` return `null` instead of throwing. |
| `toStringFormat` | `string` or function | Used when a date becomes text. |
| `toJsonFormat` | `string` or function | Used by `JSON.stringify()`. |
| `humanDiffOptions` | flags | Default options for `diffForHumans()`. |
| `macros` | object | Macros for these dates only. |

## Settings on one date

```sig
settings(settings: Settings): this
getSettings(): Settings
```

```ts run title="One date"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-01-31').settings({
  monthOverflow: false,
  toStringFormat: 'd/m/Y',
});

console.log(String(d.addMonth()));
console.log(JSON.stringify(d.getSettings()));
```

Settings travel with the date: `copy()` keeps them. On `CarbonImmutable`, `settings()` returns a new date.

## Strict mode

```ts run title="Return instead of throwing"
import { Factory } from 'radiocarbon';

const lenient = new Factory({ strictMode: false });

console.log(lenient.createFromFormat('Y-m-d', 'not a date'));
console.log(lenient.createSafe(2026, 2, 30));
```

`parse()` throws for unreadable text in both modes.

## The default factory

The static methods of `Carbon` and `CarbonImmutable` work on a shared default factory. Use it for options that have no static setter.

```ts run title="Change a default"
import { Carbon, FactoryImmutable } from 'radiocarbon';

FactoryImmutable.getDefaultInstance().setToStringFormat('jS F Y');
console.log(String(Carbon.parse('2026-06-15')));

Carbon.resetToStringFormat();
console.log(String(Carbon.parse('2026-06-15')));
```
