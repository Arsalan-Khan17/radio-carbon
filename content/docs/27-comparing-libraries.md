---
title: Comparing date libraries
description: Radiocarbon next to date-fns, Day.js, Luxon and plain Temporal, with measured results and the cases where another library fits better.
group: Advanced
---
Radiocarbon is the largest library on this page. Choose it when you want Carbon’s API or need the same results as PHP. For a few date operations in a web page, a smaller library is the better choice.

## Which one to choose

| You need | Consider |
|---|---|
| The same results as a Laravel or PHP Carbon backend | Radiocarbon |
| Phrases such as `first monday of next month`, or date periods with filters | Radiocarbon |
| Carbon’s wording in its 824 locales | Radiocarbon |
| Separate functions, so a bundle contains only the ones you use | date-fns |
| A chainable API in the smallest bundle measured here | Day.js |
| Chainable, immutable dates with timezones built in, at a moderate size | Luxon |
| Exact date arithmetic without relative-time wording, on runtimes that support it | [Temporal](https://tc39.es/proposal-temporal/docs/) itself |

## Size

Each bundle does the same job: read a date in New York time, add a month and print the relative time in French.

| Library | Gzipped |
|---|---|
| Day.js 1.11.23 with three plugins | 5.9 KiB |
| date-fns 4.4.0 with `@date-fns/tz` 1.5.0 | 6.4 KiB |
| Luxon 3.7.2 | 21.5 KiB |
| `radiocarbon/native` 1.1.0 | 88.5 KiB |
| `radiocarbon` 1.1.0, with the Temporal polyfill | 107.3 KiB |

Radiocarbon includes a port of PHP’s date parser and all of Carbon’s methods, and a bundler cannot remove the ones you do not use. On a server this rarely matters. On a page where every kilobyte counts, it does.

## The same tasks

| Task | Radiocarbon | date-fns | Day.js | Luxon |
|---|---|---|---|---|
| 31 January plus one month | 3 March | 28 February | 28 February | 28 February |
| Add 10 weekdays | built in | built in | plugin | no |
| Read `first monday of next month` | yes | no | no | no |
| Read the invalid `2026-13-45` | error | invalid date | 14 Feb 2027 | invalid date |
| Methods change the original | `Carbon` only | no | no | no |

Two of Radiocarbon’s defaults surprise people who do not know Carbon: `addMonth()` overflows into the next month, and `Carbon` is mutable. Use `addMonthNoOverflow()` and `CarbonImmutable` to avoid both.

```ts run title="Carbon’s defaults and the alternatives"
import { Carbon, CarbonImmutable } from 'radiocarbon';

console.log(Carbon.parse('2026-01-31').addMonth().toDateString());

const start = CarbonImmutable.parse('2026-01-31');
console.log(start.addMonthNoOverflow().toDateString(), start.toDateString());
```

## Daylight saving time

Clocks in New York went forward on 8 March 2026. This table starts at noon the day before.

| Library | Plus 1 day | Plus 24 hours |
|---|---|---|
| Radiocarbon | 12:00 −04:00 | 13:00 −04:00 |
| date-fns with `TZDate` | 12:00 −04:00 | 13:00 −04:00 |
| Luxon | 12:00 −04:00 | 13:00 −04:00 |
| Day.js with the timezone plugin | 12:00 −05:00 | 12:00 −05:00 |

Day.js keeps the winter offset, −05:00, although New York is on −04:00 by then. These are its results on a computer set to UTC. On one set to New York time it prints 13:00 −05:00 for 24 hours, still with the winter offset.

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

Radiocarbon 1.0 was released in December 2026. The other three have been in use for years and have far more users, answers and integrations. Radiocarbon’s own evidence is its [comparison with PHP Carbon](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/API-COMPATIBILITY.md): 50,494 of 50,636 cases match, and the other 142 are documented.

## How this was measured

The results were measured on 28 December 2026 with Node.js 24 and the versions listed under [Size](#size). Bundles were minified with esbuild for browsers and compressed with gzip. Speed was not compared. Found a mistake, or a fairer way to do a task? Please [open an issue](https://github.com/Arsalan-Khan17/radiocarbon/issues).
