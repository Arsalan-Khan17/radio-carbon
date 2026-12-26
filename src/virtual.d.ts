declare module 'virtual:nav' {
  const pages: Pick<import('./lib/content-types').DocPage, 'slug' | 'title' | 'group'>[];
  export default pages;
}
declare module 'virtual:docs' {
  const pages: import('./lib/content-types').DocPage[];
  export default pages;
}
declare module 'virtual:home' {
  const page: import('./lib/content-types').DocPage;
  export default page;
}
declare module 'virtual:search' {
  const entries: import('./lib/content-types').SearchEntry[];
  export default entries;
}
declare module 'virtual:runtime' {
  export const runnerUrl: string;
  export const modulesUrl: string;
  export const packageVersion: string;
}
