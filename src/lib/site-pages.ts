export type PageKind = 'listing' | 'editorial';
export interface SitePage {
  path: string;
  title: string;
  lead: string;
  kind: PageKind;
}

/** Local demo routes only; replace or extend them as the site is designed. */
export const sitePages: SitePage[] = [
  { path: 'програма', title: 'Програма', lead: 'Примерен списък от събития.', kind: 'listing' },
  { path: 'спектакли', title: 'Спектакли', lead: 'Карти и детайлни шаблони за съдържание.', kind: 'listing' },
  { path: 'новини', title: 'Новини', lead: 'Примерен редакционен листинг.', kind: 'listing' },
  { path: 'екип', title: 'Екип', lead: 'Профили и информация за хората.', kind: 'listing' },
  { path: 'за-нас', title: 'За нас', lead: 'Статична примерна редакционна страница.', kind: 'editorial' },
  { path: 'контакти', title: 'Контакти', lead: 'Шаблон за контактна информация.', kind: 'editorial' },
];
