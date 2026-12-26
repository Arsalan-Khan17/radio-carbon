import { memo } from 'react';
import { highlight } from '../lib/highlight';

export const Highlighted = memo(function Highlighted({ code, lang }: { code: string; lang: string }) {
  return highlight(code, lang).map((t, i) => (t.cls ? <span key={i} className={t.cls}>{t.text}</span> : t.text));
});
