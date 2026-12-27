---
title: Comparing date libraries
description: Radiocarbon next to date-fns, Day.js, Luxon and plain Temporal, with measured sizes and results.
group: Advanced
---
Radiocarbon gives JavaScript the date API that Laravel developers know: the same method names, the same results as PHP Carbon and its wording in 824 locales. Web pages use [`radiocarbon/lite`](/docs/lite-or-full), 8.7 KiB gzipped. Servers use the full library.

## Why Radiocarbon

| You need | Radiocarbon has |
|---|---|
| The same dates and wording as a Laravel backend | Results checked against PHP Carbon |
| Readable chains, such as `addMonthNoOverflow().startOfWeek()` | Lite and full |
| Timezones without plugins | Lite and full |
| Relative time in many languages, “3 hours ago” | Lite and full, 824 locales |
| Phrases such as `first monday of next month` | Full |
| Date periods with filters, and intervals | Full |

## Size

Each bundle does the same job: read a date in New York time, add a month and print the relative time in French.

| Library | Gzipped |
|---|---|
| Day.js 1.11.23 with three plugins | 5.9 KiB |
| date-fns 4.4.0 with `@date-fns/tz` 1.5.0 | 6.4 KiB |
| **`radiocarbon/lite` 1.2.0** | **10.0 KiB** |
| Luxon 3.7.2 | 21.5 KiB |
| `radiocarbon/native` 1.2.0 | 88.5 KiB |
| `radiocarbon` 1.2.0, with the Temporal polyfill | 107.3 KiB |

Lite is 4 KiB larger than the smallest here, with timezones and relative time built in. The full library adds a port of PHP’s date parser, periods, intervals and the rest of Carbon.

## The same tasks

| Task | Radiocarbon (full) | date-fns | Day.js | Luxon |
|---|---|---|---|---|
| 31 January plus one month | 3 March | 28 February | 28 February | 28 February |
| Add 10 weekdays | built in | built in | plugin | no |
| Read `first monday of next month` | yes | no | no | no |
| Read the invalid `2026-13-45` | error | invalid date | 14 Feb 2027 | invalid date |
| Methods change the original | `Carbon` only | no | no | no |

Lite gives the same results, except that `first monday of next month` throws an error.

Two of Radiocarbon’s defaults surprise people who do not know Carbon: `addMonth()` overflows into the next month, and `Carbon` is mutable. Use `addMonthNoOverflow()` and `CarbonImmutable` to avoid both.

```ts run title="Carbon’s defaults and the alternatives"
import { Carbon, CarbonImmutable } from 'radiocarbon';

console.log(Carbon.parse('2026-01-31').addMonth().toDateString());

const start = CarbonImmutable.parse('2026-01-31');
console.log(start.addMonthNoOverflow().toDateString(), start.toDateString());
```

## Daylight saving time

Clocks in New York went forward on 8 March 2026. Radiocarbon treats a day as a calendar day and 24 hours as elapsed time, as PHP Carbon does. Starting at noon the day before, one day later is noon again, and 24 hours later is 13:00.

```ts run title="Across the clock change"
import { Carbon } from 'radiocarbon';

const noon = () => Carbon.parse('2026-03-07 12:00', 'America/New_York');
console.log(noon().addDay().toIso8601String());
console.log(noon().addHours(24).toIso8601String());
```

## Languages

| Library | Locales |
|---|---|
| Radiocarbon | 824, including regional variants. 413 have distinct text. |
| Day.js | 143 |
| date-fns | 95 |
| Luxon | Uses the runtime’s own `Intl` data |

## Maturity

Radiocarbon 1.0 was released in December 2026. The other three have been in use for years and have far more users, answers and integrations. Radiocarbon’s own evidence is its [comparison with PHP Carbon](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/API-COMPATIBILITY.md): 50,494 of 50,636 cases match, and the other 142 are documented. Lite is held to the same cases, as far as it covers them.

## How this was measured

The results were measured on 28 December 2026 with Node.js 24 and the versions listed under [Size](#size). Bundles were minified with esbuild for browsers and compressed with gzip. Speed was not compared. Found a mistake, or a fairer way to do a task? Please [open an issue](https://github.com/Arsalan-Khan17/radiocarbon/issues).
