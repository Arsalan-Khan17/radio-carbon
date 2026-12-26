import { Link } from 'react-router';
import { Head } from '../lib/head';

export function NotFound() {
  return (
    <main id="content" className="mx-auto min-h-[60vh] max-w-2xl px-6 py-28">
      <Head title="Page not found" description="This page does not exist." path="/404" />
      <h1 className="text-3xl font-semibold tracking-tight">This page does not exist</h1>
      <p className="mt-4 text-fg-2">
        Go to the <Link to="/docs/introduction" className="text-fg underline decoration-accent underline-offset-4">documentation</Link> or the{' '}
        <Link to="/api" className="text-fg underline decoration-accent underline-offset-4">API reference</Link>, or press Ctrl K to search.
      </p>
    </main>
  );
}
