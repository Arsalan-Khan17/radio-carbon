---
title: Testing
description: Freeze the clock so code that depends on now gives the same result every time.
group: Advanced
---
## Freezing now

```sig
Carbon.setTestNow(testNow?): void
Carbon.withTestNow(testNow, callback: () => T): T
```

`setTestNow()` affects `now()`, `today()`, relative phrases and `diffForHumans()`, for both date classes. Pass `null` to return to the real clock.

```ts run title="Freeze the clock"
import { Carbon } from 'radiocarbon';

Carbon.setTestNow('2026-02-28 23:00:00');

console.log(Carbon.now().toDateTimeString());
console.log(Carbon.parse('tomorrow').toDateString());
console.log(Carbon.parse('2026-02-27 23:00').diffForHumans());

Carbon.setTestNow(null);
console.log(Carbon.hasTestNow());
```

`withTestNow()` restores the previous clock when the callback ends, even if it throws or its promise rejects. Prefer it, because a forgotten reset cannot affect the next test.

```ts run title="Freeze for one callback"
import { Carbon } from 'radiocarbon';

const isOpen = () => Carbon.now('UTC').between('09:00', '17:00');

console.log(Carbon.withTestNow('2026-06-15 10:00 UTC', isOpen));
console.log(Carbon.withTestNow('2026-06-15 20:00 UTC', isOpen));
```

On Node.js, Bun and Deno, concurrent async callbacks each keep their own clock. In browsers they share one, so give each test its own [factory](/docs/factories-and-settings).

## Moving time forward

`Carbon.sleep()` is asynchronous. With a frozen clock it moves the clock at once instead of waiting.

```ts run title="Sleep without waiting"
import { Carbon } from 'radiocarbon';

Carbon.setTestNow('2026-06-15 10:00:00');
await Carbon.sleep(3600);

console.log(Carbon.now().toTimeString());
```

## Laravel-style helpers

`radiocarbon/testing` exports the same operations under the names Laravel uses.

```ts run title="travelTo and travelBack"
import { Carbon } from 'radiocarbon';
import { travelBack, travelTo } from 'radiocarbon/testing';

travelTo('2030-01-01 00:00:00');
console.log(Carbon.now().toDateString());

travelBack();
console.log(Carbon.hasTestNow());
```

In a test file, put `travelBack()` in the runner’s `afterEach` hook.
