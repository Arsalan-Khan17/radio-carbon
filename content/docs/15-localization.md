---
title: Localization
description: Print and read dates in any of Carbon’s 824 locales.
group: Zones and languages
---
## Setting the locale

```sig
locale(): string
locale(locale: string, ...fallbackLocales: string[]): this
Carbon.setLocale(locale: string): void
```

`locale()` applies to one date and is the safer choice when one process serves several languages. `Carbon.setLocale()` changes the default for every date.

```ts run title="One date, several languages"
import { Carbon } from 'radiocarbon';
import 'radiocarbon/locales/fr';
import 'radiocarbon/locales/ar';
import 'radiocarbon/locales/ur';

const d = Carbon.parse('2026-06-15 14:05');

for (const locale of ['en', 'fr', 'ar', 'ur']) {
  const local = d.copy().locale(locale);
  console.log(local.isoFormat('dddd D MMMM'));
  console.log(local.diffForHumans('2026-06-20'));
}
```

On a `Carbon`, `locale()` changes that date, which is why the example copies it first.

These methods follow the locale: `isoFormat()`, `translatedFormat()`, `diffForHumans()`, `calendar()`, `dayName()`, `monthName()`, `forHumans()` on intervals, and `startOfWeek()`. `format()` always prints English.

## Loading locales

In Node.js, a locale is read from the package the first time it is used. In browsers and bundles, import each one you use, once:

```ts
import 'radiocarbon/locales/fr';
import 'radiocarbon/locales/pt_BR';
```

Names are normalized as in Carbon, so `'fr-ca'` means `fr_CA`. A regional variant that does not exist falls back to its language. If a locale has not been loaded, the text comes out in English and nothing is thrown:

```ts run title="A locale that was not imported"
import { Carbon } from 'radiocarbon';

const d = Carbon.parse('2026-06-15').locale('it');

console.log(d.locale());
console.log(d.isoFormat('dddd D MMMM'));
```

Add `import 'radiocarbon/locales/it';` to the example and run it again.

## The default locale

```ts run title="Change the default"
import { Carbon, CarbonInterval } from 'radiocarbon';
import 'radiocarbon/locales/es';

Carbon.setLocale('es');

console.log(Carbon.parse('2026-06-15').isoFormat('dddd D [de] MMMM'));
console.log(CarbonInterval.create('P1Y2M').forHumans({ join: true }));
console.log(Carbon.getLocale());
```

`Carbon.executeWithLocale(locale, fn)` changes the default only while `fn` runs.

## Changing the wording

```sig
registerLocale(input: { locale: string; messages: Record<string, unknown> }): void
Translator.get(locale?: string): Translator
```

Register a locale of your own, or replace single messages in an existing one. In a message, `:time` stands for the amount and `:count` for the number.

```ts run title="Your own messages"
import { Carbon, Translator, registerLocale } from 'radiocarbon';

registerLocale({ locale: 'en_Pirate', messages: { ago: ':time back, arr' } });
console.log(Carbon.now().subDays(3).locale('en_Pirate').diffForHumans());

Translator.get('en').setMessages('en', { ago: ':time earlier' });
console.log(Carbon.now().subDays(3).diffForHumans());
```

`setLocaleLoader((id) => data)` lets you supply locale data from your own source. The loader has to be synchronous.

To read text in another language, see [Parsing dates](/docs/parsing-dates#iso-tokens-and-other-languages).
