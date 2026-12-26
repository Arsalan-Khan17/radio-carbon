import { Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export function CopyButton({ text, label = 'Copy code', className = '' }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = setTimeout(() => setState('idle'), 1600);
    return () => clearTimeout(t);
  }, [state]);
  const Icon = state === 'copied' ? Check : state === 'failed' ? X : Copy;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-8 shrink-0 place-items-center rounded text-fg-3 hover:bg-raised hover:text-fg ${className}`}
      onClick={() => {
        // Clipboard access can be missing (plain HTTP) or denied.
        Promise.resolve()
          .then(() => navigator.clipboard.writeText(text))
          .then(() => setState('copied'), () => setState('failed'));
      }}
    >
      <Icon size={15} aria-hidden className={state === 'copied' ? 'text-accent' : ''} />
      <span className="sr-only" role="status">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : ''}</span>
    </button>
  );
}
