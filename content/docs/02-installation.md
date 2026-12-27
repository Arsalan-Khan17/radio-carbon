---
title: Installation
description: Add the package, import it, and load the optional locale and timezone data when you need it.
group: Getting started
---
```sh
npm install radiocarbon
```

The package needs Node.js 22 or later, or a current browser. Its one runtime dependency is `temporal-polyfill`, used when the runtime has no usable native Temporal.

## Two sizes

| For | Import | Gzipped in a web bundle |
|---|---|---|
| Web pages | `radiocarbon/lite` | 8.7 KiB |
| Servers, and all of Carbon | `radiocarbon` | 106.0 KiB |

```ts title="Lite"
import { Carbon } from 'radiocarbon/lite';
```

```ts title="Full"
import { Carbon } from 'radiocarbon';
```

One install gives you both. [Lite or full](/docs/lite-or-full) compares them.

## Importing

The package ships ES modules and CommonJS, with type declarations for both.

```ts title="ES modules"
import { Carbon, CarbonImmutable, CarbonInterval, CarbonPeriod } from 'radiocarbon';
```

```js title="CommonJS"
const { Carbon } = require('radiocarbon');
```

```ts run title="Check that it works"
import { Carbon, engineName } from 'radiocarbon';

console.log(Carbon.now().toDateTimeString());
console.log('Temporal engine:', engineName());
```

`require()` works in Jest and on every Node.js 22 release from version 1.1.0.

## Entry points

| Import | Contents |
|---|---|
| `radiocarbon` | The whole library. Uses native Temporal when it is usable, otherwise the polyfill. |
| `radiocarbon/lite` | The common date methods for web pages, without Temporal. From version 1.2.0. |
| `radiocarbon/native` | The same API with no polyfill. Throws on import if the runtime has no usable Temporal. |
| `radiocarbon/testing` | `travelTo()`, `travelBack()` and `withTestNow()`. |
| `radiocarbon/locales/*` | One module per locale, for example `radiocarbon/locales/fr`. |
| `radiocarbon/data/tz` | Timezone abbreviations, locations and identifier lists. |

## Optional data in browsers

Node.js reads locale and timezone data from the package when it is first used, so there is nothing to import. Browsers and bundlers cannot do that. Import what you use once, for example in your entry file:

```ts
import 'radiocarbon/locales/fr';
import 'radiocarbon/data/tz';
```

English is built in. See [Localization](/docs/localization#loading-locales) and [Time zones](/docs/timezones#abbreviations-and-locations) for what happens without these imports.
