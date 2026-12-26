import { StrictMode } from 'react';
import { prerender } from 'react-dom/static.edge';
import { StaticRouter } from 'react-router';
import docs from 'virtual:nav';
import { App } from './App';
import { apiIndex } from './generated/api-index';

export const routes = ['/', ...docs.map((d) => `/docs/${d.slug}`), '/api', ...apiIndex.map((p) => `/api/${p.slug}`)];

export async function render(path: string): Promise<string> {
  const base = import.meta.env.BASE_URL;
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter basename={base} location={base.replace(/\/$/, '') + path}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  return new Response(prelude).text();
}
