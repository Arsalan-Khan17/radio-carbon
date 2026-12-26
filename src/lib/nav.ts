import docs from 'virtual:nav';
import { apiIndex } from '../generated/api-index';

export interface NavGroup {
  title: string;
  items: { to: string; label: string }[];
}

export const docGroups: NavGroup[] = [];
for (const page of docs) {
  let group = docGroups.find((g) => g.title === page.group);
  if (!group) docGroups.push((group = { title: page.group, items: [] }));
  group.items.push({ to: `/docs/${page.slug}`, label: page.title });
}

export const navGroups: NavGroup[] = [
  ...docGroups,
  { title: 'API Reference', items: [{ to: '/api', label: 'Overview' }, ...apiIndex.map((p) => ({ to: `/api/${p.slug}`, label: p.title }))] },
];
