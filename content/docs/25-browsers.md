---
title: Browsers and Temporal
description: How the package runs in browsers, which Temporal it uses, and what it adds to a bundle.
group: Advanced
---
## The Temporal engine

```sig
engineName(): string
configureEngine(candidate: unknown, name?: string, force?: boolean): void
```

Radiocarbon does its calculations with [Temporal](https://tc39.es/proposal-temporal/docs/). It uses the runtime’s own version when that passes a capability check, and the bundled `temporal-polyfill` otherwise. This example shows which one your browser gets:

```ts run title="Your engine"
import { Carbon, engineName } from 'radiocarbon';

console.log(engineName());
console.log(Carbon.parse('2026-06-15 12:00', 'UTC').toTemporal());
```

`configureEngine()` switches to another implementation. Call it before creating any dates.

## Leaving out the polyfill

If you only support runtimes with native Temporal, import from `radiocarbon/native`. It has the same exports and throws at import time when Temporal is missing.

```ts
import { Carbon } from 'radiocarbon/native';
```

Use one entry point throughout an application.

## Bundle size

These are the project’s [own measurements](https://github.com/Arsalan-Khan17/radiocarbon/blob/main/docs/bundle-size.md) for 1.2.0, minified with esbuild and compressed with gzip.

| Import | Size |
|---|---|
| `radiocarbon/lite` | 8.7 KiB |
| `radiocarbon`, with the polyfill | 106.0 KiB |
| `radiocarbon/native` | 87.2 KiB |
| One locale, `radiocarbon/locales/fr` | 1.5 KiB |
| `radiocarbon/data/tz` | 48.0 KiB |

Use 1.1.0 or later with webpack and Next.js: earlier versions failed to build with webpack, and Next.js server components did not find the locale files.

Methods live on the class prototypes, so a bundler cannot remove the ones you do not use. For most pages, use [`radiocarbon/lite`](/docs/lite-or-full).

## How examples run on this site

Each run starts a new Web Worker inside a sandboxed frame with no network access and no access to the page. The worker contains the published npm package. TypeScript is reduced to JavaScript before running, without type checking. An example is stopped after 5 seconds.
