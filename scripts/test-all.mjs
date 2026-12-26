/** Runs the checks in parallel, at most five at a time so browsers do not starve each other. Pass browser names to choose browsers; the default is chromium. */
import { spawn } from 'node:child_process';

const browsers = process.argv.slice(2);
const jobs = [
  ['scripts/test-examples-types.mjs'],
  ['scripts/test-html.mjs'],
  ...(browsers.length ? browsers : ['chromium']).flatMap((b) => ['behaviour', 'pages:1/2', 'pages:2/2'].map((p) => ['scripts/test-site.mjs', b, p])),
];
const run = (args) => new Promise((resolve) => spawn(process.execPath, args, { stdio: 'inherit' }).on('close', resolve));
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) if (await run(job)) process.exitCode = 1;
}));
