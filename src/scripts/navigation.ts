/** Progressive enhancement: without JavaScript all navigation remains visible. */
export function initNavigation(): void {
  document.querySelectorAll<HTMLElement>('[data-site-header]').forEach(header => {
    const toggle = header.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const panel = header.querySelector<HTMLElement>('[data-menu-panel]');
    const label = header.querySelector<HTMLElement>('[data-menu-label]');
    if (!toggle || !panel || !label) return;
    const mobile = matchMedia('(max-width: 60rem)');
    const closeSubmenus = () => header.querySelectorAll<HTMLDetailsElement>('.kt-navigation details[open]').forEach(item => { item.open = false; });
    const setOpen = (open: boolean) => { panel.hidden = mobile.matches && !open; toggle.setAttribute('aria-expanded', String(open)); label.textContent = open ? 'Затвори' : 'Меню'; if (!open) closeSubmenus(); };
    const sync = () => { toggle.hidden = !mobile.matches; setOpen(false); };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    header.querySelectorAll<HTMLDetailsElement>('.kt-navigation details').forEach(item => item.querySelector('summary')?.addEventListener('click', () => { header.querySelectorAll<HTMLDetailsElement>('.kt-navigation details[open]').forEach(other => { if (other !== item) other.open = false; }); }));
    mobile.addEventListener('change', sync);
    header.addEventListener('keydown', event => { if (event.key !== 'Escape') return; const detail = (event.target as Element).closest<HTMLDetailsElement>('.kt-navigation details[open]'); if (detail) { detail.open = false; detail.querySelector<HTMLElement>('summary')?.focus(); event.stopPropagation(); } else if (mobile.matches && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); } });
    document.addEventListener('click', event => { if (event.target instanceof Node && !header.contains(event.target)) closeSubmenus(); });
    sync();
  });
}
