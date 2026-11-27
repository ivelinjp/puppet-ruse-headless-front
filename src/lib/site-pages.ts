export type PageKind = 'program' | 'collection' | 'editorial' | 'detail' | 'videos';
export interface SitePage {
  path: string;
  title: string;
  lead: string;
  kind: PageKind;
  resource?: 'programa' | 'spektakli' | 'posts' | 'ekip' | 'sponsors';
  pageId?: number;
}

// IDs and menu paths were read from staging on 27 November 2026.
export const sitePages: SitePage[] = [
  { path: 'програма', title: 'Програма', lead: 'Изберете спектакъл и удобен ден за театър.', kind: 'program' },
  { path: 'новини', title: 'Новини', lead: 'Последни публикации от театъра', kind: 'collection', resource: 'posts' },
  { path: 'спектакли', title: 'Спектакли в репертоара', lead: 'Всички заглавия на театъра, които може да гледате през настоящия театрален сезон, с подробна информация за постановките ни за деца и възрастни.', kind: 'collection', resource: 'spektakli' },
  { path: 'архив-представления', title: 'Архив представления', lead: 'Нашите спектакли през годините.', kind: 'editorial', pageId: 209 },
  { path: 'видео', title: 'Видео', lead: 'Трейлъри и тийзъри от спектаклите.', kind: 'videos' },
  { path: 'екип', title: 'Екип', lead: 'Хората, които създават магията на театъра.', kind: 'collection', resource: 'ekip' },
  { path: 'за-нас/история', title: 'История', lead: 'Началото и пътят на Куклен театър – Русе.', kind: 'editorial', pageId: 200 },
  { path: 'за-нас/награди-и-участия', title: 'Награди и участия', lead: 'Отличията на театъра и неговите творци.', kind: 'editorial', pageId: 7752 },
  { path: 'sponsors', title: '„Ангелите“ на театъра', lead: 'Приятелите, които подкрепят театъра.', kind: 'collection', resource: 'sponsors' },
  { path: 'за-нас/база', title: 'База', lead: 'Нашето пространство и техническа информация.', kind: 'editorial', pageId: 7741 },
  { path: 'за-нас/достъп-до-обществена-информация', title: 'Достъп до обществена информация', lead: 'Правила, заявления и приложения.', kind: 'editorial', pageId: 11252 },
  { path: 'за-нас/политика-за-поверителност', title: 'Политика за поверителност', lead: 'Информация за защитата на личните данни.', kind: 'editorial', pageId: 12915 },
  { path: 'за-нас/профил-на-купувача', title: 'Профил на купувача', lead: 'Информация за обществени поръчки.', kind: 'editorial', pageId: 198 },
  { path: 'за-вас', title: 'За Вас', lead: 'Полезна информация преди посещението ви.', kind: 'editorial', pageId: 194 },
  { path: 'контакти', title: 'Контакти и билетна каса', lead: 'Свържете се с нас или заповядайте на място.', kind: 'editorial', pageId: 196 },
  { path: 'билети', title: 'Билети за театър', lead: 'Информация за билетите и посещенията.', kind: 'editorial', pageId: 9270 },
  { path: 'спектакли/детайли', title: 'Спектакъл', lead: 'Историята зад представлението.', kind: 'detail', resource: 'spektakli' },
  { path: 'новини/статия', title: 'Новина', lead: 'От нашия театър.', kind: 'detail', resource: 'posts' },
  { path: 'програма/представление', title: 'Представление', lead: 'Част от нашата програма.', kind: 'detail', resource: 'programa' },
  { path: 'екип/профил', title: 'Екип', lead: 'Хората зад сцената.', kind: 'detail', resource: 'ekip' },
  { path: 'sponsors/партньор', title: 'Партньор', lead: 'Приятели на нашия театър.', kind: 'detail', resource: 'sponsors' },
];
