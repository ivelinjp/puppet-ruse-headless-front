import type { Performance } from './program';

export type TicketState =
  | { kind: 'online'; url: string }
  | { kind: 'sold' | 'office' | 'unknown' | 'past' | 'closed' | 'cancelled' | 'rescheduling' };

export interface PerformanceSlot extends Performance {
  ticket: TicketState;
}

function entaseStatus(value: unknown): string | null {
  return (typeof value === 'string' || typeof value === 'number') && /^[0-5]$/.test(String(value))
    ? String(value) : null;
}

export function ticketState(acf: Record<string, unknown>): TicketState {
  const status = entaseStatus(acf.entase_status);
  if (status === '4') return { kind: 'cancelled' };
  if (status === '5') return { kind: 'rescheduling' };
  if (status === '3') return { kind: 'past' };

  const flag = (value: unknown) => value === true || value === 1 || value === '1';
  if (flag(acf.is_sold_out)) return { kind: 'sold' };
  if (flag(acf.is_box_office_only)) return { kind: 'office' };
  if (status === '2') return { kind: 'closed' };

  const explicitFalse = (value: unknown) => value === false || value === 0 || value === '0';
  if (status !== '1' || !explicitFalse(acf.is_sold_out) || !explicitFalse(acf.is_box_office_only)
    || typeof acf.entase_event_id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(acf.entase_event_id)
    || typeof acf.ticket_link !== 'string') return { kind: 'unknown' };

  try {
    const url = new URL(acf.ticket_link);
    const eventIds = url.searchParams.getAll('eid');
    if (url.protocol === 'https:' && ['entase.com', 'www.entase.com'].includes(url.hostname)
      && url.pathname === '/book' && !url.username && !url.password && !url.port && !url.hash
      && eventIds.length === 1 && eventIds[0] === acf.entase_event_id) {
      return { kind: 'online', url: url.href };
    }
  } catch { /* Invalid links cannot become ticket actions. */ }
  return { kind: 'unknown' };
}

const sofiaClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Sofia', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function currentTicketState(state: TicketState, date: string, time: string | null, now = new Date()): TicketState {
  if (state.kind === 'cancelled' || state.kind === 'rescheduling' || state.kind === 'past') return state;
  if (!time) return { kind: 'unknown' };
  const parts = sofiaClock.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value;
  const local = `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  return `${date}T${time}` <= local ? { kind: 'past' } : state;
}

export function performanceSlots(event: Performance, fields: Record<string, unknown>, now = new Date()): PerformanceSlot[] {
  const extra = fields.event_extra_time;
  const extraTime = typeof extra === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(extra)
    ? extra.slice(0, 5) : null;
  const primary = ticketState(fields);
  const toSlot = (time: string | null, ticket: TicketState): PerformanceSlot =>
    ({ ...event, time, ticket: currentTicketState(ticket, event.date, time, now) });
  if (!extraTime || extraTime === event.time) return [toSlot(event.time, primary)];

  const secondary: TicketState = primary.kind === 'cancelled' || primary.kind === 'rescheduling' || primary.kind === 'past'
    ? primary : { kind: 'unknown' };
  return event.time ? [toSlot(event.time, primary), toSlot(extraTime, secondary)] : [toSlot(extraTime, secondary)];
}
