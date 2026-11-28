import { appPath } from '../lib/app-path';
import DOMPurify from 'dompurify';
import { normalizePerformance, sofiaToday, type Performance } from '../lib/program';
import { sitePages } from '../lib/site-pages';
import { createDateSlot } from './program';
import { currentTicketState, ticketState } from '../lib/tickets';

const origin = 'https://staging1.ijpweb.eu';
const resources = ['programa', 'spektakli', 'posts', 'ekip', 'sponsors'] as const;
type Resource = typeof resources[number];
type Row = Record<string, unknown>;

function isResource(value: string | undefined): value is Resource {
  return resources.includes(value as Resource);
}
function object(value: unknown): Row { return value && typeof value === 'object' && !Array.isArray(value) ? value as Row : {}; }
function rendered(value: unknown): string {
  const data = object(value);
  return typeof data.rendered === 'string' ? data.rendered : '';
}
function plain(html: string): string {
  const value = document.createElement('textarea');
  value.innerHTML = DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  return value.value.trim();
}
function node<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function safeUrl(value: unknown, allowExternal: boolean): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, origin);
    if (allowExternal && ['mailto:', 'tel:'].includes(url.protocol)) return url.href;
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!allowExternal && (url.protocol !== 'https:' || url.hostname !== 'staging1.ijpweb.eu')) return null;
    return url.href;
  } catch { return null; }
}
async function get(path: string, params: Record<string, string> = {}): Promise<{ data: unknown; totalPages: number | null }> {
  const url = new URL(`/wp-json/wp/v2/${path}`, origin);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  const response = await fetch(url, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(14000) });
  if (!response.ok) throw new Error('Data unavailable');
  const pages = response.headers.get('X-WP-TotalPages');
  return { data: await response.json(), totalPages: pages && /^\d+$/.test(pages) ? Number(pages) : null };
}
function thumbnail(row: Row): { src: string; alt: string } | null {
  const media = object(row._embedded)['wp:featuredmedia'];
  const item = Array.isArray(media) ? object(media[0]) : {};
  const src = safeUrl(item.source_url, false);
  return src ? { src, alt: typeof item.alt_text === 'string' ? item.alt_text : '' } : null;
}
function safeRich(html: string): DocumentFragment {
  const fragment = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'a', 'br', 'blockquote', 'figure', 'figcaption', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption', 'details', 'summary', 'hr'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'width', 'height', 'title', 'scope', 'colspan', 'rowspan'],
    ALLOW_DATA_ATTR: false,
  }) as DocumentFragment;
  fragment.querySelectorAll('h1').forEach(heading => {
    const replacement = document.createElement('h2'); replacement.append(...heading.childNodes); heading.replaceWith(replacement);
  });
  fragment.querySelectorAll('a').forEach(link => {
    const url = safeUrl(link.getAttribute('href'), true);
    if (url) {
      const parsed = new URL(url);
      let path = parsed.pathname;
      try { path = decodeURIComponent(path); } catch { /* Keep original encoded path. */ }
      const known = path === '/' ? '/' : sitePages.find(page => `/${page.path}/` === path);
      link.href = parsed.origin === origin && known && !parsed.search ? appPath(known === '/' ? `/${parsed.hash}` : `/${known.path}/${parsed.hash}`) : url;
      if (/^https?:/.test(url)) link.rel = 'noopener noreferrer';
    } else link.removeAttribute('href');
  });
  fragment.querySelectorAll('img').forEach(image => {
    const url = safeUrl(image.getAttribute('src'), false);
    if (url) { image.src = url; image.loading = 'lazy'; if (!image.hasAttribute('alt')) image.alt = ''; } else image.remove();
  });
  return fragment;
}
function errorMessage(target: HTMLElement, original: string): void {
  const box = node('div', 'kt-program-message');
  const text = node('p', '', 'Съдържанието не може да бъде заредено в момента. Моля, опитайте отново по-късно.');
  const link = node('a', 'kt-text-link', 'Към страницата в staging'); link.href = original;
  box.append(text, link); target.replaceChildren(box);
}
export function createContentCard(row: Row, resource: Resource): HTMLElement | null {
  if (!Number.isSafeInteger(row.id) || Number(row.id) <= 0) return null;
  const title = plain(rendered(row.title));
  if (!title) return null;
  const article = node('article', 'kt-content-card');
  if (resource === 'spektakli') article.classList.add('kt-content-card--production');
  const image = thumbnail(row);
  if (image) {
    const img = node('img', 'kt-card-image'); img.src = image.src; img.alt = image.alt; img.loading = 'lazy'; img.width = 600; img.height = 400;
    article.append(img);
  } else {
    const placeholder = node('div', 'kt-card-placeholder', '✳'); placeholder.setAttribute('aria-hidden', 'true'); article.append(placeholder);
  }
  const body = node('div', 'kt-card-body');
  if (resource === 'posts' && typeof row.date === 'string') {
    const localDate = /^\d{4}-\d{2}-\d{2}/.exec(row.date)?.[0];
    const date = localDate ? new Date(`${localDate}T12:00:00Z`) : null;
    if (date && !Number.isNaN(date.getTime())) { const time = node('time', 'kt-card-meta', new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)); time.dateTime = localDate ?? ''; body.append(time); }
  }
  const heading = node('h3', 'kt-card-title');
  const a = node('a', '', title);
  const detailPaths: Record<Resource, string> = { posts: 'новини/статия', spektakli: 'спектакли/детайли', ekip: 'екип/профил', sponsors: 'sponsors/партньор', programa: 'програма/представление' };
  a.href = appPath(`/${detailPaths[resource]}/?id=${row.id}`);
  heading.append(a); body.append(heading);
  const excerpt = plain(rendered(row.excerpt));
  if (excerpt) body.append(node('p', 'kt-card-excerpt', excerpt.length > 180 ? excerpt.slice(0, 177).trimEnd() + '…' : excerpt));
  article.append(body);
  return article;
}
export function initSiteFeeds(): void {
  document.querySelectorAll<HTMLElement>('[data-site-feed]').forEach(target => {
    const resource = target.dataset.resource;
    if (!isResource(resource)) return;
    const limit = Math.min(24, Math.max(1, Number(target.dataset.limit) || 12));
    const pagination = target.dataset.pagination === 'true';
    let page = 1;
    let search = '';
    let category: number[] = [];
    let season: number | null = null;
    let configured = false;
    let requestSequence = 0;
    const setup = async () => {
      if (configured) return;
      if (target.dataset.currentSeason === 'true' && resource === 'spektakli') {
        const seasons = await get('season', { per_page: '100', hide_empty: 'false' });
        if (!Array.isArray(seasons.data)) throw new Error('Season list unavailable');
        const active = seasons.data.map(object).find(item => item.name === 'Текущ сезон' && Number.isSafeInteger(item.id));
        if (!active) throw new Error('Current season unavailable');
        season = Number(active.id);
        const filters = document.querySelector<HTMLElement>('[data-production-filters]');
        if (filters) {
          const result = await get('production-type', { per_page: '100', hide_empty: 'false' });
          if (!Array.isArray(result.data)) throw new Error('Category list unavailable');
          const terms = result.data.map(object);
          const children = terms.find(item => item.name === 'Спектакли за деца');
          const childId = Number(children?.id);
          const childIds = terms.filter(item => Number(item.id) === childId || Number(item.parent) === childId).map(item => Number(item.id)).filter(Number.isSafeInteger);
          const adultIds = terms.filter(item => item.name === 'За възрастни' || item.name === 'Семейни спектакли').map(item => Number(item.id)).filter(Number.isSafeInteger);
          const groups: Array<[string, number[]]> = [['Всички', []], ['За деца', childIds], ['И за възрастни', adultIds]];
          const nav = node('div', 'kt-category-filters');
          nav.setAttribute('aria-label', 'Филтри за спектаклите');
          for (const [index, [label, ids]] of groups.entries()) {
            const button = node('button', '', label); button.type = 'button'; button.setAttribute('aria-pressed', String(index === 0));
            if (index > 0 && !ids.length) button.disabled = true;
            button.addEventListener('click', () => {
              category = ids; page = 1;
              nav.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
              void load();
            });
            nav.append(button);
          }
          filters.replaceChildren(nav);
        }
      }
      configured = true;
    };
    const load = async () => {
      const sequence = ++requestSequence;
      target.setAttribute('aria-busy', 'true');
      target.replaceChildren(node('p', 'kt-program-message', 'Зареждаме съдържанието…'));
      try {
        await setup();
        const params: Record<string, string> = { per_page: String(limit), page: String(page), _embed: 'wp:featuredmedia', _fields: 'id,title,excerpt,date,link,featured_media,_links,_embedded' };
        if (season) params.season = String(season);
        if (category.length) params['production-type'] = category.join(',');
        if (search) params.search = search;
        const result = await get(resource, params);
        if (sequence !== requestSequence) return;
        if (!Array.isArray(result.data)) throw new Error('Unexpected data');
        const grid = node('div', 'kt-content-grid');
        for (const row of result.data) { const item = createContentCard(object(row), resource); if (item) grid.append(item); }
        target.replaceChildren();
        if (!grid.children.length) target.append(node('p', 'kt-program-message', 'Няма налични записи.'));
        else target.append(grid);
        if (pagination && (page > 1 || (result.totalPages !== null && result.totalPages > 1))) {
          const nav = node('nav', 'kt-pagination'); nav.setAttribute('aria-label', 'Страници на списъка');
          const prev = node('button', '', 'Предишна'); prev.type = 'button'; prev.disabled = page === 1;
          const label = node('span', '', `Страница ${page}`);
          const next = node('button', '', 'Следваща'); next.type = 'button'; next.disabled = result.totalPages === null || page >= result.totalPages;
          prev.addEventListener('click', () => { page--; void load(); });
          next.addEventListener('click', () => { page++; void load(); });
          nav.append(prev, label, next); target.append(nav);
        } else if (pagination && result.data.length === limit && result.totalPages === null) {
          target.append(node('p', 'kt-data-note', 'Не успяхме да потвърдим дали има още страници.'));
        }
      } catch { if (sequence === requestSequence) errorMessage(target, resource === 'posts' ? `${origin}/новини/` : resource === 'spektakli' ? `${origin}/спектакли/` : `${origin}/`); }
      finally { if (sequence === requestSequence) target.setAttribute('aria-busy', 'false'); }
    };
    if (resource === 'posts' && pagination) {
      const form = document.querySelector<HTMLFormElement>('[data-site-search]');
      form?.addEventListener('submit', event => {
        event.preventDefault();
        const field = form.elements.namedItem('search');
        search = field instanceof HTMLInputElement ? field.value.trim() : '';
        page = 1; void load();
      });
    }
    void load();
  });
}
export function initSitePages(): void {
  document.querySelectorAll<HTMLElement>('[data-site-page]').forEach(async target => {
    const id = target.dataset.sitePage;
    if (!id || !/^\d+$/.test(id)) return;
    try {
      const result = await get(`pages/${id}`);
      const html = rendered(object(result.data).content);
      target.replaceChildren(safeRich(html));
      if (!target.textContent?.trim() && !target.querySelector('img')) target.append(node('p', 'kt-program-message', 'Няма налично съдържание.'));
      const note = node('p', 'kt-data-note');
      const link = node('a', '', 'Отворете оригиналната страница в staging'); link.href = `${origin}/?page_id=${id}`;
      note.append(link); target.append(note);
    } catch { errorMessage(target, `${origin}/?page_id=${id}`); }
  });
}
export function initSiteVideos(): void {
  document.querySelectorAll<HTMLElement>('[data-site-videos]').forEach(async target => {
    try {
      const seen = new Set<string>();
      const list = node('ul', 'kt-video-list');
      for (let page = 1; page <= 20; page++) {
        const result = await get('spektakli', { per_page: '100', page: String(page), _fields: 'id,title,acf' });
        if (!Array.isArray(result.data)) throw new Error('Unexpected videos data');
        for (const value of result.data) {
          const row = object(value), acf = object(row.acf), candidate = safeUrl(acf['spectacle-youtube'], true);
          const title = plain(rendered(row.title));
          if (!candidate || !title) continue;
          const url = new URL(candidate);
          if (url.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname) || seen.has(url.href)) continue;
          seen.add(url.href);
          const item = node('li', 'kt-video-item'), link = node('a', '', title);
          link.href = url.href; link.rel = 'noopener noreferrer'; item.append(link); list.append(item);
        }
        if (result.data.length < 100 || (result.totalPages !== null && page >= result.totalPages)) break;
        if (result.totalPages === null || page === 20) throw new Error('Videos pagination unconfirmed');
      }
      target.replaceChildren();
      if (!list.children.length) target.append(node('p', 'kt-program-message', 'Няма налични видеа.'));
      else { target.append(node('p', 'kt-video-intro', 'Отворете видеото в YouTube, за да го гледате.')); target.append(list); }
    } catch { errorMessage(target, `${origin}/видео/`); }
  });
}
/** Populate the same production hero in live pages and the guide. */
export function renderProductionHero(heroTitle: HTMLElement | null, title: string, acf: Row, image: { src: string; alt: string } | null): void {
  const hero = heroTitle?.closest<HTMLElement>('.kt-hero-inner');
  if (!hero || !heroTitle) return;
  const copy = node('div', 'kt-production-hero-copy');
  hero.querySelector('.kt-hero-copy')?.remove();
  copy.append(node('p', 'kt-production-eyebrow', 'На нашата сцена'), heroTitle);
  if (typeof acf.spectacle_avtor === 'string' && acf.spectacle_avtor.trim()) copy.append(node('p', 'kt-production-author', plain(acf.spectacle_avtor)));
  const meta = node('div', 'kt-production-meta');
  if (typeof acf.age === 'number' && Number.isFinite(acf.age) && acf.age >= 0) meta.append(node('span', '', `За деца ${acf.age}+`));
  if (typeof acf.duration === 'number' && Number.isFinite(acf.duration) && acf.duration > 0) meta.append(node('span', '', `${acf.duration} мин.`));
  if (meta.children.length) copy.append(meta);
  hero.classList.add('kt-production-hero'); hero.append(copy);
  if (image) { const img = node('img', 'kt-production-poster'); img.src = image.src; img.alt = image.alt || `Плакат на ${title}`; img.width = 320; img.height = 450; hero.append(img); }
}
export function initSiteDetails(): void {
  document.querySelectorAll<HTMLElement>('[data-site-detail]').forEach(async target => {
    const resource = target.dataset.siteDetail;
    const id = new URLSearchParams(location.search).get('id');
    if (!isResource(resource) || !id || !/^[1-9]\d{0,9}$/.test(id)) {
      target.replaceChildren(node('p', 'kt-program-message', 'Изберете запис от съответния списък.')); return;
    }
    try {
      const result = await get(`${resource}/${id}`, { _embed: 'wp:featuredmedia' });
      const row = object(result.data), title = plain(rendered(row.title));
      if (!title) throw new Error('Missing title');
      const heroTitle = document.querySelector<HTMLElement>('#program-title');
      if (heroTitle) heroTitle.textContent = title;
      document.title = `${title} | Куклен театър – Русе`;
      const content = node('article', 'kt-editorial');
      const image = thumbnail(row);
      let datesPanel: HTMLElement | null = null;
      if (image && resource !== 'spektakli') { const img = node('img', 'kt-detail-image'); img.src = image.src; img.alt = image.alt; img.width = 900; img.height = 600; content.append(img); }
      if (resource === 'programa') {
        const event = normalizePerformance(row);
        if (event) {
          const date = new Date(`${event.date}T12:00:00Z`);
          const label = new Intl.DateTimeFormat('bg-BG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
          content.append(node('p', 'kt-event-detail-date', `${label}${event.time ? ` · ${event.time} ч.` : ''}`));
        }
        const note = object(row.acf).event_subheading;
        if (typeof note === 'string' && note) content.append(safeRich(note));
        content.append(node('p', 'kt-data-note', 'Информацията за билетите трябва да бъде потвърдена от театъра.'));
        const source = safeUrl(row.link, false);
        if (source) { const link = node('a', 'kt-text-link', 'Оригинална страница на представлението'); link.href = source; content.append(link); }
      } else {
        if (resource === 'posts' && typeof row.date === 'string') {
          const localDate = /^\d{4}-\d{2}-\d{2}/.exec(row.date)?.[0];
          const date = localDate ? new Date(`${localDate}T12:00:00Z`) : null;
          if (date && !Number.isNaN(date.getTime())) {
            const label = new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
            const time = node('time', 'kt-detail-date', label); time.dateTime = localDate ?? ''; content.append(time);
          }
        }
        if (resource === 'spektakli') {
          renderProductionHero(heroTitle, title, object(row.acf), image);
          content.append(node('p', 'kt-production-kicker', 'Отвъд плаката'), node('h2', '', 'За спектакъла'));
        }
        content.append(safeRich(rendered(row.content)));
        if (resource === 'spektakli') {
          const acf = object(row.acf);
          for (const [key, label] of [['spectacle-team', 'Творчески екип'], ['special_info', 'Допълнителна информация']] as const) {
            const value = acf[key];
            if (typeof value !== 'string' || !plain(value)) continue;
            const section = node('section', 'kt-production-section');
            section.append(node('h2', '', label), safeRich(value)); content.append(section);
          }
          const gallery = object(acf.photo_gallery).gallery;
          const photos = Array.isArray(gallery) ? gallery.flat(2).map(object) : [];
          const grid = node('div', 'kt-production-gallery');
          for (const [index, photo] of photos.entries()) {
            const full = safeUrl(photo.full_image_url, false), thumb = safeUrl(photo.thumbnail_image_url, false);
            if (!full) continue;
            const link = node('a'); link.href = full; link.setAttribute('aria-label', `Снимка ${index + 1} от спектакъла`);
            const img = node('img'); img.src = thumb || full; img.alt = ''; img.loading = 'lazy'; img.width = 300; img.height = 200;
            link.append(img); grid.append(link);
          }
          if (grid.children.length) { const section = node('section', 'kt-production-section'); section.id = 'photos'; section.append(node('h2', '', 'Снимки от спектакъла'), grid); content.append(section); }
          const video = safeUrl(acf['spectacle-youtube'], true);
          if (video) {
            const url = new URL(video);
            if (url.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname)) {
              const link = node('a', 'kt-text-link', 'Гледайте трейлър'); link.href = url.href; link.rel = 'noopener noreferrer';
              const section = node('section', 'kt-production-section'); section.id = 'videos'; section.append(node('h2', '', 'Видео'), link); content.append(section);
            }
          }
          const related = Array.isArray(acf.related_programa) ? acf.related_programa.filter((value): value is number => Number.isSafeInteger(value) && value > 0).slice(0, 100) : [];
          if (related.length) {
            const section = node('section', 'kt-production-dates'); section.id = 'dates';
            section.append(node('h2', '', 'Предстоящи представления'));
            try {
              const response = await get('programa', { include: related.join(','), per_page: '100', _fields: 'id,title,acf' });
              if (!Array.isArray(response.data)) throw new Error('Related programme unavailable');
              const performances = response.data.map(value => {
                const event = normalizePerformance(value), acf = object(object(value).acf);
                return event ? { event, acf, note: typeof acf.event_subheading === 'string' ? plain(acf.event_subheading.replace(/<br\s*\/?\s*>/gi, ' ')) : '' } : null;
              }).filter((value): value is { event: Performance; acf: Row; note: string } => value !== null)
                .filter(({ event }) => event.date >= sofiaToday())
                .sort((a, b) => a.event.date.localeCompare(b.event.date) || (a.event.time ?? '99:99').localeCompare(b.event.time ?? '99:99'));
              if (performances.length) {
                const list = node('ul', 'kt-date-slot-list');
                for (const { event, note, acf } of performances) { const match = typeof acf.event_extra_time === 'string' ? /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(acf.event_extra_time) : null; const extra = match && Number(match[1]) < 24 && Number(match[2]) < 60 ? match[1] + ':' + match[2] : undefined; list.append(createDateSlot(event, appPath(`/програма/представление/?id=${event.id}`), note, currentTicketState(ticketState(acf), event.date, event.time, extra), extra)); }
                section.append(list);
              } else section.append(node('p', '', 'Няма обявени предстоящи представления.'));
            } catch { section.append(node('p', '', 'Датите временно не могат да бъдат заредени.')); }
            datesPanel = section;
          }
        }
      }
      if (!content.textContent?.trim()) content.append(node('p', 'kt-program-message', 'Няма наличен текст.'));
      const backLinks: Record<Resource, [string, `/${string}`]> = { posts: ['Към всички новини', '/новини/'], spektakli: ['Към всички спектакли', '/спектакли/'], programa: ['Към програмата', '/програма/'], ekip: ['Към екипа', '/екип/'], sponsors: ['Към партньорите', '/sponsors/'] };
      const back = node('a', 'kt-text-link', backLinks[resource][0]); back.href = appPath(backLinks[resource][1]);
      if (resource === 'spektakli') {
        const layout = node('div', 'kt-production-layout'), controls = node('nav', 'kt-detail-actions');
        controls.setAttribute('aria-label', 'Действия за спектакъла');
        back.className = 'kt-event-more'; controls.append(back);
        for (const [selector, label, primary] of [['dates', 'Към датите', true], ['videos', 'Видео', false], ['photos', 'Галерия', false]] as const) {
          if ((selector === 'dates' && datesPanel) || content.querySelector(`#${selector}`)) { const link = node('a', primary ? 'kt-ticket-action' : 'kt-event-more', label); link.href = `#${selector}`; controls.append(link); }
        }
        const source = safeUrl(row.link, false); if (source) { const link = node('a', 'kt-event-more', 'Към сайта'); link.href = source; controls.append(link); }
        layout.append(content); if (datesPanel) layout.append(datesPanel); target.replaceChildren(controls, layout);
      }
      else target.replaceChildren(back, content);
    } catch { errorMessage(target, `${origin}/`); }
  });
}
