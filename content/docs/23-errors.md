---
title: Errors
description: Every failure has its own class and a stable code.
group: Advanced
---
All errors extend `CarbonError`, which extends `Error`. Check the class with `instanceof`, or compare `code` when the error has crossed a boundary such as a worker.

```ts run title="Catch a parsing error"
import { Carbon, InvalidFormatError } from 'radiocarbon';

function readDate(input: string) {
  try {
    return Carbon.parse(input);
  } catch (error) {
    if (error instanceof InvalidFormatError) {
      console.log(error.code);
      console.log(error.message);
      return null;
    }
    throw error;
  }
}

console.log(readDate('2026-06-15')?.toDateString());
console.log(readDate('2026-13-45'));
```

```js alt
import { Carbon, InvalidFormatError } from 'radiocarbon';

function readDate(input) {
  try {
    return Carbon.parse(input);
  } catch (error) {
    if (error instanceof InvalidFormatError) {
      console.log(error.code);
      console.log(error.message);
      return null;
    }
    throw error;
  }
}

console.log(readDate('2026-06-15')?.toDateString());
console.log(readDate('2026-13-45'));
```

The message describes the first problem the parser met, so treat it as help for developers. Write your own text for people filling in a form.

## Common errors

| Class | Thrown when |
|---|---|
| `InvalidFormatError` | Text cannot be read by `parse()` or does not match a format. |
| `InvalidDateError` | `createSafe()` gets a value outside its range. |
| `OutOfRangeError` | `create()` gets a value far outside its range, such as month 100. |
| `InvalidTimeZoneError` | A timezone name is unknown. |
| `UnknownGetterError` | `get()` is given a name that does not exist. |
| `UnknownMethodError` | `callMacro()` is given a macro that does not exist. |
| `InvalidArgumentError` | A macro uses the name of a built-in method. |
| `EndlessPeriodError` | `toArray()` or `count()` is called on a period without an end. |
| `UnsupportedOperationError` | A feature needs data that is not loaded, such as the timezone dataset. |

The [error reference](/api/errors) lists every class and its code.

## Several kinds at once

```ts run title="Classes and codes"
import { Carbon, CarbonError, CarbonPeriod } from 'radiocarbon';

const attempts = [
  () => Carbon.createSafe(2026, 2, 30),
  () => Carbon.now('Mars/Olympus_Mons'),
  () => CarbonPeriod.create('2026-06-01').count(),
];

for (const attempt of attempts) {
  try {
    attempt();
  } catch (error) {
    if (error instanceof CarbonError) console.log(error.name, error.code);
  }
}
```
