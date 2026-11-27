export const storageKey = 'puppetruse-component-design-v1';
export const componentNames = ['hero', 'event', 'notice'] as const;
export type ComponentName = typeof componentNames[number];
export type Size = 'compact' | 'normal' | 'spacious';
export interface ComponentDesign { background: string; text: string; spacing: Size; titleSize: Size }
export type Designs = Partial<Record<ComponentName, ComponentDesign>>;

export const defaults: Record<ComponentName, ComponentDesign> = {
  hero: { background: '#0b0049', text: '#ffffff', spacing: 'normal', titleSize: 'normal' },
  event: { background: '#ffffff', text: '#1d1942', spacing: 'normal', titleSize: 'normal' },
  notice: { background: '#ffffff', text: '#1d1942', spacing: 'normal', titleSize: 'normal' },
};

const spacing: Record<ComponentName, Record<Size, string>> = {
  hero: { compact: 'clamp(2.5rem, 5vw, 4rem)', normal: 'clamp(3.5rem, 8vw, 7rem)', spacious: 'clamp(5rem, 10vw, 9rem)' },
  event: { compact: '.75rem 1rem', normal: '1.25rem 1.5rem', spacious: '2rem' },
  notice: { compact: '1rem', normal: 'clamp(1.5rem, 4vw, 2.5rem)', spacious: 'clamp(2rem, 5vw, 3.5rem)' },
};
const titleSizes: Record<ComponentName, Record<Size, string>> = {
  hero: { compact: 'var(--kt-text-h1)', normal: 'var(--kt-text-display)', spacious: 'clamp(3.25rem, 3rem + 3vw, 5.5rem)' },
  event: { compact: 'var(--kt-text-body)', normal: 'var(--kt-text-h4)', spacious: 'var(--kt-text-h3)' },
  notice: { compact: 'var(--kt-text-body)', normal: 'var(--kt-text-h4)', spacious: 'var(--kt-text-h3)' },
};

export function validDesign(value: unknown): value is ComponentDesign {
  if (!value || typeof value !== 'object') return false;
  const x = value as Record<string, unknown>;
  return typeof x.background === 'string' && /^#[0-9a-f]{6}$/i.test(x.background)
    && typeof x.text === 'string' && /^#[0-9a-f]{6}$/i.test(x.text)
    && ['compact', 'normal', 'spacious'].includes(String(x.spacing))
    && ['compact', 'normal', 'spacious'].includes(String(x.titleSize));
}
export function parseDesigns(raw: string | null): Designs {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return {};
    const parsed = data as Record<string, unknown>;
    if (parsed.version !== 1 || !parsed.components || typeof parsed.components !== 'object') return {};
    const source = parsed.components as Record<string, unknown>;
    const result: Designs = {};
    for (const name of componentNames) if (validDesign(source[name])) result[name] = source[name];
    return result;
  } catch { return {}; }
}
export function readDesigns(): Designs {
  try { return parseDesigns(localStorage.getItem(storageKey)); } catch { return {}; }
}
export function saveDesigns(designs: Designs): boolean {
  try { localStorage.setItem(storageKey, JSON.stringify({ version: 1, components: designs })); return true; } catch { return false; }
}
export function applyDesigns(designs: Designs): void {
  const style = document.documentElement.style;
  for (const name of componentNames) {
    for (const suffix of ['background', 'text', 'spacing', 'title-size']) style.removeProperty(`--kt-${name}-${suffix}`);
    const design = designs[name];
    if (!validDesign(design)) continue;
    style.setProperty(`--kt-${name}-background`, design.background);
    style.setProperty(`--kt-${name}-text`, design.text);
    style.setProperty(`--kt-${name}-spacing`, spacing[name][design.spacing]);
    style.setProperty(`--kt-${name}-title-size`, titleSizes[name][design.titleSize]);
  }
}
export function applySavedDesign(): void { applyDesigns(readDesigns()); }

export function contrastRatio(first: string, second: string): number {
  const luminance = (hex: string) => {
    const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}
