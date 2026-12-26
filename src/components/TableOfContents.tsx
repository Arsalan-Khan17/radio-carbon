import { useEffect, useState } from 'react';

export interface TocItem {
  id: string;
  text: string;
  depth: number;
}

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity) < 120);
      setActive((atEnd ? items.at(-1) : (passed.at(-1) ?? items[0]))?.id);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="text-[13px]">
      <h2 className="mb-2.5 font-semibold text-fg">On this page</h2>
      <ul className="space-y-1.5">
        {items.map((i) => (
          <li key={i.id} className={i.depth > 2 ? 'pl-3.5' : ''}>
            <a href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined} className="block leading-snug text-fg-3 hover:text-fg aria-[current=location]:text-accent">
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
