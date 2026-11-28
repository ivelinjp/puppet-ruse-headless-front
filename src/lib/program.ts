export type DemoEvent = {
  id: string;
  title: string;
  date: string;
  time?: string;
  note?: string;
  category?: string;
};

export const demoEvents: DemoEvent[] = [
  { id: 'demo-1', title: 'Примерно представление', date: '2026-12-09', time: '11:00', note: 'Демонстрационен запис', category: 'За деца' },
  { id: 'demo-2', title: 'История за малки и големи', date: '2026-12-12', time: '18:00', note: 'Статичен fixture за responsive преглед', category: 'Семейни' },
];

export function formatDemoDate(value: string): string {
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return 'Дата не е посочена';
  return new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
