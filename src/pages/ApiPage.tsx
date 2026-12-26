import { Search } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { packageVersion } from 'virtual:runtime';
import { Highlighted } from '../components/Code';
import { DocumentationLayout } from '../components/DocumentationLayout';
import api from '../generated/api.json';
import type { ApiFamily, ApiMember, ApiPage as Page } from '../lib/content-types';
import { Head } from '../lib/head';
import { NotFound } from './NotFound';

const pages = api as Page[];

export default function ApiPage() {
  const { slug } = useParams();
  if (!slug) return <Overview />;
  const page = pages.find((p) => p.slug === slug);
  return page ? <Reference key={slug} page={page} /> : <NotFound />;
}

function Overview() {
  return (
    <DocumentationLayout toc={[]}>
      <Head title="API Reference" description="Every public class, method and function of the radiocarbon package, generated from its published type declarations." path="/api" />
      <h1 className="text-[2rem] font-semibold tracking-[-0.02em] sm:text-4xl">API Reference</h1>
      <p className="mb-10 mt-3 text-lg leading-relaxed text-fg-2">
        Every public class, method and function, generated from the type declarations published in radiocarbon {packageVersion}.
      </p>
      <ul className="border-t">
        {pages.map((p) => {
          const count = p.sections.reduce((n, s) => n + s.members.length + (s.families ?? []).reduce((m, f) => m + f.names.length, 0), 0);
          return (
            <li key={p.slug} className="border-b">
              <Link to={`/api/${p.slug}`} className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[15rem_1fr_auto] sm:items-baseline">
                <span className="font-mono text-[15px] group-hover:text-accent">{p.title}</span>
                <span className="text-[15px] leading-relaxed text-fg-2">{p.description}</span>
                <span className="text-sm tabular-nums text-fg-3">{count} entries</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </DocumentationLayout>
  );
}

function Reference({ page }: { page: Page }) {
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());
  const sections = useMemo(
    () =>
      page.sections
        .map((s) => ({
          ...s,
          members: q ? s.members.filter((m) => m.name.toLowerCase().includes(q)) : s.members,
          families: (s.families ?? []).map((f) => (q ? { ...f, names: f.names.filter((n) => n.toLowerCase().includes(q)) } : f)).filter((f) => f.names.length),
        }))
        .filter((s) => s.members.length || s.families.length),
    [page, q],
  );
  // A link to a member that the filter hides clears the filter, then goes there.
  const { hash, key } = useLocation();
  const jump = useRef('');
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (!id || document.getElementById(id)) return;
    jump.current = id;
    setQuery('');
  }, [hash, key]);
  useEffect(() => {
    if (q || !jump.current) return;
    document.getElementById(jump.current)?.scrollIntoView();
    jump.current = '';
  }, [q]);
  const toc = useMemo(() => sections.map((s) => ({ id: s.id, text: s.title, depth: 2 })), [sections]);
  return (
    <DocumentationLayout toc={toc}>
      <Head title={`${page.title} API`} description={page.description} path={`/api/${page.slug}`} />
      <h1 className="text-[2rem] font-semibold tracking-[-0.02em] sm:text-4xl">{page.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-fg-2">{page.description}</p>
      <label className="mt-7 flex h-10 items-center gap-2.5 rounded border px-3 text-fg-3 focus-within:border-accent">
        <Search size={15} aria-hidden />
        <span className="sr-only">Filter members of {page.title}</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by name" className="min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-3" />
      </label>
      {!sections.length && <p role="status" className="mt-8 text-fg-2">No member of {page.title} matches “{query.trim()}”.</p>}
      {sections.map((s) => (
        <section key={s.id} aria-labelledby={s.id}>
          <h2 id={s.id} className="mt-12 text-2xl font-semibold tracking-[-0.01em]"><a href={`#${s.id}`}>{s.title}</a></h2>
          {s.doc && <p className="mt-2 leading-relaxed text-fg-2">{s.doc}</p>}
          <div className="mt-4 border-t">
            {s.members.map((m) => <Member key={m.id} m={m} />)}
            {s.families.map((f) => <Family key={f.id} f={f} />)}
          </div>
        </section>
      ))}
    </DocumentationLayout>
  );
}

function Member({ m }: { m: ApiMember }) {
  return (
    <div id={m.id} className="scroll-mt-24 border-b py-3.5 target:bg-accent-wash target:shadow-[-0.75rem_0_0_var(--accent-wash),0.75rem_0_0_var(--accent-wash)]">
      <pre className="code whitespace-pre-wrap [overflow-wrap:anywhere]"><code>
        {m.signatures.map((s, i) => <span key={i} className="block pl-4 -indent-4"><Highlighted code={s} lang="ts" /></span>)}
      </code></pre>
      {(m.doc || m.guide) && (
        <p className="mt-1 text-[15px] leading-relaxed text-fg-2">
          {m.doc}{m.doc && m.guide && ' '}
          {m.guide && <Link to={m.guide.url} className="whitespace-nowrap text-fg-3 underline decoration-line-strong underline-offset-4 hover:text-fg">Guide: {m.guide.title}</Link>}
        </p>
      )}
    </div>
  );
}

function Family({ f }: { f: ApiFamily }) {
  return (
    <div id={f.id} className="scroll-mt-24 border-b py-5">
      <h3 className="font-semibold">{f.title}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-fg-2">{f.doc}</p>
      <pre className="code mt-2 whitespace-pre-wrap"><code><Highlighted code={f.signature} lang="ts" /></code></pre>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12.5px] text-fg-2">
        {f.names.map((n) => <li key={n} id={n} className="scroll-mt-32 target:bg-accent-wash target:text-accent">{n}</li>)}
      </ul>
    </div>
  );
}
