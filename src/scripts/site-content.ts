export interface DemoContentCard {
  title: string;
  excerpt: string;
  category?: string;
  imageAlt?: string;
}

export const demoContent: DemoContentCard[] = [
  { title: 'Новина — пример', excerpt: 'Кратък текст за преглед на структурата и типографията.', category: 'Новини' },
  { title: 'Спектакъл — пример', excerpt: 'Fixture за адаптивна карта и последващ детайлен темплейт.', category: 'Репертоар' },
  { title: 'Профил — пример', excerpt: 'Неутрален пример за текстово съдържание.', category: 'Екип' },
];

export function createContentCard(content: DemoContentCard): HTMLElement {
  const article = document.createElement('article');
  article.className = 'kt-content-card';
  const placeholder = document.createElement('div');
  placeholder.className = 'kt-card-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.textContent = '✳';
  const body = document.createElement('div');
  body.className = 'kt-card-body';
  if (content.category) {
    const meta = document.createElement('span'); meta.className = 'kt-card-meta'; meta.textContent = content.category; body.append(meta);
  }
  const title = document.createElement('h3'); title.className = 'kt-card-title'; title.textContent = content.title;
  const excerpt = document.createElement('p'); excerpt.className = 'kt-card-excerpt'; excerpt.textContent = content.excerpt;
  body.append(title, excerpt); article.append(placeholder, body);
  return article;
}

export function renderDemoContent(target: ParentNode | null, items: DemoContentCard[] = demoContent): void {
  if (!target) return;
  const grid = target instanceof HTMLElement ? target : target.querySelector<HTMLElement>('[data-demo-content]');
  if (grid) grid.replaceChildren(...items.map(createContentCard));
}
