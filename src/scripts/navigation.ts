/** Progressive enhancement keeps navigation available without JavaScript. */
export function initNavigation(): void {
  document.querySelectorAll<HTMLElement>('[data-site-header]').forEach(header => {
    if (header.hasAttribute('data-navigation-ready')) return;

    const toggle = header.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const panel = header.querySelector<HTMLElement>('[data-menu-panel]');
    const label = header.querySelector<HTMLElement>('[data-menu-label]');
    const close = header.querySelector<HTMLButtonElement>('[data-menu-close]');
    const heading = header.querySelector<HTMLElement>('[data-menu-heading]');
    const backdrop = header.querySelector<HTMLElement>('[data-menu-backdrop]');
    const brand = header.querySelector<HTMLElement>('.kt-header-brand');
    if (!toggle || !panel || !label || !close || !heading || !backdrop || !brand) return;

    const mobile = matchMedia('(max-width: 60rem)');
    const submenus = header.querySelectorAll<HTMLDetailsElement>('.kt-navigation details');
    let open = false;
    const inertBeforeOpen = new Map<HTMLElement, boolean>();

    function setOpen(next: boolean, restoreFocus = false) {
      const wasOpen = open;
      open = mobile.matches && next;
      panel!.hidden = mobile.matches && !open;
      backdrop!.hidden = !open;
      heading!.hidden = !open;
      toggle!.setAttribute('aria-expanded', String(open));
      label!.textContent = open ? 'Затвори' : 'Меню';

      if (open) {
        panel!.setAttribute('role', 'dialog');
        panel!.setAttribute('aria-modal', 'true');
        panel!.setAttribute('aria-labelledby', heading!.id);
        if (!wasOpen) {
          const background = [brand!, ...Array.from(document.body.children).filter(
            (element): element is HTMLElement => element instanceof HTMLElement &&
              element !== header && !element.contains(header),
          )];
          for (const element of background) {
            inertBeforeOpen.set(element, element.inert);
            element.inert = true;
          }
          close!.focus();
        }
        return;
      }

      panel!.removeAttribute('role');
      panel!.removeAttribute('aria-modal');
      panel!.removeAttribute('aria-labelledby');
      for (const [element, inert] of inertBeforeOpen) element.inert = inert;
      inertBeforeOpen.clear();
      submenus.forEach(item => { item.open = false; });
      if (restoreFocus && wasOpen && mobile.matches) toggle!.focus();
    }

    function sync() {
      toggle!.hidden = !mobile.matches;
      const shouldFocusDesktop = open && !mobile.matches &&
        (document.activeElement === close || document.activeElement === document.body);
      setOpen(false);
      if (shouldFocusDesktop) panel!.querySelector<HTMLElement>('nav a')?.focus();
    }

    header.dataset.navigationReady = 'true';
    toggle.addEventListener('click', () => setOpen(!open, true));
    close.addEventListener('click', () => setOpen(false, true));
    backdrop.addEventListener('click', () => setOpen(false, true));
    mobile.addEventListener('change', sync);

    for (const item of submenus) {
      item.querySelector('summary')?.addEventListener('click', () => {
        submenus.forEach(other => { if (other !== item) other.open = false; });
      });
    }

    header.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        const detail = event.target instanceof Element
          ? event.target.closest<HTMLDetailsElement>('.kt-navigation details[open]')
          : null;
        if (detail) {
          detail.open = false;
          detail.querySelector('summary')?.focus();
          event.preventDefault();
        } else if (open) {
          setOpen(false, true);
          event.preventDefault();
        }
      }
      if (!open || event.key !== 'Tab') return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>('a[href], summary, button, select'))
        .filter(element => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    });

    document.addEventListener('click', event => {
      if (event.target instanceof Node && !header.contains(event.target)) {
        submenus.forEach(item => { item.open = false; });
      }
    });
    sync();
  });
}
