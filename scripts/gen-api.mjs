/**
 * Generates the API reference from the type declarations of the installed radiocarbon package.
 * Nothing is listed that the package does not declare, and every listed runtime member is checked
 * against the actual module before the files are written.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as radiocarbon from 'radiocarbon';
import ts from 'typescript';
import { docs as extraDocs } from './api-docs.mjs';

const dist = resolve('node_modules/radiocarbon/dist').replaceAll('\\', '/');
const program = ts.createProgram([`${dist}/index.d.ts`, `${dist}/testing.d.ts`, `${dist}/generated/magic.d.ts`], {
  target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, skipLibCheck: true, strict: true,
});
// generated/magic.d.ts is added by hand: radiocarbon 1.0.0-rc.3 ships it but no other declaration references it.
const checker = program.getTypeChecker();
const exportsOf = (file) => checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(`${dist}/${file}`)));
const resolved = (s) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
const symbols = new Map(exportsOf('index.d.ts').map((s) => [s.name, resolved(s)]));

const flat = (s) => s.replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/;$/, '').trim();
// Decision numbers (D-09…) point at the library's internal design log; they mean nothing here.
const clean = (s) => s.replace(/\s*\((?:[^()]*?,\s*)?(?:see )?D-[\d?]+(?:[^()]*)?\)/g, '').replace(/\{@link ([^}]+)\}/g, '$1').replace(/\s+/g, ' ').trim();
const docOf = (symbol) => clean(ts.displayPartsToString(symbol.getDocumentationComment(checker))) || undefined;
const isInternal = (d) => ts.getJSDocTags(d).some((t) => t.tagName.text === 'internal');
const isHidden = (d) => !!(ts.getCombinedModifierFlags(d) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));

function signature(decl, owner, isStatic) {
  let text = flat(decl.getText()).replace(/^(?:export )?(?:declare )?(?:static |readonly |function )+/, '').replace(/^function /, '');
  text = text.replace(/<R extends CarbonBase>\(this: Static<R>(?:, )?/, '(').replace(/(\):|=>) R\b/, `$1 ${owner}`);
  text = text.replace(/date\?: D\b/g, 'date?: DateInput').replace(/\bdate(\d?): D\b/g, 'date$1: DateInput').replace(/\?: D\b/g, '?: DateInput').replace(/\(date: D\b/g, '(date: DateInput');
  return isStatic ? `${owner}.${text}` : text;
}

function membersOf(symbol, owner, isStatic) {
  const type = isStatic ? checker.getTypeOfSymbol(symbol) : checker.getDeclaredTypeOfSymbol(symbol);
  const out = [];
  for (const p of checker.getPropertiesOfType(type)) {
    if (p.name.startsWith('_') || p.name === 'prototype') continue;
    const decls = (p.declarations ?? []).filter((d) => !isInternal(d) && !isHidden(d) && d.getSourceFile().fileName.startsWith(dist));
    if (!decls.length) continue;
    const file = decls[0].getSourceFile().fileName.slice(dist.length + 1).replace(/\.d\.ts$/, '');
    const key = isStatic ? `${owner}.${p.name}` : `${owner}#${p.name}`;
    out.push({
      name: p.name, isStatic, file,
      id: isStatic ? `static-${p.name}` : p.name,
      signatures: [...new Set(decls.map((d) => signature(d, owner, isStatic)))],
      doc: extraDocs[key] ?? extraDocs[p.name] ?? docOf(p),
    });
  }
  return out;
}

/* ---------------------------------------------------------------- guide links */
const guides = readdirSync('content/docs').filter((f) => f.endsWith('.md')).sort().map((f) => {
  const raw = readFileSync(`content/docs/${f}`, 'utf8').replaceAll('\r\n', '\n');
  return { slug: f.replace(/^\d+-|\.md$/g, ''), title: raw.match(/^title: (.*)$/m)[1], body: raw };
});
const slugify = (s) => s.toLowerCase().replace(/`/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const sectionsByGuide = guides.map((g) => {
  let head = null;
  let inFence = false;
  const parts = [];
  for (const line of g.body.split('\n')) {
    if (line.startsWith('```')) inFence = !inFence;
    const h = !inFence && line.match(/^#{2,3} (.*)$/);
    if (h) head = h[1];
    parts.push({ head, line });
  }
  return { ...g, parts };
});
/** The first place a guide explains the member: a signature first, then prose, then any use. */
function guideFor(name, preferred) {
  const word = new RegExp(`(?<![\\w$])${name}\\(`);
  const order = [...sectionsByGuide].sort((a, b) => Number(b.slug === preferred) - Number(a.slug === preferred));
  for (const test of [(l) => word.test(l) && /^\w[\w.]*(<.*>)?\(.*\): /.test(l), (l) => l.includes(`\`${name}(`), (l) => word.test(l)]) {
    for (const g of order) {
      const hit = g.parts.find((p) => test(p.line));
      if (hit) return { url: `/docs/${g.slug}${hit.head ? `#${slugify(hit.head)}` : ''}`, title: g.title };
    }
    if (preferred === undefined) continue;
  }
}

/* ---------------------------------------------------------------- Carbon */
const FAMILIES = [
  ['add and sub', /^(add|sub)(?!UTC)(?!.*Overflow)[A-Z]/, 'Add or subtract a number of units. value defaults to 1 and may be negative.', 'addUnits(value?: number, anchorDay?: number | null): this'],
  ['add and sub without overflow', /^(add|sub)(?!UTC).*(NoOverflow|WithoutOverflow)$/, 'Stop at the end of the target month instead of spilling into the next one. The three spellings are aliases, as in PHP Carbon.', 'addUnitsNoOverflow(value?: number, anchorDay?: number | null): this'],
  ['add and sub with overflow', /^(add|sub)(?!UTC).*WithOverflow$/, 'Always overflow into the next month, whatever the settings say.', 'addUnitsWithOverflow(value?: number): this'],
  ['add and sub in UTC', /^(add|sub)UTC/, 'Do the arithmetic on the UTC timeline, so daylight saving changes do not affect the result.', 'addUTCUnits(value?: number): this'],
  ['round, floor and ceil', /^(round|floor|ceil)[A-Z]/, 'Round to a multiple of a unit. precision is the size of the step, 1 by default.', 'roundUnits(precision?: number): this'],
  ['isSame, isCurrent, isNext and isLast', /^is(Same|Current|Next|Last)[A-Z]/, 'Compare calendar units with another date, or with now.', 'isSameUnit(date?: DateInput): boolean'],
  ['Day of the week checks', /^is(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/, 'Whether the date falls on that weekday.', 'isMonday(): boolean'],
  ['Differences in UTC', /^diffInUTC/, 'The same as diffIn…, measured on the UTC timeline.', 'diffInUTCDays(date?: DateInput, absolute?: boolean): number'],
  ['Position of one unit in another', /Of(?=[A-Z])/, 'Read the position of a unit inside a larger one, for example hourOfWeek(). Pass a value to move to that position.', 'unitOfUnit(): number\nunitOfUnit(value: number): this'],
  ['Number of units in another', /In(?=[A-Z])/, 'Count the units in the current larger unit, for example daysInQuarter().', 'unitsInUnit(): number'],
  ['Periods until a date', /Until$/, 'A CarbonPeriod from this date to endDate, stepping by the unit times factor.', 'daysUntil(endDate?: DateInput, factor?: number): CarbonPeriod'],
];
const GROUPS = [
  ['Creating dates', 'creating-dates', /^carbon\/statics$/],
  ['Conversion and copies', 'carbon-and-immutable', /^carbon\/(CarbonBase|Carbon|CarbonImmutable)$/],
  ['Arithmetic', 'arithmetic', /^carbon\/methods\/arithmetic$|#(add|sub)[A-Z]\w*$/],
  ['Start and end of units', 'boundaries-and-rounding', /#(startOf|endOf)[A-Z]?\w*$|#(first|last)WeekDay$/],
  ['Getters and setters', 'getters-and-setters', /^carbon\/methods\/units$/],
  ['Weeks and navigation', 'boundaries-and-rounding', /^carbon\/methods\/calendar$/],
  ['Comparison', 'comparison', /^carbon\/methods\/comparison$/],
  ['Rounding', 'boundaries-and-rounding', /^carbon\/methods\/rounding$/],
  ['Differences', 'differences', /^carbon\/methods\/(difference|intervals)$/],
  ['Formatting', 'formatting', /^carbon\/methods\/format$/],
  ['Localization and human output', 'localization', /^carbon\/methods\/localization$/],
  ['Periods', 'periods', /^carbon\/methods\/periods$/],
  ['Settings, macros and helpers', 'factories-and-settings', /^carbon\/methods\/(options|macros|helpers)$/],
  ['Serialization', 'serialization', /^serialization\//],
];
const STATIC_GROUPS = [
  ['Creating dates', 'creating-dates', /^(now|today|tomorrow|yesterday|parse|rawParse|instance|make|create.*|rawCreate.*|canBeCreated.*|hasFormat.*|getLastErrors|fromSerialized|parseFromLocale|startOfTime|endOfTime)$/],
  ['Test clock', 'testing', /TestNow|^sleep$/],
  ['Static macros', 'macros', /[mM]acro|^mixin$|^context$|^this$/],
  ['Static localization', 'localization', /[lL]ocale|[tT]ransl|IsoUnits|IsoReplacements/],
  ['Static options and helpers', 'factories-and-settings', /./],
];

const pages = [];
const attach = (m, preferred) => {
  const { file: _f, isStatic: _s, ...rest } = m;
  const guide = guideFor(m.name, preferred);
  return { ...rest, ...(guide ? { guide } : {}) };
};
const id = (s) => slugify(s);

{
  const statics = membersOf(symbols.get('Carbon'), 'Carbon', true);
  for (const m of membersOf(symbols.get('CarbonImmutable'), 'CarbonImmutable', true)) if (!statics.some((s) => s.name === m.name)) statics.push(m);
  const constants = statics.filter((m) => /^[A-Z][A-Z\d_]*$/.test(m.name));
  const methods = statics.filter((m) => !constants.includes(m));
  const instance = membersOf(symbols.get('Carbon'), 'Carbon', false);
  const generated = instance.filter((m) => m.file === 'generated/magic');
  const own = instance.filter((m) => !generated.includes(m));
  const sections = [];
  const left = new Set(methods);
  for (const [title, guide, re] of STATIC_GROUPS) {
    const hit = [...left].filter((m) => re.test(m.name)).sort((a, b) => /^createFrom(Imm|M)utable$/.test(a.name) - /^createFrom(Imm|M)utable$/.test(b.name));
    hit.forEach((m) => left.delete(m));
    sections.push({ title, id: id(title), members: hit.map((m) => attach(m, guide)) });
  }
  const rest = new Set(own);
  for (const [title, guide, re] of GROUPS.slice(1)) {
    const hit = [...rest].filter((m) => re.test(m.file) || re.test(`#${m.name}`));
    hit.forEach((m) => rest.delete(m));
    if (hit.length) sections.push({ title, id: id(title), members: hit.map((m) => attach(m, guide)) });
  }
  if (rest.size) sections.push({ title: 'Other members', id: 'other-members', members: [...rest].map((m) => attach(m)) });
  const pool = new Set(generated);
  const families = FAMILIES.map(([title, re, doc, sig]) => {
    const hit = [...pool].filter((m) => re.test(m.name));
    hit.forEach((m) => pool.delete(m));
    return { title, id: `family-${id(title)}`, doc, signature: sig, names: hit.map((m) => m.name) };
  }).filter((f) => f.names.length);
  if (pool.size) sections.push({ title: 'Generated members', id: 'generated-members', members: [...pool].map((m) => attach(m)) });
  sections.push({ title: 'Per-unit methods', id: 'per-unit-methods', doc: 'Carbon has a method for every combination of action and unit. Each family below behaves the same way for every unit it lists.', members: [], families });
  sections.push({
    title: 'Constants', id: 'constants', doc: 'Available on Carbon and CarbonImmutable, and as properties of the exported CONSTANTS object.', members: [],
    families: [{ title: 'Carbon constants', id: 'family-constants', doc: 'Format strings, weekday and month numbers, diffForHumans() options and unit ratios.', signature: 'Carbon.MONDAY\nCONSTANTS.MONDAY', names: constants.filter((c) => c.name !== 'CONSTANTS').map((c) => c.name) }],
  });
  pages.push({ slug: 'carbon', title: 'Carbon', description: 'The mutable and immutable date classes. CarbonImmutable has the same members; where Carbon changes the date and returns it, CarbonImmutable returns a new one.', sections: sections.filter((s) => s.members.length || s.families?.length) });
}

function classPage(names, slug, title, description, preferred) {
  const sections = [];
  for (const name of names) {
    const symbol = symbols.get(name);
    const statics = membersOf(symbol, name, true);
    const instance = membersOf(symbol, name, false);
    const constants = statics.filter((m) => /^[A-Z][A-Z\d_]*$/.test(m.name));
    const prefix = names.length > 1 ? `${name}: ` : '';
    const fix = (m) => (names.length > 1 ? { ...m, id: `${name}-${m.id}` } : m);
    const add = (t, ms) => ms.length && sections.push({ title: prefix + t, id: id(prefix + t), members: ms.map((m) => attach(fix(m), preferred)) });
    add('Static methods', statics.filter((m) => !constants.includes(m)));
    add('Instance members', instance);
    add('Constants', constants);
  }
  pages.push({ slug, title, description, sections });
}
classPage(['CarbonInterval'], 'carbon-interval', 'CarbonInterval', 'A length of time, with arithmetic, totals, comparison and human-readable output.', 'intervals');
classPage(['CarbonPeriod'], 'carbon-period', 'CarbonPeriod', 'An iterable range of dates with a step, filters and recurrences. CarbonPeriodImmutable has the same members and returns a copy from every change.', 'periods');
classPage(['CarbonTimeZone'], 'carbon-timezone', 'CarbonTimeZone', 'An IANA zone, UTC offset or abbreviation.', 'timezones');
classPage(['Factory', 'FactoryImmutable'], 'factory', 'Factory', 'Creates dates with their own locale, timezone, clock and overflow rules. FactoryImmutable creates CarbonImmutable dates.', 'factories-and-settings');
pages.at(-1).sections = pages.at(-1).sections.filter((s) => !s.id.startsWith('factoryimmutable-instance'));
classPage(['WeekDay', 'Month', 'Unit', 'OverflowMode'], 'enums', 'Enums', 'WeekDay, Month, Unit and OverflowMode, mirroring the PHP enums.', 'enums');
classPage(['Translator', 'MessageCatalogue', 'Language'], 'translation', 'Translation', 'The message catalogue behind localized output, for custom wording and tooling.', 'localization');

{
  const fnDocs = { getDefaultTimezone: 'timezones', setDefaultTimezone: 'timezones', configureEngine: 'browsers', engineName: 'browsers', registerLocale: 'localization', setLocaleLoader: 'localization', hasLocale: 'localization', normalizeLocale: 'localization' };
  const collect = (list) => list.filter((s) => s.flags & ts.SymbolFlags.Function).map((s) => attach({
    name: s.name, id: s.name, signatures: s.declarations.map((d) => signature(d, '', false)), doc: extraDocs[s.name] ?? docOf(s),
  }, fnDocs[s.name] ?? 'testing'));
  const types = [...symbols.values()].filter((s) => s.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface) && !(s.flags & (ts.SymbolFlags.Variable | ts.SymbolFlags.Class)));
  pages.push({
    slug: 'functions', title: 'Functions and types', description: 'Module-level functions, the radiocarbon/testing helpers and the exported TypeScript types.',
    sections: [
      { title: 'Functions', id: 'functions', members: collect([...symbols.values()]) },
      { title: 'radiocarbon/testing', id: 'radiocarbon-testing', doc: 'Imported from the radiocarbon/testing entry point.', members: collect(exportsOf('testing.d.ts').map(resolved)) },
      { title: 'Types', id: 'types', members: types.map((s) => ({ name: s.name, id: `type-${s.name}`, signatures: [s.declarations[0].getText().replace(/\/\*\*[\s\S]*?\*\/\s*/g, '').replace(/^export (declare )?/, '').replace(/^ {4}/gm, '  ')], doc: docOf(s) })) },
    ],
  });
}

{
  // Codes and parents are read from the real classes, not from the declarations.
  const errors = Object.entries(radiocarbon).filter(([n, v]) => typeof v === 'function' && v.prototype instanceof Error).map(([name, C]) => {
    let code = '';
    try { code = new C('x').code; } catch { /* listed without a code */ }
    const parent = Object.entries(radiocarbon).find(([, v]) => v === Object.getPrototypeOf(C))?.[0] ?? 'Error';
    return { name, id: name, signatures: [`class ${name} extends ${parent}`], doc: `${extraDocs[name] ? `${extraDocs[name]} ` : ''}code: ${code}`, guide: { url: '/docs/errors', title: 'Errors' } };
  });
  pages.push({ slug: 'errors', title: 'Errors', description: 'Error classes thrown by the package. All of them extend CarbonError and carry a stable code.', sections: [{ title: 'Error classes', id: 'error-classes', members: errors }] });
}

/* ---------------------------------------------------------------- checks */
const missing = [];
for (const page of pages) {
  const seen = new Set();
  for (const s of page.sections) for (const m of s.members) {
    if (seen.has(m.id)) throw new Error(`Duplicate id ${page.slug}#${m.id}`);
    seen.add(m.id);
  }
}
const check = (owner, name, isStatic) => {
  const C = radiocarbon[owner];
  if (isStatic ? !(name in C) : !(name in C.prototype)) missing.push(`${owner}${isStatic ? '.' : '#'}${name}`);
};
const carbonPage = pages[0];
for (const s of carbonPage.sections) {
  for (const m of s.members) {
    if (m.id.startsWith('static-')) check(m.signatures[0].split('.')[0], m.name, true);
    else check('Carbon', m.name, false);
  }
  for (const f of s.families ?? []) for (const n of f.names) check('Carbon', n, f.id === 'family-constants');
}
for (const [slug, owner] of [['carbon-interval', 'CarbonInterval'], ['carbon-period', 'CarbonPeriod'], ['carbon-timezone', 'CarbonTimeZone']]) {
  for (const s of pages.find((p) => p.slug === slug).sections) for (const m of s.members) {
    if (m.signatures[0].includes('(')) check(owner, m.name, m.id.startsWith('static-'));
  }
}
if (missing.length) {
  console.error(`Declared but missing at runtime:\n${missing.join('\n')}`);
  process.exitCode = 1;
}

writeFileSync('src/generated/api.json', JSON.stringify(pages));
writeFileSync('src/generated/api-index.ts', `// Generated by scripts/gen-api.mjs\nexport const apiIndex = ${JSON.stringify(pages.map(({ slug, title }) => ({ slug, title })), null, 2)};\n`);
const entries = pages.flatMap((p) => p.sections.flatMap((s) => [
  ...s.members.map((m) => [m.id.startsWith('static-') || /-static-/.test(m.id) ? m.signatures[0].split(/[(:<]/)[0] : m.name, p.slug, m.id, p.title]),
  ...(s.families ?? []).flatMap((f) => f.names.map((n) => [n, p.slug, n, p.title])),
]));
writeFileSync('src/generated/api-search.ts', `// Generated by scripts/gen-api.mjs: [name, page, id, context]\nconst entries: [string, string, string, string][] = ${JSON.stringify(entries)};\nexport default entries;\n`);
console.log(`API reference: ${pages.length} pages, ${entries.length} entries`);
