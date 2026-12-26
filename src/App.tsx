import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NavDrawer } from './components/NavDrawer';
import { SearchDialog } from './components/SearchDialog';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

const DocsPage = lazy(() => import('./pages/DocsPage'));
const ApiPage = lazy(() => import('./pages/ApiPage'));

export function App() {
  const [searching, setSearching] = useState(false);
  const [menu, setMenu] = useState(false);
  const closeSearch = useCallback(() => setSearching(false), []);
  const closeMenu = useCallback(() => setMenu(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenu(false);
        setSearching((s) => !s);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#content" className="sr-only z-50 rounded bg-accent px-3 py-2 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <Header onSearch={() => setSearching(true)} onMenu={() => setMenu(true)} />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/docs" element={<Navigate to="/docs/introduction" replace />} />
          <Route path="/docs/:slug" element={<DocsPage />} />
          <Route path="/api/:slug?" element={<ApiPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
      <NavDrawer open={menu} onClose={closeMenu} />
      <SearchDialog open={searching} onClose={closeSearch} />
    </>
  );
}

/** Inside the Suspense boundary, so it runs once the target page (and its anchors) exist. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current;
    first.current = false;
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else if (!initial) scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);
  return null;
}
