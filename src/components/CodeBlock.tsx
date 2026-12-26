import { CopyButton } from './CopyButton';
import { Highlighted } from './Code';

/** Static code: install commands, configuration, PHP comparisons. */
export function CodeBlock({ code, lang, title }: { code: string; lang: string; title?: string }) {
  if (lang === 'sig') {
    return (
      <pre tabIndex={0} aria-label="Signature" className="code whitespace-pre-wrap border-l-2 border-line-strong py-1 pl-4 [overflow-wrap:anywhere]">
        <code><Highlighted code={code} lang="ts" /></code>
      </pre>
    );
  }
  return (
    <figure className="relative overflow-hidden rounded-md border bg-surface">
      {title && <figcaption className="flex min-h-10 items-center justify-between border-b pl-4.5 pr-1.5 text-[13px] text-fg-2">{title}<CopyButton text={code} /></figcaption>}
      <pre tabIndex={0} className={`code overflow-x-auto px-4.5 py-3.5 ${title ? '' : 'pr-12'}`}><code><Highlighted code={code} lang={lang} /></code></pre>
      {!title && <CopyButton text={code} className="absolute right-1.5 top-2 bg-surface" />}
    </figure>
  );
}
