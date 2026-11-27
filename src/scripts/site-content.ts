import DOMPurify from 'dompurify';
import { normalizePerformance } from '../lib/program';
import { sitePages } from '../lib/site-pages';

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
      const known = path === '/' || sitePages.some(page => `/${page.path}/` === path);
      link.href = parsed.origin === origin && known && !parsed.search ? path + parsed.hash : url;
      if (/^https?:/.test(url)) link.rel = 'noopener noreferrer';
    } else link.removeAttribute('href');
  });
  fragment.querySelectorAll('img').forEach(image => {
    const url = safeUrl(image.getAttribute('src'), false);
    if (url) { image.src = url; image.loading = 'lazy'; if (!image.hasAttribute('alt')) image.alt = ''; } else image.remove();
  });
  return fragment;
}
function videoLinks(html: string): DocumentFragment {
  const source = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true, ALLOWED_TAGS: ['div'], ALLOWED_ATTR: ['data-settings'], ALLOW_DATA_ATTR: true }) as DocumentFragment;
  const result = document.createDocumentFragment(), list = node('ul', 'kt-video-list');
  const seen = new Set<string>();
  source.querySelectorAll('[data-settings]').forEach(element => {
    try {
      const settings = object(JSON.parse(element.getAttribute('data-settings') ?? '{}'));
      if (!Array.isArray(settings.tabs)) return;
      for (const tab of settings.tabs) {
        const item = object(tab), candidate = safeUrl(item.youtube_url, true);
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        if (!candidate || !title) continue;
        const url = new URL(candidate);
        if (url.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname) || seen.has(url.href)) continue;
        seen.add(url.href);
        const li = node('li', 'kt-video-item'), link = node('a', '', title);
        link.href = url.href; link.rel = 'noopener noreferrer'; li.append(link); list.append(li);
      }
    } catch { /* Ignore unsupported Elementor configurations. */ }
  });
  if (list.children.length) {
    result.append(node('h2', '', 'Трейлъри и тийзъри'));
    result.append(node('p', '', 'Отворете видеото в YouTube, за да го гледате.'));
    result.append(list);
  }
  return result;
}
function errorMessage(target: HTMLElement, original: string): void {
  const box = node('div', 'kt-program-message');
  const text = node('p', '', 'Съдържанието не може да бъде заредено в момента. Моля, опитайте отново по-късно.');
  const link = node('a', 'kt-text-link', 'Към страницата в staging'); link.href = original;
  box.append(text, link); target.replaceChildren(box);
}
function card(row: Row, resource: Resource): HTMLElement | null {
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
  a.href = `/${detailPaths[resource]}/?id=${row.id}`;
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
    const load = async () => {
      target.setAttribute('aria-busy', 'true');
      target.replaceChildren(node('p', 'kt-program-message', 'Зареждаме съдържанието…'));
      try {
        const result = await get(resource, { per_page: String(limit), page: String(page), _embed: 'wp:featuredmedia', _fields: 'id,title,excerpt,date,link,featured_media,_links,_embedded' });
        if (!Array.isArray(result.data)) throw new Error('Unexpected data');
        const grid = node('div', 'kt-content-grid');
        for (const row of result.data) { const item = card(object(row), resource); if (item) grid.append(item); }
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
      } catch { errorMessage(target, resource === 'posts' ? `${origin}/новини/` : resource === 'spektakli' ? `${origin}/спектакли/` : `${origin}/`); }
      finally { target.setAttribute('aria-busy', 'false'); }
    };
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
      if (target.dataset.videoList === 'true') {
        const videos = videoLinks(html);
        target.replaceChildren(videos);
      } else target.replaceChildren(safeRich(html));
      if (!target.textContent?.trim() && !target.querySelector('img')) target.append(node('p', 'kt-program-message', 'Няма налично съдържание.'));
      const note = node('p', 'kt-data-note');
      const link = node('a', '', 'Отворете оригиналната страница в staging'); link.href = `${origin}/?page_id=${id}`;
      note.append(link); target.append(note);
    } catch { errorMessage(target, `${origin}/?page_id=${id}`); }
  });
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
      if (heroTitle) { const dot = node('span', 'kt-title-dot', '.'); heroTitle.replaceChildren(document.createTextNode(title), dot); }
      document.title = `${title} | Куклен театър – Русе`;
      const content = node('article', 'kt-editorial');
      const image = thumbnail(row);
      if (image) { const img = node('img', 'kt-detail-image'); img.src = image.src; img.alt = image.alt; img.width = 900; img.height = 600; content.append(img); }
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
      } else content.append(safeRich(rendered(row.content)));
      if (!content.textContent?.trim()) content.append(node('p', 'kt-program-message', 'Няма наличен текст.'));
      const backLinks: Record<Resource, [string, string]> = { posts: ['Към всички новини', '/новини/'], spektakli: ['Към всички спектакли', '/спектакли/'], programa: ['Към програмата', '/програма/'], ekip: ['Към екипа', '/екип/'], sponsors: ['Към партньорите', '/sponsors/'] };
      const back = node('a', 'kt-text-link', backLinks[resource][0]); back.href = backLinks[resource][1];
      target.replaceChildren(back, content);
    } catch { errorMessage(target, `${origin}/`); }
  });
}
