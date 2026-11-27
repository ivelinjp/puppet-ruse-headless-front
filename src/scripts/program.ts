import { normalizePerformance, sofiaToday, type Performance } from '../lib/program';

const origin = 'https://staging1.ijpweb.eu';
interface SitePerformance extends Performance { posterId: number | null; note: string; poster?: string }

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function plainTitle(html: string): string {
  const area = document.createElement('textarea');
  area.innerHTML = html.replace(/<[^>]*>/g, '');
  return area.value.trim();
}
async function loadProgram(imageLimit?: number): Promise<{ performances: SitePerformance[]; skipped: number }> {
  const performances: SitePerformance[] = [];
  let skipped = 0;
  for (let page = 1; page <= 20; page++) {
    const url = new URL('/wp-json/wp/v2/programa', origin);
    url.search = new URLSearchParams({ per_page: '100', page: String(page), _fields: 'id,title,featured_media,acf' }).toString();
    const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(14000) });
    if (!response.ok) throw new Error('Program request failed');
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error('Unexpected response');
    for (const row of data) {
      const event = normalizePerformance(row);
      if (!event) { skipped++; continue; }
      const raw = row as Record<string, unknown>, acf = raw.acf as Record<string, unknown>;
      performances.push({ ...event, posterId: typeof raw.featured_media === 'number' && raw.featured_media > 0 ? raw.featured_media : null, note: typeof acf.event_subheading === 'string' ? plainTitle(acf.event_subheading.replace(/<br\s*\/?\s*>/gi, ' ')) : '' });
    }
    const pages = Number(response.headers.get('X-WP-TotalPages'));
    if (data.length < 100 || (Number.isInteger(pages) && pages > 0 && page >= pages)) break;
    if (!response.headers.has('X-WP-TotalPages') || page === 20) throw new Error('Pagination could not be verified');
  }
  const imageEvents = imageLimit ? performances.filter(event => event.date >= sofiaToday()).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99')).slice(0, imageLimit) : performances;
  const ids = [...new Set(imageEvents.map(event => event.posterId).filter((id): id is number => id !== null))];
  const media = new Map<number, string>();
  try {
    for (let start = 0; start < ids.length; start += 100) {
      const url = new URL('/wp-json/wp/v2/media', origin);
      url.search = new URLSearchParams({ include: ids.slice(start, start + 100).join(','), per_page: '100', _fields: 'id,source_url' }).toString();
      const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(14000) });
      if (!response.ok) break;
      const rows: unknown = await response.json();
      if (!Array.isArray(rows)) break;
      for (const row of rows) {
        if (typeof row?.id !== 'number' || typeof row.source_url !== 'string') continue;
        const image = new URL(row.source_url);
        if (image.protocol === 'https:' && image.hostname === 'staging1.ijpweb.eu') media.set(row.id, image.href);
      }
    }
  } catch { /* Event text remains available without images. */ }
  for (const event of performances) {
    if (event.posterId) event.poster = media.get(event.posterId);
  }
  return { performances, skipped };
}
export function createEventCard(event: Performance | SitePerformance, href?: string): HTMLLIElement {
  const item = element('li', 'kt-event-card'), data = event as Partial<SitePerformance>;
  if (data.poster) { const image = element('img', 'kt-event-poster'); image.src = data.poster; image.alt = ''; image.width = 180; image.height = 240; image.loading = 'lazy'; item.append(image); }
  const date = new Date(`${event.date}T12:00:00Z`);
  const dateText = new Intl.DateTimeFormat('bg-BG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
  const dateEl = element('time', 'kt-event-date', dateText);
  dateEl.dateTime = event.date;
  const details = element('div', 'kt-event-details'), heading = element('h3', 'kt-event-title');
  const dateTime = element('div', 'kt-event-datetime');
  dateTime.append(dateEl);
  if (event.time) dateTime.append(element('span', 'kt-event-time', `от ${event.time} ч.`));
  details.append(dateTime);
  if (href) { const link = element('a', '', plainTitle(event.title)); link.href = href; heading.append(link); }
  else heading.textContent = plainTitle(event.title);
  details.append(heading);
  if (data.note) details.append(element('p', 'kt-event-note', data.note));
  if (href) { const more = element('a', 'kt-event-more', 'Виж повече'); more.href = href; details.append(more); }
  item.append(details);
  return item;
}
/** Compact date row shared by production details and the component catalogue. */
export function createDateSlot(event: Performance, href?: string, note?: string): HTMLLIElement {
  const item = element('li', 'kt-date-slot');
  const info = element('div', 'kt-date-slot-info');
  const date = new Date(`${event.date}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', weekday: 'long', year: 'numeric', timeZone: 'UTC' }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(value => value.type === type)?.value ?? '';
  const dateEl = element('time', 'kt-date-slot-date'); dateEl.dateTime = event.date;
  dateEl.setAttribute('aria-label', new Intl.DateTimeFormat('bg-BG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date));
  const label = element('span', 'kt-date-slot-label');
  label.append(element('strong', '', part('month')), element('span', '', part('weekday')));
  dateEl.append(element('span', 'kt-date-slot-day', part('day')), label); info.append(dateEl);
  if (event.time) { const time = element('p', 'kt-date-slot-time', 'от '), value = element('time', '', event.time); value.dateTime = event.time; time.append(value, document.createTextNode(' ч.')); info.append(time); }
  item.append(info);
  if (href) { const link = element('a', 'kt-date-slot-link', 'Виж повече'); link.href = href; item.append(link); }
  if (note) item.append(element('p', 'kt-date-slot-note', note));
  return item;
}
export async function initProgram(): Promise<void> {
  const root = document.querySelector<HTMLElement>('[data-program]');
  if (!root) return;
  try {
    const limit = Number(root.dataset.limit);
    const { performances, skipped } = await loadProgram(Number.isInteger(limit) && limit > 0 ? limit : undefined);
    const today = sofiaToday();
    const upcoming = performances.filter(event => event.date >= today).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99') || a.id - b.id);
    const form = document.querySelector<HTMLFormElement>('[data-program-filters]');
    const render = () => {
    const monthInput = form?.elements.namedItem('month'), queryInput = form?.elements.namedItem('query');
    const monthFilter = monthInput instanceof HTMLInputElement ? monthInput.value : '';
    const search = queryInput instanceof HTMLInputElement ? queryInput.value.trim().toLocaleLowerCase('bg-BG') : '';
    const filtered = upcoming.filter(event => (!monthFilter || event.date.startsWith(monthFilter)) && (!search || plainTitle(event.title).toLocaleLowerCase('bg-BG').includes(search)));
    root.replaceChildren();
    if (skipped) root.append(element('p', 'kt-program-warning', 'Някои записи не могат да бъдат показани заради непълни или неразпознати данни.'));
    if (!filtered.length) root.append(element('p', 'kt-program-message', monthFilter || search ? 'Няма представления, които отговарят на избраните условия.' : skipped ? 'Няма други представления с разпозната дата.' : 'Няма предстоящи представления в получената програма.'));
    else {
      const visible = Number.isInteger(limit) && limit > 0 ? filtered.slice(0, limit) : filtered;
      let month = '', list: HTMLUListElement | null = null;
      for (const event of visible) {
        const nextMonth = event.date.slice(0, 7);
        if (!list || (root.dataset.groupMonths === 'true' && nextMonth !== month)) {
          month = nextMonth;
          if (root.dataset.groupMonths === 'true') {
            const label = new Intl.DateTimeFormat('bg-BG', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T12:00:00Z`));
            root.append(element('h3', 'kt-program-month', label));
          }
          list = element('ul', 'kt-event-list'); root.append(list);
        }
        list.append(createEventCard(event, `/програма/представление/?id=${event.id}`));
      }
    }
    };
    form?.addEventListener('submit', event => { event.preventDefault(); render(); });
    form?.addEventListener('reset', () => requestAnimationFrame(render));
    render();
  } catch {
    if (root) root.replaceChildren(element('p', 'kt-program-message', 'Програмата не може да бъде заредена в момента. Моля, опитайте отново по-късно.'));
  } finally { root?.setAttribute('aria-busy', 'false'); }
}
