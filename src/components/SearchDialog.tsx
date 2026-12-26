import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { loadIndex, search } from '../lib/search';

type Index = Awaited<ReturnType<typeof loadIndex>>;

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<Index | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return void ref.current?.close();
    ref.current?.showModal();
    ref.current?.querySelector('input')?.select();
    setFailed(false);
    loadIndex().then(setIndex, () => setFailed(true));
  }, [open]);

  const hits = useMemo(() => (index ? search(index, query) : []), [index, query]);
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, hits]);

  const go = (url: string) => {
    onClose();
    navigate(url);
  };

  return (
    <dialog
      ref={ref}
      aria-label="Search documentation"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="mx-auto mt-[10vh] w-[42rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-line-strong bg-bg p-0 backdrop:bg-black/60"
    >
      <div className="flex items-center gap-3 border-b px-4">
        <Search size={17} aria-hidden className="shrink-0 text-fg-3" />
        <input
          type="text"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls="search-results"
          aria-activedescendant={hits.length ? `search-hit-${active}` : undefined}
          aria-label="Search guides and API methods"
          placeholder="Search guides and API methods"
          value={query}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
            if (step && hits.length) {
              e.preventDefault();
              setActive((a) => (a + step + hits.length) % hits.length);
            } else if (e.key === 'Enter' && hits[active]) {
              e.preventDefault();
              go(hits[active].url);
            }
          }}
          className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-fg-3"
        />
        <button type="button" onClick={onClose} className="rounded border px-1.5 py-0.5 font-mono text-[11px] text-fg-3 hover:text-fg">Esc</button>
      </div>
      <ul ref={list} id="search-results" role="listbox" aria-label="Results" className="max-h-[60vh] overflow-y-auto p-2 empty:hidden">
        {hits.map((hit, i) => (
          <li
            key={hit.url + hit.title}
            id={`search-hit-${i}`}
            role="option"
            aria-selected={i === active}
            onPointerMove={() => setActive(i)}
            onClick={() => go(hit.url)}
            className="cursor-pointer rounded px-3 py-2 aria-selected:bg-raised"
          >
            <div className="flex items-baseline justify-between gap-4">
              <span className={`truncate ${hit.kind === 'api' ? 'font-mono text-[13px]' : 'text-[15px] font-medium'}`}>{hit.title}</span>
              <span className="shrink-0 text-xs text-fg-3">{hit.context}</span>
            </div>
            {hit.snippet && <p className="truncate text-[13px] text-fg-3">{hit.snippet}</p>}
          </li>
        ))}
      </ul>
      {!hits.length && (
        <p role="status" className="px-5 py-6 text-sm text-fg-3">
          {failed
            ? 'The search index could not be loaded. Check your connection and open search again.'
            : query.trim()
              ? index ? `Nothing matches “${query.trim()}”.` : 'Loading the index…'
              : 'Try “overflow”, “timezone” or a method name such as “diffForHumans”.'}
        </p>
      )}
    </dialog>
  );
}
