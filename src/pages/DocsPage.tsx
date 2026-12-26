import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import docs from 'virtual:docs';
import { ContentBlocks } from '../components/ContentBlocks';
import { DocumentationLayout } from '../components/DocumentationLayout';
import type { DocPage } from '../lib/content-types';
import { Head } from '../lib/head';
import { NotFound } from './NotFound';

export default function DocsPage() {
  const { slug } = useParams();
  const at = docs.findIndex((d) => d.slug === slug);
  const page = docs[at];
  const toc = useMemo(() => (page?.blocks ?? []).flatMap((b) => (b.type === 'heading' ? [{ id: b.id, text: b.text, depth: b.depth }] : [])), [page]);
  if (!page) return <NotFound />;
  return (
    <DocumentationLayout toc={toc}>
      <Head title={page.title} description={page.description} path={`/docs/${page.slug}`} />
      <article key={page.slug}>
        <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">{page.title}</h1>
        <p className="mb-8 mt-3 text-lg leading-relaxed text-fg-2">{page.description}</p>
        <ContentBlocks blocks={page.blocks} />
      </article>
      <Pager prev={docs[at - 1]} next={docs[at + 1]} />
    </DocumentationLayout>
  );
}

function Pager({ prev, next }: { prev?: DocPage; next?: DocPage }) {
  return (
    <nav aria-label="Previous and next page" className="mt-16 flex justify-between gap-6 border-t pt-6 text-[15px]">
      {prev ? (
        <Link to={`/docs/${prev.slug}`} rel="prev" className="inline-flex items-center gap-2 text-fg-2 hover:text-fg"><ArrowLeft size={15} aria-hidden />{prev.title}</Link>
      ) : <span />}
      {next ? (
        <Link to={`/docs/${next.slug}`} rel="next" className="inline-flex items-center gap-2 text-right font-medium hover:text-accent">{next.title}<ArrowRight size={15} aria-hidden /></Link>
      ) : (
        <Link to="/api" className="inline-flex items-center gap-2 font-medium hover:text-accent">API Reference<ArrowRight size={15} aria-hidden /></Link>
      )}
    </nav>
  );
}
