# Radiocarbon documentation

Interactive documentation for the [radiocarbon](https://www.npmjs.com/package/radiocarbon) npm package. Examples run in the reader's browser against the published package.

```sh
npm install
npm run dev        # development server
npm run build      # static site in dist/
npm run preview    # serve dist/
npm test           # after a build: types, HTML, and every example in Chromium
npm test chromium firefox webkit
npm run typecheck
npm run og         # regenerate public/og.png
```

The browser tests need `npx playwright install` once.

## Layout

| Path | Contents |
|---|---|
| `content/` | All documentation, as Markdown. File order sets page order. |
| `src/components/`, `src/pages/` | The interface |
| `src/runtime/` | Example execution: page client, worker and output formatter |
| `build/` | Vite plugins that compile content and bundle the runtime |
| `scripts/gen-api.mjs` | Builds the API reference from the package's type declarations |
| `scripts/api-docs.mjs` | Descriptions for members that have none in the declarations |

## Writing examples

A ` ```ts run title="…" ` fence is a runnable example. Add `throws` if it is meant to fail, or `auto` to run it on load. A ` ```js alt ` fence directly after it adds a JavaScript version. A ` ```sig ` fence shows signatures. `npm test` runs every example and type-checks it.

## Execution

Each run uses a new Web Worker inside an iframe with `sandbox="allow-scripts"` and a policy that blocks all network requests. Runs stop after 5 seconds.

## Updating radiocarbon

Install the new version with `npm install --save-exact radiocarbon@<version>`, then build and test. `content/docs/24-typescript.md`, `scripts/gen-api.mjs` and `scripts/test-examples-types.mjs` work around `dist/generated/magic.d.ts` not being referenced in 1.0.0-rc.3. Remove that once a release fixes it.

## Deployment

`dist/` is static. Serve `/docs/name` from `docs/name.html` (the default on GitHub Pages, Netlify and Cloudflare Pages; `vercel.json` enables it on Vercel).

- `VITE_SITE_URL`: the public address, including any sub-path. Adds canonical links, absolute Open Graph URLs and a sitemap.
- `BASE_PATH`: set it when the site lives under a sub-path, for example `/radiocarbon/`.
