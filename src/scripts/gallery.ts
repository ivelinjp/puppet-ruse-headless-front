/** Enhance normal image links with a native dialog; links still work without JS. */
export function initGallery(): void {
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('.kt-production-gallery a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    event.preventDefault();
    const dialog = document.createElement('dialog'); dialog.className = 'kt-gallery-dialog'; dialog.setAttribute('aria-label', link.getAttribute('aria-label') || 'Снимка от спектакъла');
    const close = document.createElement('button'); close.type = 'button'; close.className = 'kt-gallery-close'; close.textContent = 'Затвори';
    const image = document.createElement('img'); image.src = link.href; image.alt = link.getAttribute('aria-label') || 'Снимка от спектакъла';
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { dialog.remove(); link.focus(); }, { once: true });
    dialog.append(close, image); document.body.append(dialog); dialog.showModal(); close.focus();
  });
}
