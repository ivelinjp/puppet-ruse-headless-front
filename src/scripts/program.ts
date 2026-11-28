import { appPath } from '../lib/app-path';
import { normalizePerformance, sofiaToday, type Performance } from '../lib/program';
import { currentTicketState, ticketState, type TicketState } from '../lib/tickets';

const origin = 'https://staging1.ijpweb.eu';
interface SitePerformance extends Performance { posterId: number | null; note: string; poster?: string; ticket?: TicketState; extraTime?: string }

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
      performances.push({ ...event, extraTime: typeof acf.event_extra_time === 'string' && /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(acf.event_extra_time) ? acf.event_extra_time.slice(0, 5) : undefined, ticket: currentTicketState(ticketState(acf), event.date, event.time, typeof acf.event_extra_time === 'string' && /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(acf.event_extra_time) ? acf.event_extra_time.slice(0, 5) : undefined), posterId: typeof raw.featured_media === 'number' && raw.featured_media > 0 ? raw.featured_media : null, note: typeof acf.event_subheading === 'string' ? plainTitle(acf.event_subheading.replace(/<br\s*\/?\s*>/gi, ' ')) : '' });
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
export function createTicketAction(state: TicketState, showUnknown = false): HTMLElement | null {
  if (state.kind === 'online') { const link = element('a', 'kt-ticket-action', 'Купи билет'); link.href = state.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; return link; }
  const label = state.kind === 'past' ? 'Минало представление' : state.kind === 'sold' ? 'Разпродадено' : state.kind === 'office' ? 'Билети на касата' : showUnknown ? 'Проверете на каса' : '';
  return label ? element('span', 'kt-ticket-state', label) : null;
}
export function createEventCard(event: Performance | SitePerformance, href?: string): HTMLLIElement {
  const item = element('li', 'kt-event-card'), data = event as Partial<SitePerformance>;
  if (data.poster) { const image = element('img', 'kt-event-poster'); image.src = data.poster; image.alt = ''; image.width = 180; image.height = 240; image.loading = 'lazy'; item.append(image); }
  else { const placeholder = element('div', 'kt-event-poster kt-event-poster-placeholder', '✳'); placeholder.setAttribute('aria-hidden', 'true'); item.append(placeholder); }
  const date = new Date(`${event.date}T12:00:00Z`);
  const dateText = new Intl.DateTimeFormat('bg-BG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
  const dateEl = element('time', 'kt-event-date', dateText);
  dateEl.dateTime = event.date;
  const details = element('div', 'kt-event-details'), heading = element('h3', 'kt-event-title');
  const dateTime = element('div', 'kt-event-datetime');
  dateTime.append(dateEl);
  if (event.time) dateTime.append(element('span', 'kt-event-time', `от ${event.time} ч.${data.extraTime ? ` · ${data.extraTime} ч.` : ''}`));
  details.append(dateTime);
  if (href) { const link = element('a', '', plainTitle(event.title)); link.href = href; heading.append(link); }
  else heading.textContent = plainTitle(event.title);
  details.append(heading);
  if (data.note) details.append(element('p', 'kt-event-note', data.note));
  const actions = element('div', 'kt-event-actions');
  if (href) { const more = element('a', 'kt-event-more', 'Виж повече'); more.href = href; more.setAttribute('aria-label', `Виж повече за ${plainTitle(event.title)}, ${dateText}${event.time ? `, ${event.time} ч.` : ''}`); actions.append(more); }
  if (data.ticket) { const ticket = createTicketAction(data.ticket); if (ticket) actions.append(ticket); }
  if (actions.children.length) details.append(actions);
  item.append(details);
  return item;
}
/** Semantic day heading shared by programme and the design guide. */
export function createDayHeading(isoDate: string, count: number): HTMLElement {
  const date = new Date(`${isoDate}T12:00:00Z`), section = element('div', 'kt-day-heading');
  const weekday = date.getUTCDay() || 7; section.dataset.weekday = String(weekday);
  const badge = element('time', 'kt-day-badge'); badge.dateTime = isoDate;
  const day = new Intl.DateTimeFormat('bg-BG', {day: 'numeric', timeZone: 'UTC'}).format(date);
  const month = new Intl.DateTimeFormat('bg-BG', {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(date);
  badge.append(element('strong', '', day), element('span', '', month));
  const info = element('div', 'kt-day-info');
  info.append(element('h4', '', new Intl.DateTimeFormat('bg-BG', {weekday: 'long', timeZone: 'UTC'}).format(date)), element('p', '', `${count} ${count === 1 ? 'представление' : 'представления'}`));
  section.append(badge, info); return section;
}
/** Compact date row shared by production details and the component catalogue. */
export function createDateSlot(event: Performance, href?: string, note?: string, ticket?: TicketState, extraTime?: string): HTMLLIElement {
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
  if (event.time) { const time = element('p', 'kt-date-slot-time', 'от '), value = element('time', '', event.time); value.dateTime = event.time; time.append(value, document.createTextNode(' ч.')); if (extraTime) { const extra = element('time', '', extraTime); extra.dateTime = extraTime; time.append(document.createTextNode(' · '), extra, document.createTextNode(' ч.')); } info.append(time); }
  item.append(info);
  if (href) { const link = element('a', 'kt-date-slot-link', 'Виж повече'); link.href = href; item.append(link); }
  if (ticket) { const action = createTicketAction(ticket, true); if (action) item.append(action); }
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
    const periodInput = form?.elements.namedItem('period');
    const period = periodInput instanceof HTMLInputElement ? periodInput.value : 'all';
    const current = new Date(`${today}T12:00:00Z`), weekday = current.getUTCDay() || 7;
    const monday = new Date(current); monday.setUTCDate(current.getUTCDate() - weekday + 1);
    const weekStart = monday.toISOString().slice(0, 10), sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);
    const weekEnd = sunday.toISOString().slice(0, 10), saturday = new Date(monday); saturday.setUTCDate(monday.getUTCDate() + 5);
    const weekendStart = saturday.toISOString().slice(0, 10);
    const filtered = upcoming.filter(event => (!monthFilter || event.date.startsWith(monthFilter)) && (!search || plainTitle(event.title).toLocaleLowerCase('bg-BG').includes(search)) && (period === 'all' || (event.date >= (period === 'weekend' ? weekendStart : weekStart) && event.date <= weekEnd)));
    root.replaceChildren();
    if (skipped) root.append(element('p', 'kt-program-warning', 'Някои записи не могат да бъдат показани заради непълни или неразпознати данни.'));
    if (!filtered.length) root.append(element('p', 'kt-program-message', monthFilter || search || period !== 'all' ? 'Няма представления, които отговарят на избраните условия.' : skipped ? 'Няма други представления с разпозната дата.' : 'Няма предстоящи представления в получената програма.'));
    else {
      const visible = Number.isInteger(limit) && limit > 0 ? filtered.slice(0, limit) : filtered;
      if (root.dataset.groupMonths === 'true') {
        let month = '';
        for (const date of [...new Set(visible.map(event => event.date))]) {
          const nextMonth = date.slice(0, 7), events = visible.filter(event => event.date === date);
          if (nextMonth !== month) {
            month = nextMonth;
            const label = new Intl.DateTimeFormat('bg-BG', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T12:00:00Z`));
            root.append(element('h3', 'kt-program-month', label));
          }
          const group = element('section', 'kt-day-group'); group.append(createDayHeading(date, events.length));
          const list = element('ul', 'kt-event-list');
          for (const event of events) list.append(createEventCard(event, appPath(`/програма/представление/?id=${event.id}`)));
          group.append(list); root.append(group);
        }
      } else {
        const list = element('ul', 'kt-event-list');
        for (const event of visible) list.append(createEventCard(event, appPath(`/програма/представление/?id=${event.id}`)));
        root.append(list);
      }
    }
    };
    form?.addEventListener('submit', event => { event.preventDefault(); render(); });
    const syncPeriod = (value: string) => { const input = form?.elements.namedItem('period'); if (input instanceof HTMLInputElement) input.value = value; form?.querySelectorAll<HTMLElement>('[data-period]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.period === value))); };
    form?.querySelectorAll<HTMLElement>('[data-period]').forEach(button => button.addEventListener('click', () => { syncPeriod(button.dataset.period || 'all'); render(); }));
    form?.querySelectorAll<HTMLElement>('[data-month-step]').forEach(button => button.addEventListener('click', () => { const input = form.elements.namedItem('month'); if (!(input instanceof HTMLInputElement)) return; const value = input.value || today.slice(0, 7); const date = new Date(`${value}-01T12:00:00Z`); date.setUTCMonth(date.getUTCMonth() + Number(button.dataset.monthStep)); input.value = date.toISOString().slice(0, 7); render(); }));
    form?.querySelector('[data-month-today]')?.addEventListener('click', () => { const input = form.elements.namedItem('month'); if (input instanceof HTMLInputElement) input.value = today.slice(0, 7); syncPeriod('all'); render(); });
    form?.addEventListener('reset', () => requestAnimationFrame(() => { syncPeriod('all'); render(); }));
    render();
  } catch {
    if (root) root.replaceChildren(element('p', 'kt-program-message', 'Програмата не може да бъде заредена в момента. Моля, опитайте отново по-късно.'));
  } finally { root?.setAttribute('aria-busy', 'false'); }
}
