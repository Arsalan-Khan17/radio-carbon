---
title: Lite or full
description: Radiocarbon comes in two sizes, 8.7 KiB for web pages and the complete library. What each one has, how to install it, and how to move between them.
group: Getting started
---
Both are in the same npm package and share their names, arguments and results. You choose with the import.

| Version | `radiocarbon/lite` | `radiocarbon` |
|---|---|---|
| Made for | Web pages | Servers, and apps that need all of Carbon |
| Size in a web bundle, gzipped | 8.7 KiB | 106.0 KiB |
| With French | 10.0 KiB | 107.3 KiB |
| Built on | `Date` and `Intl` | Temporal, with a polyfill when needed |

## Install lite

```sh
npm install radiocarbon@latest
```

```ts title="Lite, version 1.2.0 or later"
import { Carbon, CarbonImmutable } from 'radiocarbon/lite';
import 'radiocarbon/locales/fr'; // each language you show

const meeting = CarbonImmutable.parse('2026-03-29T09:00:00Z')
  .setTimezone('Asia/Karachi');

meeting.isoFormat('LLLL');              // Sunday, March 29, 2026 2:00 PM
meeting.locale('fr').isoFormat('LLLL'); // dimanche 29 mars 2026 14:00
```

## Install the full library

The command is the same. Leave `/lite` out of the import:

```ts title="Full"
import { Carbon, CarbonImmutable, CarbonInterval, CarbonPeriod } from 'radiocarbon';
```

With CommonJS, use `require('radiocarbon/lite')` or `require('radiocarbon')`.

## What each one has

| Feature | Lite | Full |
|---|---|---|
| Add and subtract, start and end of units, weekdays | yes | yes |
| Timezones and daylight saving time | yes | yes |
| `diffForHumans()`, `diffInDays()` and the other differences | yes | yes |
| `format()`, `isoFormat()`, `calendar()` | yes, except a few codes | yes |
| Carbon’s 824 locales | yes | yes |
| `Carbon` and `CarbonImmutable` | yes | yes |
| Reading ISO dates such as `2026-03-29T09:00:00Z` | yes | yes |
| Reading phrases such as `next friday`, and `createFromFormat()` | no | yes |
| `CarbonInterval` and `CarbonPeriod` | no | yes |
| Macros, factories, settings, `serialize()` | no | yes |
| Precision | milliseconds | microseconds |
| Loads locales by itself on Node.js | no | yes |

Lite throws an error when you ask for something it does not have. The [complete list](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/docs/LITE.md) names every method.

## Which one to use

- **A page that shows or picks dates:** lite.
- **A Node.js server, a queue or a script:** full. Bundle size does not matter there.
- **A page that needs periods, intervals or phrases:** full.
- **Laravel behind a JavaScript frontend:** lite reads the dates Laravel sends as JSON and words them as Carbon does.

## Moving between them

Change the import. Code written for lite runs on the full library, apart from the last digits of `endOf…()`: lite ends a day at `23:59:59.999` and the full library at `23:59:59.999999`.

You can also use both in one project. Lite accepts dates from the full library. `setLocale()`, `setTestNow()` and `setDefaultTimezone()` apply to each one separately.

## How lite is checked

Lite was run on every PHP Carbon result in the test suite that it can express, 22,053 cases. 21,950 are identical. The other 103 are documented differences that the full library has too, nearly all from timezone data.
