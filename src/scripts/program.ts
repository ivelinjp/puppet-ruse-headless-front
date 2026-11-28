import { demoEvents, formatDemoDate, type DemoEvent } from '../lib/program';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createEventCard(event: DemoEvent): HTMLLIElement {
  const item = el('li', 'kt-event-card');
  item.append(el('div', 'kt-event-poster kt-event-poster-placeholder', '✳'));
  const details = el('div', 'kt-event-details');
  const dateTime = el('div', 'kt-event-datetime');
  dateTime.append(el('time', 'kt-event-date', formatDemoDate(event.date)));
  if (event.time) dateTime.append(el('span', 'kt-event-time', `от ${event.time} ч.`));
  details.append(dateTime, el('h3', 'kt-event-title', event.title));
  if (event.note) details.append(el('p', 'kt-event-note', event.note));
  if (event.category) details.append(el('span', 'kt-ticket-state', event.category));
  item.append(details);
  return item;
}

export function renderDemoEvents(target: ParentNode | null, events: DemoEvent[] = demoEvents): void {
  if (!target) return;
  const list = target instanceof HTMLUListElement ? target : target.querySelector<HTMLUListElement>('[data-demo-events]');
  if (!list) return;
  list.replaceChildren(...events.map(createEventCard));
}

export function createDemoDateSlot(event: DemoEvent): HTMLLIElement {
  const item = el('li', 'kt-date-slot');
  item.append(el('time', 'kt-date-slot-date', formatDemoDate(event.date)));
  if (event.time) item.append(el('span', 'kt-date-slot-time', `от ${event.time} ч.`));
  item.append(el('p', 'kt-date-slot-note', event.note || 'Демонстрационен запис'));
  return item;
}

export function renderDemoProgram(root: ParentNode | null): void {
  if (!root) return;
  const events = root.querySelector<HTMLElement>('[data-demo-events]');
  renderDemoEvents(events);
}
