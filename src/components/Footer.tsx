import { Link } from 'react-router';
import { links } from '../lib/site';
import { Logo } from './Logo';

const columns: { title: string; items: [string, string][] }[] = [
  { title: 'Documentation', items: [['Introduction', '/docs/introduction'], ['Installation', '/docs/installation'], ['Coming from PHP', '/docs/coming-from-php'], ['API Reference', '/api']] },
  { title: 'Project', items: [['npm', links.npm], ['GitHub', links.github], ['Changelog', links.changelog], ['Issues', links.issues]] },
  { title: 'Reference', items: [['Carbon compatibility', links.compatibility], ['Known limitations', links.limitations], ['PHP Carbon', links.carbon], ['MIT License', links.license]] },
];

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-3">
            A port of <a href="https://github.com/CarbonPHP/carbon" className="underline decoration-accent underline-offset-4 hover:text-fg">PHP Carbon</a> by <a href="https://github.com/briannesbitt" className="underline decoration-accent underline-offset-4 hover:text-fg">Brian Nesbitt</a>, <a href="https://github.com/kylekatarnls" className="underline decoration-accent underline-offset-4 hover:text-fg">kylekatarnls</a> and contributors. Radiocarbon is an independent project, not affiliated with Carbon or Laravel.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="mb-3 text-sm font-semibold">{c.title}</h2>
              <ul className="space-y-2 text-sm text-fg-2">
                {c.items.map(([label, to]) => (
                  <li key={to}>
                    {to.startsWith('/') ? <Link to={to} className="hover:text-fg">{label}</Link> : <a href={to} target="_blank" rel="noreferrer" className="hover:text-fg">{label}</a>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
