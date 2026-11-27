import { createEventCard } from './program';

export function initBuilder(): void {
  const form = document.querySelector<HTMLFormElement>('[data-builder]');
  const preview = document.querySelector<HTMLElement>('[data-builder-preview]');
  if (!form || !preview) return;
  const hero = preview.querySelector<HTMLElement>('[data-component="program-hero"]');
  const noticeWrap = preview.querySelector<HTMLElement>('[data-preview-notice]');
  const notice = noticeWrap?.querySelector<HTMLElement>('[data-component="program-notice"]');
  const events = preview.querySelector<HTMLElement>('[data-preview-event]');
  if (!hero || !noticeWrap || !notice || !events) return;
  const card = createEventCard({ id: 1, title: 'Примерно представление', date: '2026-12-20', time: '11:00' });
  events.replaceChildren(card);

  const input = (name: string): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement => {
    const el = form.elements.namedItem(name);
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) throw new Error('Missing builder control');
    return el;
  };
  const apply = () => {
    const active = input('component').value;
    form.querySelectorAll<HTMLElement>('[data-controls]').forEach(panel => { panel.hidden = panel.dataset.controls !== active; });
    const title = hero.querySelector('h1');
    if (title) {
      const dot = document.createElement('span');
      dot.className = 'kt-title-dot';
      dot.textContent = '.';
      title.replaceChildren(document.createTextNode(input('heroTitle').value || 'Програма'), dot);
    }
    const copy = hero.querySelector('.kt-hero-copy');
    if (copy) copy.textContent = input('heroDescription').value;
    hero.style.setProperty('--kt-hero-background', input('heroBackground').value);
    const eventTitle = card.querySelector('.kt-event-title');
    if (eventTitle) eventTitle.textContent = input('eventTitle').value || 'Примерно представление';
    card.style.setProperty('--kt-event-background', input('eventBackground').value);
    const noticeTitle = notice.querySelector('h2'), noticeText = notice.querySelector('p');
    if (noticeTitle) noticeTitle.textContent = input('noticeTitle').value || 'Съобщение';
    if (noticeText) noticeText.textContent = input('noticeText').value;
    notice.style.setProperty('--kt-notice-background', input('noticeBackground').value);
    const visible = input('noticeVisible');
    noticeWrap.hidden = visible instanceof HTMLInputElement && !visible.checked;
    preview.classList.toggle('builder-page--narrow', input('previewWidth').value === 'narrow');
  };
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('reset', () => requestAnimationFrame(apply));
  apply();
}
