import { Menu, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { links } from '../lib/site';
import { GitHubIcon, Logo } from './Logo';
import { packageVersion } from 'virtual:runtime';
import { ThemeToggle } from './ThemeToggle';

const navClass = 'rounded px-2.5 py-1.5 text-sm text-fg-2 hover:text-fg aria-[current=page]:text-fg';

export function Header({ onSearch, onMenu }: { onSearch: () => void; onMenu: () => void }) {
  const [mod, setMod] = useState('Ctrl');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setMod('⌘');
  }, []);
  return (
    <header className="sticky top-0 z-30 border-b bg-bg">
      <div className="mx-auto flex h-15 max-w-[90rem] items-center gap-1 px-4 sm:px-6">
        <Link to="/" className="rounded"><Logo /></Link>
        <a
          href={`${links.github}/releases/tag/v${packageVersion}`}
          target="_blank"
          rel="noreferrer"
          title={`Release notes for radiocarbon ${packageVersion}`}
          className="ml-2 mr-3 hidden rounded-full border px-2 py-0.5 font-mono text-[11px] text-fg-2 hover:border-line-strong hover:text-fg sm:inline-block lg:mr-6"
        >
          v{packageVersion}
        </a>
        <nav aria-label="Main" className="hidden items-center md:flex">
          <NavLink to="/docs" className={navClass}>Documentation</NavLink>
          <NavLink to="/api" className={navClass}>API Reference</NavLink>
          <a href={links.npm} target="_blank" rel="noreferrer" className={navClass}>npm</a>
        </nav>
        <button
          type="button"
          onClick={onSearch}
          aria-keyshortcuts="Control+K Meta+K"
          className="ml-auto flex h-9 items-center gap-2 rounded text-sm text-fg-3 hover:text-fg max-sm:w-9 max-sm:justify-center sm:w-56 sm:border sm:px-3 sm:hover:border-line-strong"
        >
          <Search size={16} aria-hidden />
          <span className="max-sm:sr-only">Search</span>
          <kbd className="ml-auto hidden font-mono text-[11px] sm:inline">{mod} K</kbd>
        </button>
        <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub repository" title="GitHub" className="hidden size-9 place-items-center rounded text-fg-2 hover:bg-raised hover:text-fg sm:ml-1 sm:grid">
          <GitHubIcon />
        </a>
        <ThemeToggle />
        <button type="button" onClick={onMenu} aria-label="Open navigation" aria-haspopup="dialog" className="grid size-9 place-items-center rounded text-fg-2 hover:bg-raised hover:text-fg lg:hidden">
          <Menu size={18} aria-hidden />
        </button>
      </div>
    </header>
  );
}
