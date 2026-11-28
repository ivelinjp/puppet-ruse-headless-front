export interface Performance {
  id: number;
  title: string;
  date: string;
  time: string | null;
}

// Accept only dates explicitly containing a year. ACF's formatted date omits it.
export function normalizePerformance(input: unknown): Performance | null {
  if (!input || typeof input !== 'object') return null;
  const row = input as Record<string, unknown>;
  const acf = row.acf && typeof row.acf === 'object' ? row.acf as Record<string, unknown> : {};
  const title = row.title && typeof row.title === 'object' ? (row.title as Record<string, unknown>).rendered : null;
  if (!Number.isSafeInteger(row.id) || (row.id as number) <= 0 || typeof title !== 'string' || !title.trim() || typeof acf.event_date !== 'string' || !/^\d{8}$/.test(acf.event_date)) return null;
  const raw = acf.event_date;
  const year = Number(raw.slice(0, 4)), month = Number(raw.slice(4, 6)), day = Number(raw.slice(6, 8));
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  const match = typeof acf.event_time === 'string' ? /^(\d{2}):(\d{2})(?::[0-5]\d)?$/.exec(acf.event_time) : null;
  const time = match && Number(match[1]) < 24 && Number(match[2]) < 60 ? `${match[1]}:${match[2]}` : null;
  return { id: row.id as number, title, date: `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`, time };
}

export function sofiaToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
