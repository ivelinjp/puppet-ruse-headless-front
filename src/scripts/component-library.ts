import { applyDesigns, componentNames, contrastRatio, defaults, readDesigns, saveDesigns, type ComponentDesign, type ComponentName, type Designs } from '../lib/design-settings';
import { createEventCard } from './program';

export function initLibrary(): void {
  const events = document.querySelector('[data-library-event]');
  events?.append(createEventCard({ id: 1, title: 'Примерно представление', date: '2026-12-20', time: '11:00' }));
  const dialog = document.querySelector<HTMLDialogElement>('[data-editor]');
  const form = document.querySelector<HTMLFormElement>('[data-editor-form]');
  const preview = dialog?.querySelector<HTMLElement>('[data-dialog-preview]');
  const contrast = dialog?.querySelector<HTMLElement>('[data-contrast]');
  const error = dialog?.querySelector<HTMLElement>('[data-error]');
  const title = dialog?.querySelector<HTMLElement>('#editor-title');
  if (!dialog || !form || !preview || !contrast || !error || !title) return;
  const labels: Record<ComponentName, string> = { hero: 'Заглавна секция', event: 'Картичка на представление', notice: 'Съобщение' };
  let active: ComponentName = 'hero';
  let saved: Designs = readDesigns();
  const control = (name: string): HTMLInputElement | HTMLSelectElement => {
    const el = form.elements.namedItem(name);
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) throw new Error('Missing editor control');
    return el;
  };
  const setFields = (design: ComponentDesign) => {
    control('background').value = design.background;
    control('text').value = design.text;
    control('spacing').value = design.spacing;
    control('titleSize').value = design.titleSize;
  };
  const getFields = (): ComponentDesign => ({
    background: control('background').value, text: control('text').value,
    spacing: control('spacing').value as ComponentDesign['spacing'],
    titleSize: control('titleSize').value as ComponentDesign['titleSize'],
  });
  const update = () => {
    const current = getFields();
    applyDesigns({ ...saved, [active]: current });
    const ratio = contrastRatio(current.background, current.text);
    const accents = active === 'hero' && Math.min(contrastRatio(current.background, '#ffb700'), contrastRatio(current.background, '#ff8c00')) < 3;
    contrast.textContent = `Контраст текст/фон: ${ratio.toFixed(1)}:1. ${ratio < 4.5 ? 'Текстът може да е труден за четене.' : 'Покрива 4,5:1 за обикновен текст.'}${accents ? ' Проверете и контраста на цветните акценти.' : ''}`;
    contrast.classList.toggle('library-contrast--warning', ratio < 4.5 || accents);
  };
  document.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach(button => {
    button.addEventListener('click', () => {
      const value = button.dataset.edit;
      if (!componentNames.includes(value as ComponentName)) return;
      active = value as ComponentName;
      saved = readDesigns();
      setFields(saved[active] ?? defaults[active]);
      title.textContent = labels[active];
      error.hidden = true;
      const example = button.closest('.library-card')?.querySelector('.library-preview')?.cloneNode(true);
      preview.replaceChildren();
      if (example instanceof HTMLElement) {
        const heading = example.querySelector('#library-program-title');
        if (heading) { heading.id = 'dialog-program-title'; example.querySelector('[aria-labelledby="library-program-title"]')?.setAttribute('aria-labelledby', heading.id); }
        preview.append(example);
      }
      update();
      dialog.showModal();
    });
  });
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.querySelector('[data-default]')?.addEventListener('click', () => { setFields(defaults[active]); update(); });
  form.querySelectorAll('[data-cancel]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => applyDesigns(readDesigns()));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const next = { ...saved, [active]: getFields() };
    if (!saveDesigns(next)) { error.hidden = false; error.textContent = 'Настройките не могат да се запазят в този браузър.'; return; }
    saved = next;
    dialog.close();
  });
}
