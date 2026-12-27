/**
 * Bundles the example runtime (the published radiocarbon package plus the worker that executes code)
 * into one self-contained script, and exposes radiocarbon's optional side-effect modules
 * (`radiocarbon/locales/*`, `radiocarbon/data/tz`) as static files, byte for byte as published.
 */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';

const VIRTUAL = 'virtual:runtime';
const pkgDir = resolve('node_modules/radiocarbon');

/**
 * Import path under `radiocarbon/` → its file, from the package's own exports. Locales with the same
 * text share a file, so an id such as en_US may be stored under another name.
 */
function moduleFiles(): Map<string, string> {
  const { exports } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as { exports: Record<string, { default: string }> };
  const files = new Map([['data/tz', join(pkgDir, exports['./data/tz']!.default)]]);
  for (const f of readdirSync(join(pkgDir, 'dist/locales'))) if (f.endsWith('.js')) files.set(`locales/${f.slice(0, -3)}`, join(pkgDir, 'dist/locales', f));
  for (const [key, target] of Object.entries(exports))
    if (key.startsWith('./locales/') && !key.includes('*')) files.set(key.slice(2), join(pkgDir, target.default));
  return files;
}

async function bundleRunner(): Promise<string> {
  const result = await build({
    entryPoints: [resolve('src/runtime/worker.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    legalComments: 'none',
    define: { 'import.meta.url': '"about:blank"' },
    logLevel: 'error',
  });
  return result.outputFiles[0]!.text;
}

export function runtimePlugin(): Plugin {
  const version = (JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as { version: string }).version;
  const modulesDir = `runtime/radiocarbon-${version}`;
  let isBuild = false;
  let isSsr = false;
  let base = '/';
  let code = '';
  let runnerFile = 'runtime/runner.js';

  return {
    name: 'radiocarbon-runtime',
    configResolved(config) {
      isBuild = config.command === 'build';
      isSsr = Boolean(config.build.ssr);
      base = config.base;
    },
    async buildStart() {
      if (!isBuild || isSsr) return;
      code = await bundleRunner();
      runnerFile = `runtime/runner-${createHash('sha256').update(code).digest('hex').slice(0, 10)}.js`;
    },
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : undefined),
    load(id) {
      if (id !== `\0${VIRTUAL}`) return;
      return [
        `export const runnerUrl = ${JSON.stringify(base + runnerFile)};`,
        `export const modulesUrl = ${JSON.stringify(`${base}${modulesDir}/`)};`,
        `export const packageVersion = ${JSON.stringify(version)};`,
      ].join('\n');
    },
    generateBundle() {
      if (isSsr) return;
      this.emitFile({ type: 'asset', fileName: runnerFile, source: code });
      for (const [id, file] of moduleFiles())
        this.emitFile({ type: 'asset', fileName: `${modulesDir}/${id}.js`, source: readFileSync(file) });
    },
    configureServer(server) {
      let cached: Promise<string> | null = null;
      server.watcher.on('change', (f) => {
        if (f.replaceAll('\\', '/').includes('/src/runtime/')) cached = null;
      });
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0]!.slice(base.length - 1);
        if (url === '/runtime/runner.js') {
          cached ??= bundleRunner();
          cached.then((js) => res.setHeader('content-type', 'text/javascript').end(js), next);
          return;
        }
        const match = url.match(/^\/runtime\/radiocarbon-[^/]+\/(locales\/[\w@-]+|data\/tz)\.js$/);
        if (!match) return next();
        const file = moduleFiles().get(match[1]!);
        if (!file) return void res.writeHead(404).end();
        res.setHeader('content-type', 'text/javascript').end(readFileSync(file));
      });
    },
  };
}
