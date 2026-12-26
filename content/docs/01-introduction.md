---
title: Introduction
description: Radiocarbon brings the PHP Carbon date API to JavaScript and TypeScript, on top of the Temporal API.
group: Getting started
---
[Carbon](https://carbonphp.github.io/carbon/) is the date library Laravel uses for every date. Radiocarbon is a TypeScript port of it: the same classes, method names, defaults and edge cases. If you know Carbon, you already know most of this library. If you do not, you get a large, readable date API with well-defined behaviour.

```ts run title="A first look"
import { Carbon } from 'radiocarbon';

const release = Carbon.parse('2026-06-15 14:05', 'UTC');

console.log(release.format('l jS \\of F Y'));
console.log(release.copy().addWeeks(2).toDateString());
console.log(release.diffForHumans('2026-06-01'));
```

Press **Run Code** to execute an example. The code runs in your browser against the npm package, and the output below it is what the package printed. You can edit any example first; **Reset** brings the original back.

## What is in the package

| Export | What it is for |
|---|---|
| `Carbon` | A date and time with a timezone. Methods change the date in place. |
| `CarbonImmutable` | The same API, where every change returns a new date. |
| `CarbonInterval` | A length of time, such as 2 weeks or 90 minutes. |
| `CarbonPeriod` | A range of dates you can loop over and filter. |
| `CarbonTimeZone` | A timezone: an IANA name, an offset or an abbreviation. |
| `Factory`, `FactoryImmutable` | Create dates with their own locale, timezone, clock and rules. |
| `WeekDay`, `Month`, `Unit` | Enums accepted wherever Carbon takes a day, month or unit. |

The [API reference](/api) lists every member of each class.

## How close it is to PHP Carbon

The project compares its results with PHP Carbon 3.16.1. According to its [compatibility report](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/API-COMPATIBILITY.md), 50,494 of 50,636 recorded cases give exactly the same output. The other 142 are documented differences, 112 of which come from differences between timezone databases.

JavaScript itself forces a few changes. The main one is that PHP properties become methods, so `$date->year` is `date.year()`. [Coming from PHP](/docs/coming-from-php) lists them.

## Project status

This documentation describes version 1.0.0, the first stable release. The public API follows [semantic versioning](https://semver.org/): breaking changes only in a new major version. The [known limitations](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/docs/LIMITATIONS.md) are listed in the repository.

Radiocarbon is an independent project, not affiliated with Carbon or Laravel. The API design, behaviour and translations are the work of [Brian Nesbitt](https://github.com/briannesbitt), [kylekatarnls](https://github.com/kylekatarnls) and the [Carbon contributors](https://github.com/CarbonPHP/carbon/graphs/contributors). If radiocarbon is useful to you, consider supporting Carbon through [GitHub Sponsors](https://github.com/sponsors/kylekatarnls) or [Open Collective](https://opencollective.com/Carbon#sponsor).
