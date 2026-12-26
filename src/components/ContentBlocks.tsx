import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import type { Block } from '../lib/content-types';
import { CodeBlock } from './CodeBlock';
import { InteractiveCodeBlock } from './InteractiveCodeBlock';

export function AnchorHeading({ depth, id, html }: { depth: number; id: string; html: string }) {
  const Tag = depth === 2 ? 'h2' : 'h3';
  return (
    <Tag id={id} className={`group font-semibold tracking-[-0.01em] ${depth === 2 ? 'mt-14 border-t pt-8 text-2xl first:mt-0 first:border-0 first:pt-2' : 'mt-10 text-lg'}`}>
      <a href={`#${id}`} className="heading-link [&_code]:font-mono [&_code]:text-[0.9em]">
        <span dangerouslySetInnerHTML={{ __html: html }} />
        <span aria-hidden className="ml-2 font-normal text-fg-3 opacity-0 group-hover:opacity-100">#</span>
      </a>
    </Tag>
  );
}

export function ContentBlocks({ blocks }: { blocks: Block[] }) {
  const navigate = useNavigate();
  // Content is plain HTML, so internal links are routed here instead of reloading the page.
  const onClick = (e: MouseEvent) => {
    const href = (e.target as Element).closest('a')?.getAttribute('href');
    const base = import.meta.env.BASE_URL;
    if (!href?.startsWith(base) || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href.slice(base.length - 1));
  };
  return (
    <div className="space-y-5" onClick={onClick}>
      {blocks.map((b, i) => {
        if (b.type === 'heading') return <AnchorHeading key={i} {...b} />;
        if (b.type === 'html') return <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: b.html }} />;
        if (b.type === 'code') return <CodeBlock key={i} {...b} />;
        return <InteractiveCodeBlock key={b.id} example={b} />;
      })}
    </div>
  );
}
