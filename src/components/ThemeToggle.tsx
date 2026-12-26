import { Moon, Sun } from 'lucide-react';

/** The theme lives on <html data-theme>, set before first paint by the script in index.html. */
export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Switch between dark and light theme"
      title="Switch theme"
      className="grid size-9 place-items-center rounded text-fg-2 hover:bg-raised hover:text-fg"
      onClick={() => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem('theme', next);
        } catch {
          // Storage can be blocked; the theme still changes for this visit.
        }
      }}
    >
      <Sun size={17} aria-hidden className="light:hidden" />
      <Moon size={17} aria-hidden className="hidden light:block" />
    </button>
  );
}
