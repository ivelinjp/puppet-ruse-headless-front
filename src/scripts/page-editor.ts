import { blockLabels, defaultBlocks, editorStorageKey, maxBlocks, newBlock, parseDraft, validBlock, type Block, type BlockType } from '../lib/page-editor-model';
import { createEventCard } from './program';

export function initPageEditor(): void {
  const list = document.querySelector<HTMLOListElement>('[data-items]');
  const output = document.querySelector<HTMLElement>('[data-output]');
  const form = document.querySelector<HTMLFormElement>('[data-item-settings]');
  const fields = form?.querySelector<HTMLFieldSetElement>('[data-fields]');
  const status = document.querySelector<HTMLElement>('[data-status]');
  const canvas = document.querySelector<HTMLElement>('[data-canvas]');
  const picker = document.querySelector<HTMLSelectElement>('#editor-new-type');
  if (!list || !output || !form || !fields || !status || !canvas || !picker) return;
  const getInput = (name: string): HTMLInputElement | HTMLTextAreaElement => {
    const input = form.elements.namedItem(name);
    if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) throw new Error('Missing editor field');
    return input;
  };
  const readStored = (): Block[] | null => {
    try { return parseDraft(localStorage.getItem(editorStorageKey)); } catch { return null; }
  };
  let blocks = readStored() ?? defaultBlocks();
  let selected: string | null = blocks[0]?.id ?? null;
  let invalidInput = false;
  const setStatus = (message: string) => { status.textContent = message; };
  const save = () => {
    try {
      localStorage.setItem(editorStorageKey, JSON.stringify({ version: 1, blocks }));
      setStatus('Черновата е запазена в този браузър.');
    } catch { setStatus('Черновата не може да се запази в този браузър.'); }
  };
  const renderOutput = () => {
    output.replaceChildren();
    for (const block of blocks) {
      if (block.type === 'hero') {
        const template = document.querySelector<HTMLTemplateElement>('#editor-hero-template');
        const section = template?.content.firstElementChild?.cloneNode(true);
        if (!(section instanceof HTMLElement)) continue;
        const heading = section.querySelector('h1');
        if (heading) {
          heading.id = `heading-${block.id}`;
          section.setAttribute('aria-labelledby', heading.id);
          const dot = document.createElement('span'); dot.className = 'kt-title-dot'; dot.textContent = '.';
          heading.replaceChildren(document.createTextNode(block.title), dot);
        }
        const copy = section.querySelector('.kt-hero-copy'); if (copy) copy.textContent = block.body;
        section.style.setProperty('--kt-hero-background', block.background);
        section.style.setProperty('--kt-hero-text', block.color);
        output.append(section);
      } else {
        const section = document.createElement('section');
        section.className = 'kt-program kt-container';
        if (block.type === 'event') {
          section.setAttribute('aria-label', 'Примерно представление');
          const ul = document.createElement('ul'); ul.className = 'kt-event-list';
          const card = createEventCard({ id: 1, title: block.title || 'Представление', date: block.date, time: block.time });
          const cardTitle = card.querySelector('.kt-event-title');
          if (cardTitle) cardTitle.textContent = block.title || 'Представление';
          card.style.setProperty('--kt-event-background', block.background);
          card.style.setProperty('--kt-event-text', block.color);
          ul.append(card); section.append(ul);
        } else {
          section.setAttribute('aria-label', 'Съобщение');
          const template = document.querySelector<HTMLTemplateElement>('#editor-notice-template');
          const notice = template?.content.firstElementChild?.cloneNode(true);
          if (!(notice instanceof HTMLElement)) continue;
          const heading = notice.querySelector('h2'), text = notice.querySelector('p');
          if (heading) heading.textContent = block.title;
          if (text) text.textContent = block.body;
          notice.style.setProperty('--kt-notice-background', block.background);
          notice.style.setProperty('--kt-notice-text', block.color);
          section.append(notice);
        }
        output.append(section);
      }
    }
  };
  const renderList = () => {
    list.replaceChildren();
    for (const block of blocks) {
      const li = document.createElement('li'), button = document.createElement('button');
      button.type = 'button'; button.dataset.select = block.id;
      button.setAttribute('aria-pressed', String(block.id === selected));
      const kind = document.createElement('span'); kind.textContent = blockLabels[block.type];
      const name = document.createElement('strong'); name.textContent = block.title || 'Без заглавие';
      button.append(kind, name); li.append(button); list.append(li);
    }
  };
  const showSettings = () => {
    invalidInput = false;
    const block = blocks.find(item => item.id === selected);
    fields.disabled = !block;
    const hint = form.querySelector<HTMLElement>('[data-selection-hint]');
    if (hint) hint.textContent = block ? blockLabels[block.type] : 'Изберете компонент от списъка.';
    const body = form.querySelector<HTMLElement>('[data-body-field]'), dates = form.querySelector<HTMLElement>('[data-date-fields]');
    if (body) body.hidden = !block || block.type === 'event';
    if (dates) dates.hidden = !block || block.type !== 'event';
    if (!block) return;
    for (const name of ['title', 'body', 'date', 'time', 'background', 'color'] as const) getInput(name).value = block[name];
  };
  const refresh = () => { renderList(); renderOutput(); showSettings(); };
  list.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-select]') : null;
    if (!target) return;
    selected = target.dataset.select ?? null;
    refresh();
    list.querySelector<HTMLButtonElement>(`[data-select="${selected}"]`)?.focus();
  });
  document.querySelector('[data-add]')?.addEventListener('click', () => {
    if (blocks.length >= maxBlocks) { setStatus('Достигнат е лимитът от 30 компонента.'); return; }
    const type = picker.value as BlockType;
    if (!['hero', 'event', 'notice'].includes(type)) return;
    const id = `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    const block = newBlock(type, id);
    blocks.push(block); selected = id; refresh(); save();
    list.querySelector<HTMLButtonElement>(`[data-select="${id}"]`)?.focus();
  });
  const move = (direction: number) => {
    const from = blocks.findIndex(block => block.id === selected), to = from + direction;
    if (from < 0 || to < 0 || to >= blocks.length) return;
    [blocks[from], blocks[to]] = [blocks[to], blocks[from]];
    refresh(); save();
  };
  document.querySelector('[data-up]')?.addEventListener('click', () => move(-1));
  document.querySelector('[data-down]')?.addEventListener('click', () => move(1));
  document.querySelector('[data-remove]')?.addEventListener('click', () => {
    const index = blocks.findIndex(block => block.id === selected);
    if (index < 0) return;
    blocks.splice(index, 1); selected = blocks[Math.min(index, blocks.length - 1)]?.id ?? null; refresh(); save();
  });
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => {
    const index = blocks.findIndex(block => block.id === selected);
    if (index < 0) return;
    const candidate = { ...blocks[index] };
    for (const name of ['title', 'body', 'date', 'time', 'background', 'color'] as const) candidate[name] = getInput(name).value;
    if (!validBlock(candidate)) { invalidInput = true; setStatus('Попълнете валидна дата и час, за да запазите черновата.'); return; }
    invalidInput = false;
    blocks[index] = candidate; renderList(); renderOutput(); save();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => {
    const narrow = button.dataset.view === 'narrow';
    canvas.classList.toggle('editor-canvas--narrow', narrow);
    document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  document.querySelector('[data-export]')?.addEventListener('click', async () => {
    if (invalidInput) { setStatus('Попълнете валидна дата и час преди експорта.'); return; }
    try {
      const response = await fetch('/assets/design-system.css', { cache: 'no-store' });
      if (!response.ok) throw new Error('Styles unavailable');
      const css = await response.text();
      const doc = document.implementation.createHTMLDocument('Страница · Куклен театър – Русе');
      doc.documentElement.lang = 'bg-BG';
      const charset = doc.createElement('meta'); charset.setAttribute('charset', 'utf-8'); doc.head.prepend(charset);
      const viewport = doc.createElement('meta'); viewport.name = 'viewport'; viewport.content = 'width=device-width, initial-scale=1';
      const robots = doc.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex, nofollow';
      const style = doc.createElement('style'); style.textContent = css.replace(/<\/style/gi, '<\\/style');
      doc.head.append(viewport, robots, style);
      for (const name of ['hero', 'event', 'notice']) for (const key of ['spacing', 'title-size']) {
        const property = `--kt-${name}-${key}`, value = document.documentElement.style.getPropertyValue(property);
        if (value) doc.documentElement.style.setProperty(property, value);
      }
      doc.body.append(output.cloneNode(true));
      const html = '<!doctype html>\n' + doc.documentElement.outerHTML;
      const blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      const link = document.createElement('a'); link.href = blobUrl; link.download = 'puppetruse-page.html'; link.click();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setStatus('HTML файлът е създаден. Представлението в него е примерен статичен запис.');
    } catch { setStatus('Експортът не успя: стиловете не са достъпни. Стартирайте редактора през локалния сървър.'); }
  });
  refresh();
}
