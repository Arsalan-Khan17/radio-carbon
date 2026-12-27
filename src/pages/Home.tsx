import { ArrowRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import home from 'virtual:home';
import { packageVersion } from 'virtual:runtime';
import { CodeBlock } from '../components/CodeBlock';
import { CopyButton } from '../components/CopyButton';
import { DecayCurve } from '../components/DecayCurve';
import { InteractiveCodeBlock } from '../components/InteractiveCodeBlock';
import type { ExampleBlock } from '../lib/content-types';
import { Head } from '../lib/head';
import { defaultDescription, links, siteName } from '../lib/site';

interface Feature {
  id: string;
  title: string;
  text: string;
  link: { to: string; label: string };
  example: ExampleBlock;
}

const hero = home.blocks.find((b): b is ExampleBlock => b.type === 'example')!;
const features: Feature[] = home.blocks.flatMap((b, i) => {
  if (b.type !== 'heading') return [];
  const body = home.blocks[i + 1];
  const example = home.blocks[i + 2];
  if (body?.type !== 'html' || example?.type !== 'example') return [];
  const link = body.html.match(/<a href="([^"]+)">([^<]+)<\/a>/)!;
  const text = body.html.replace(link[0], '').replace(/<[^>]+>/g, '').trim();
  return [{ id: b.id, title: b.text, text, link: { to: link[1]!.slice(import.meta.env.BASE_URL.length - 1), label: link[2]! }, example }];
});

export function Home() {
  return (
    <main id="content">
      <Head title={siteName} description={defaultDescription} path="/" />
      <section className="mx-auto max-w-[90rem] px-4 sm:px-6">
        <div className="grid items-center gap-x-16 gap-y-12 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <h1 className="max-w-[13ch] text-balance text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl">
              The Carbon date API, in JavaScript
            </h1>
            <p className="mt-6 max-w-[33rem] text-lg leading-relaxed text-fg-2">
              Radiocarbon is a TypeScript port of PHP Carbon, the date library Laravel uses, built on the Temporal API. It keeps Carbon’s method names, defaults and month-overflow rules.
            </p>
            <InstallCommand />
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
              <Link to="/docs/introduction" className="inline-flex h-10 items-center gap-2 rounded bg-accent px-4 font-semibold text-accent-ink hover:brightness-110">
                Read the documentation <ArrowRight size={16} aria-hidden />
              </Link>
              <a href={links.npm} target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-line-strong underline-offset-4 hover:text-fg">Version {packageVersion} on npm</a>
            </div>
          </div>
          <div className="min-w-0"><InteractiveCodeBlock example={hero} /></div>
        </div>
        <DecayCurve />
      </section>

      <section aria-labelledby="features" className="mx-auto max-w-[90rem] px-4 pb-8 pt-20 sm:px-6 sm:pt-28">
        <h2 id="features" className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">What it does</h2>
        <Features />
      </section>

      <section aria-labelledby="checked" className="mx-auto max-w-[90rem] px-4 py-16 sm:px-6">
        <div className="grid gap-6 border-y py-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 id="checked" className="text-2xl font-semibold leading-snug tracking-[-0.02em]">Checked against PHP, case by case</h2>
          <p className="max-w-[44rem] leading-relaxed text-fg-2">
            The project records what PHP Carbon 3.16.1 returns and compares its own output. Its README reports 50,494 identical results out of 50,636 cases. The remaining 142 are documented one by one, with the reason for each, in the{' '}
            <a href={links.compatibility} target="_blank" rel="noreferrer" className="text-fg underline decoration-accent underline-offset-4">compatibility report</a>.
          </p>
        </div>
      </section>

      <section aria-labelledby="install" className="mx-auto max-w-[90rem] px-4 pb-24 pt-6 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <h2 id="install" className="text-3xl font-semibold tracking-[-0.025em]">Install it</h2>
            <p className="mt-4 max-w-[26rem] leading-relaxed text-fg-2">
              One package, two sizes. Web pages import the lite version, 8.7 KiB gzipped. Servers import the full library. Types are included.
            </p>
            <Link to="/docs/lite-or-full" className="mt-4 mr-6 inline-flex items-center gap-2 font-medium hover:text-accent">Lite or full <ArrowRight size={15} aria-hidden /></Link>
            <Link to="/docs/installation" className="mt-4 inline-flex items-center gap-2 font-medium hover:text-accent">Installation guide <ArrowRight size={15} aria-hidden /></Link>
          </div>
          <div className="min-w-0 space-y-3">
            <CodeBlock lang="sh" code="npm install radiocarbon" />
            <CodeBlock lang="ts" title="Lite, for web pages" code={`import { Carbon } from 'radiocarbon/lite';\nimport 'radiocarbon/locales/fr'; // each language you show`} />
            <CodeBlock lang="ts" title="Full" code={`import { Carbon, CarbonInterval, CarbonPeriod } from 'radiocarbon';`} />
          </div>
        </div>
      </section>
    </main>
  );
}

function InstallCommand() {
  const command = 'npm install radiocarbon';
  return (
    <div className="mt-8 flex h-12 max-w-[24rem] items-center rounded border border-line-strong pl-4 pr-1.5 font-mono text-sm">
      <span aria-hidden className="mr-3 select-none text-fg-3">$</span>
      <code className="flex-1 truncate">{command}</code>
      <CopyButton text={command} label="Copy install command" />
    </div>
  );
}

function Features() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? features.length - 1 : step ? (active + step + features.length) % features.length : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };
  return (
    <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[15rem_1fr]">
      <div role="tablist" aria-label="Features" aria-orientation="vertical" onKeyDown={onKeyDown} className="flex gap-x-1 max-lg:overflow-x-auto max-lg:border-b lg:flex-col lg:border-l">
        {features.map((f, i) => (
          <button
            key={f.id}
            ref={(el) => void (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`tab-${f.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${f.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="shrink-0 whitespace-nowrap border-transparent px-3 py-2.5 text-left text-[17px] text-fg-2 hover:text-fg aria-selected:border-accent aria-selected:font-medium aria-selected:text-fg max-lg:border-b-2 lg:-ml-px lg:border-l-2 lg:px-5"
          >
            {f.title}
          </button>
        ))}
      </div>
      {features.map((f, i) => (
        <div key={f.id} role="tabpanel" id={`panel-${f.id}`} aria-labelledby={`tab-${f.id}`} hidden={i !== active} className="min-w-0 lg:min-h-[31rem]">
          <p className="max-w-[40rem] text-lg leading-relaxed text-fg-2">
            {f.text}{' '}
            <Link to={f.link.to} className="whitespace-nowrap text-fg underline decoration-accent underline-offset-4">Guide: {f.link.label}</Link>
          </p>
          <div className="mt-6"><InteractiveCodeBlock example={f.example} /></div>
        </div>
      ))}
    </div>
  );
}
