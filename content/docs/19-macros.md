---
title: Macros
description: Add your own methods to dates, intervals and periods.
group: Advanced
---
```sig
Carbon.macro(name: string, macro: MacroFunction | null): void
Carbon.hasMacro(name: string): boolean
```

A macro is a function that becomes a method. Inside it, `this` is the date, so use a regular function and not an arrow function. Macros are shared by `Carbon` and `CarbonImmutable`.

```ts run title="Define a macro"
import { Carbon, CarbonImmutable } from 'radiocarbon';

declare module 'radiocarbon' {
  interface CarbonMacros {
    isPayday(): boolean;
    toNextPayday(): this;
  }
}

Carbon.macro('isPayday', function (this: Carbon) {
  return this.day() === 25;
});
Carbon.macro('toNextPayday', function (this: Carbon) {
  const next = this.day() < 25 ? this : this.addMonthNoOverflow();
  return next.day(25);
});

console.log(Carbon.parse('2026-06-25').isPayday());
console.log(CarbonImmutable.parse('2026-06-26').toNextPayday().toDateString());
```

```js alt
import { Carbon, CarbonImmutable } from 'radiocarbon';

Carbon.macro('isPayday', function () {
  return this.day() === 25;
});
Carbon.macro('toNextPayday', function () {
  const next = this.day() < 25 ? this : this.addMonthNoOverflow();
  return next.day(25);
});

console.log(Carbon.parse('2026-06-25').isPayday());
console.log(CarbonImmutable.parse('2026-06-26').toNextPayday().toDateString());
```

In TypeScript, declare the method once in `CarbonMacros`, as above. Intervals and periods have their own `macro()`, typed through `CarbonIntervalMacros` and `CarbonPeriodMacros`.

## Mixins

```sig
Carbon.mixin(mixin: object): void
```

A mixin registers several macros at once. Each method of the object returns the function to register.

```ts run title="Several macros at once"
import { Carbon } from 'radiocarbon';

Carbon.mixin({
  fiscalYear() {
    return function (this: Carbon) {
      return this.month() >= 7 ? this.year() + 1 : this.year();
    };
  },
});

const d = Carbon.parse('2026-08-01');
console.log(d.callMacro('fiscalYear'));
```

```js alt
import { Carbon } from 'radiocarbon';

Carbon.mixin({
  fiscalYear() {
    return function () {
      return this.month() >= 7 ? this.year() + 1 : this.year();
    };
  },
});

const d = Carbon.parse('2026-08-01');
console.log(d.fiscalYear());
```

`callMacro(name)` calls a macro without a type declaration.

## Names that are taken

A macro cannot replace a built-in method.

```ts run throws title="A built-in name"
import { Carbon } from 'radiocarbon';

Carbon.macro('addDay', () => 'never called');
```
