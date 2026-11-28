import { demoStatuses, type DemoStatus } from '../lib/tickets';

/** Render a visual-only status label; never generates a ticket or checkout URL. */
export function createDemoStatus(status: DemoStatus): HTMLSpanElement {
  const item = demoStatuses.find(entry => entry.status === status);
  const label = document.createElement('span');
  label.className = 'kt-ticket-state';
  label.textContent = item?.label ?? 'Демонстрационно състояние';
  return label;
}
