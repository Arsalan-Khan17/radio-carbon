export type Block =
  | { type: 'heading'; depth: number; id: string; html: string; text: string }
  | { type: 'html'; html: string }
  | { type: 'code'; lang: string; code: string; title?: string }
  | { type: 'example'; id: string; code: string; js?: string; title?: string; auto?: boolean; throws?: boolean };

export type ExampleBlock = Extract<Block, { type: 'example' }>;

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  group: string;
  blocks: Block[];
}

export interface SearchEntry {
  url: string;
  page: string;
  title: string;
  text: string;
}

export interface ApiMember {
  name: string;
  id: string;
  signatures: string[];
  doc?: string;
  guide?: { url: string; title: string };
}

export interface ApiFamily {
  title: string;
  id: string;
  doc: string;
  signature: string;
  names: string[];
}

export interface ApiSection {
  title: string;
  id: string;
  doc?: string;
  members: ApiMember[];
  families?: ApiFamily[];
}

export interface ApiPage {
  slug: string;
  title: string;
  description: string;
  sections: ApiSection[];
}
