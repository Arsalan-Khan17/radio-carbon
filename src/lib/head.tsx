import { siteName } from './site';

/** React 19 hoists these into <head>, both in prerendered HTML and on client navigation. */
export function Head({ title, description, path }: { title: string; description: string; path: string }) {
  const site = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '');
  const full = title === siteName ? `${siteName}: Carbon dates for JavaScript and TypeScript` : `${title} · ${siteName}`;
  const image = site ? `${site}/og.png` : `${import.meta.env.BASE_URL}og.png`;
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {site && <meta property="og:url" content={site + path} />}
      {site && <link rel="canonical" href={site + path} />}
    </>
  );
}
