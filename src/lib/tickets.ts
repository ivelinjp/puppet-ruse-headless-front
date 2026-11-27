export type TicketState = { kind: 'online'; url: string } | { kind: 'sold' | 'office' | 'unknown' | 'past' };

/** Only the public ACF values and approved Entase hostnames can create ticket actions. */
export function ticketState(input: unknown): TicketState {
  const acf = input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
  const flag = (value: unknown) => value === true || value === 1 || value === '1';
  if (flag(acf.is_sold_out)) return { kind: 'sold' };
  if (flag(acf.is_box_office_only)) return { kind: 'office' };
  if (![true, false, 0, 1, '0', '1'].includes(acf.is_sold_out as never) || ![true, false, 0, 1, '0', '1'].includes(acf.is_box_office_only as never)) return { kind: 'unknown' };
  if (typeof acf.ticket_link === 'string') {
    try {
      const url = new URL(acf.ticket_link);
      if (url.protocol === 'https:' && /^(?:[a-z0-9-]+\.)*entase\.(?:com|to)$/i.test(url.hostname) && !url.username && !url.password) return { kind: 'online', url: url.href };
    } catch { /* Invalid links cannot become ticket actions. */ }
  }
  return { kind: 'unknown' };
}

/** Do not advertise ticket availability after the last known start time. */
export function currentTicketState(state: TicketState, date: string, time: string | null, extra?: string, now = new Date()): TicketState {
  if (!time) return { kind: 'unknown' };
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value ?? '';
  const local = `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  const last = [time, extra].filter((value): value is string => Boolean(value)).sort().at(-1);
  return last && `${date}T${last}` < local ? { kind: 'past' } : state;
}
