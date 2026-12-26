import { NavLink } from 'react-router';
import { navGroups } from '../lib/nav';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Guides and reference" className="space-y-7 text-sm">
      {navGroups.map((group) => (
        <div key={group.title}>
          <h2 className="mb-2 font-semibold text-fg">{group.title}</h2>
          <ul className="border-l">
            {group.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  onClick={onNavigate}
                  className="-ml-px block border-l border-transparent py-1.5 pl-4 text-fg-2 hover:border-line-strong hover:text-fg aria-[current=page]:border-accent aria-[current=page]:text-fg"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
