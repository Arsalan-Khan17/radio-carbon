import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TableOfContents, type TocItem } from './TableOfContents';

export function DocumentationLayout({ toc, children }: { toc: TocItem[]; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[90rem] px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[14rem_minmax(0,1fr)_13rem] xl:gap-16">
      <div className="sticky top-15 hidden h-[calc(100dvh-3.75rem)] overflow-y-auto py-10 pl-1 pr-2 lg:block"><Sidebar /></div>
      <main id="content" className="mx-auto w-full min-w-0 max-w-[46rem] py-10 lg:py-12">{children}</main>
      <div className="sticky top-15 hidden h-[calc(100dvh-3.75rem)] overflow-y-auto py-12 xl:block"><TableOfContents items={toc} /></div>
    </div>
  );
}
