export type ThemePreference = 'light' | 'dark' | 'auto';

export type RouteId =
  | 'vertimai'
  | 'budizmas'
  | 'tipitaka'
  | 'mokymas'
  | 'praktika'
  | 'zodinelis'
  | 'nuorodos'
  | 'prisidekite'
  | 'pradzia'
  | 'paieska';

export interface SuttaItem {
  code: string;
  title: string;
  url: string;
  date: string | null;
  source: string;
  topics: string[];
  collection?: string;
}

export interface CollectionGroup {
  code: string;
  title: string;
  paliTitle: string;
  items: SuttaItem[];
  subgroups: CollectionGroup[];
}

export interface TopicGroup {
  id: string;
  title: string;
  items: SuttaItem[];
}

export interface SuttaLibraryData {
  totalCount: number;
  latest: SuttaItem[];
  collections: CollectionGroup[];
  topics: TopicGroup[];
  allSuttas: SuttaItem[];
}

export interface ArticleItem {
  id: string;
  title: string;
  image: string | null;
  contentHtml: string;
}

export interface ArticleSection {
  slug: RouteId;
  title: string;
  subtitle: string;
  heroImage: string;
  articles: ArticleItem[];
}

export interface GlossaryEntry {
  term: string;
  definitionHtml: string;
  plainText: string;
}

export interface ArticlesData {
  sections: ArticleSection[];
  zodinelis: {
    title: string;
    image: string | null;
    contentHtml: string;
    entries: GlossaryEntry[];
  };
  prisidekite: ArticleItem;
}
