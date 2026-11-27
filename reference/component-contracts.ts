/** Proposed normalized contracts, not raw WordPress REST schema. Validate at boundary. */
export type Tone = 'lemon' | 'ice' | 'pink' | 'purple' | 'peach' | 'neutral';
export type NoticeStatus = 'info' | 'warning' | 'error' | 'success';
export type ThemePreference = 'system' | 'light' | 'dark';
export type ButtonVariant = 'primary' | 'secondary' | 'solid' | 'soft' | 'inverse-outline' | 'text';
export type ISOWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Media = { url: string; alt: string; width?: number; height?: number; srcset?: string; caption?: string };
export type Entity = { id: number; slug: string; title: string; canonicalUrl: string };
export type Term = { id: number; slug: string; name: string; parentId?: number };
export type TicketState =
  | { kind: 'available'; url: string }
  | { kind: 'sold-out' | 'box-office' | 'past' | 'cancelled' | 'unknown'; message?: string };
export type ProductionSummary = Entity & {
  poster?: Media; cover?: Media; age?: number; durationMinutes?: number;
  author?: string; categoryIds: number[]; seasonIds: number[];
};
export type Video = { provider: 'youtube' | 'vimeo'; id: string; title: string; thumbnail?: Media; externalUrl: string };
/** Produced exclusively by the approved sanitization boundary. */
export type SafeHtml = string & { readonly __brand: 'SafeHtml' };
export type Production = ProductionSummary & {
  descriptionHtml: SafeHtml; teamHtml?: SafeHtml; specialHtml?: SafeHtml;
  premiereLabel?: string; gallery: Media[]; videos: Video[]; performanceIds: number[];
};
export type Performance = Entity & {
  productionId: number | null; localDate: string; startsAt: string;
  timezone: 'Europe/Sofia'; weekday: ISOWeekday; extraTime?: string;
  note?: string; image?: Media; categoryIds: number[]; guest?: boolean;
  ticket: TicketState;
};
export type PerformanceView = { performance: Performance; production?: ProductionSummary };
export type ArticleSummary = Entity & { publishedAt: string; cover?: Media; excerpt?: string; categoryIds: number[] };
export type Article = ArticleSummary & { contentHtml: SafeHtml; byline?: string };
export type NavItem = { label: string; href: string; icon?: string; count?: number };
export type ProgramFilters = { month: string; period?: 'all' | 'week' | 'weekend'; q?: string; category?: string };
export type QueryResult<T> =
  | { kind: 'ok'; data: T; fetchedAt: string }
  | { kind: 'stale'; data: T; fetchedAt: string; message: string }
  | { kind: 'error'; reason: 'timeout' | 'network' | 'invalid' | 'not-found' | 'upstream'; message: string };
