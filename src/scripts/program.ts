import { normalizePerformance, sofiaToday, type Performance } from '../lib/program';

const endpoint = 'https://staging1.ijpweb.eu/wp-json/wp/v2/programa';

async function loadProgram(): Promise<{ performances: Performance[]; skipped: number }> {
  const performances: Performance[] = [];
  let skipped = 0;
  for (let page = 1; page <= 20; page++) {
    const url = new URL(endpoint);
    url.search = new URLSearchParams({ per_page: '100', page: String(page), _fields: 'id,title,acf' }).toString();
    const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(14000) });
    if (!response.ok) throw new Error('Program request failed');
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error('Unexpected response');
    for (const row of data) {
      const event = normalizePerformance(row);
      if (event) performances.push(event); else skipped++;
    }
    if (data.length < 100) return { performances, skipped };
    const pages = Number(response.headers.get('X-WP-TotalPages'));
    if (Number.isInteger(pages) && pages > 0 && page >= pages) return { performances, skipped };
    if (!response.headers.has('X-WP-TotalPages')) throw new Error('Pagination could not be verified');
  }
  throw new Error('Pagination limit reached');
}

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

export function createEventCard(event: Performance, href?: string): HTMLLIElement {
  const item = element('li', 'kt-event-card');
  const date = new Date(`${event.date}T12:00:00Z`);
  const dateText = new Intl.DateTimeFormat('bg-BG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  const dateEl = element('time', 'kt-event-date', dateText);
  dateEl.dateTime = event.date;
  const details = element('div', 'kt-event-details');
  const heading = element('h3', 'kt-event-title');
  if (href) { const link = element('a', '', plainTitle(event.title)); link.href = href; heading.append(link); }
  else heading.textContent = plainTitle(event.title);
  details.append(heading);
  details.append(element('p', 'kt-event-time', event.time ? `${event.time} ч.` : 'Часът не е посочен'));
  item.append(dateEl, details);
  return item;
}

export async function initProgram(): Promise<void> {
  const root = document.querySelector<HTMLElement>('[data-program]');
  if (!root) return;
  try {
    const { performances, skipped } = await loadProgram();
    const today = sofiaToday();
    const upcoming = performances.filter(event => event.date >= today).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99') || a.id - b.id);
    root.replaceChildren();
    if (skipped) root.append(element('p', 'kt-program-warning', 'Някои записи не могат да бъдат показани заради непълни или неразпознати данни.'));
    if (!upcoming.length) {
      root.append(element('p', 'kt-program-message', skipped ? 'Няма други представления с разпозната дата.' : 'Няма предстоящи представления в получената програма.'));
    } else {
      const list = element('ul', 'kt-event-list');
      const limit = Number(root.dataset.limit);
      const visible = Number.isInteger(limit) && limit > 0 ? upcoming.slice(0, limit) : upcoming;
      for (const event of visible) {
        list.append(createEventCard(event, `/програма/представление/?id=${event.id}`));
      }
      root.append(list);
    }
  } catch {
    root.replaceChildren(element('p', 'kt-program-message', 'Програмата не може да бъде заредена в момента. Моля, опитайте отново по-късно.'));
  } finally {
    root.setAttribute('aria-busy', 'false');
  }
}
