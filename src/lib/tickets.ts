export type DemoStatus = 'available' | 'sold-out' | 'box-office' | 'unknown' | 'past';

/** Visual-only status fixtures. This module never creates checkout links. */
export const demoStatuses: Array<{ status: DemoStatus; label: string }> = [
  { status: 'available', label: 'Примерна наличност' },
  { status: 'sold-out', label: 'Демонстрация: разпродадено' },
  { status: 'box-office', label: 'Демонстрация: на каса' },
  { status: 'unknown', label: 'Демонстрационно състояние' },
  { status: 'past', label: 'Пример: минало събитие' },
];
