import { parseTheme, resolveTheme, type ThemeMode } from '../lib/theme';

const key = 'puppetruse-theme';
export function initTheme(): void {
  const select = document.querySelector<HTMLSelectElement>('[data-theme-control]');
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let mode: ThemeMode = 'auto';
  try { mode = parseTheme(localStorage.getItem(key)); } catch { /* Keep automatic mode. */ }
  const apply = () => {
    document.documentElement.dataset.theme = resolveTheme(mode, system.matches);
    if (select) select.value = mode;
  };
  select?.addEventListener('change', () => {
    mode = parseTheme(select.value);
    try { localStorage.setItem(key, mode); } catch { /* Selection works until the tab closes. */ }
    apply();
  });
  system.addEventListener('change', () => { if (mode === 'auto') apply(); });
  apply();
}
