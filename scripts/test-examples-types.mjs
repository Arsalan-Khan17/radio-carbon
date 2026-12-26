/** Type-checks every runnable TypeScript example against the published declarations. */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const dir = 'test-results/types';
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const files = [];
for (const f of ['home.md', ...readdirSync('content/docs').map((n) => `docs/${n}`)]) {
  let n = 0;
  for (const m of readFileSync(`content/${f}`, 'utf8').replaceAll('\r\n', '\n').matchAll(/^```ts run[^\n]*\n([\s\S]*?)^```$/gm)) {
    const out = `${dir}/${f.replace(/[/.]/g, '_')}_${++n}.ts`;
    writeFileSync(out, `${m[1]}\nexport {};\n`);
    files.push(out);
  }
}
const options = { noEmit: true, strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'], types: [] };
const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram(files, options));
if (diagnostics.length) {
  console.error(ts.formatDiagnostics(diagnostics, { getCanonicalFileName: (x) => x, getCurrentDirectory: () => process.cwd(), getNewLine: () => '\n' }));
  process.exit(1);
}
console.log(`Types: ${files.length} examples compile`);
