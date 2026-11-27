export type BlockType = 'hero' | 'event' | 'notice';
export interface Block {
  id: string;
  type: BlockType;
  title: string;
  body: string;
  date: string;
  time: string;
  background: string;
  color: string;
}
export const editorStorageKey = 'puppetruse-html-draft-v1';
export const maxBlocks = 30;
export const blockLabels: Record<BlockType, string> = { hero: 'Заглавна секция', event: 'Представление', notice: 'Съобщение' };

export function newBlock(type: BlockType, id: string): Block {
  return {
    id, type, title: type === 'hero' ? 'Програма' : type === 'event' ? 'Примерно представление' : 'Важно съобщение',
    body: type === 'hero' ? 'Истории, които оживяват на сцената.' : type === 'notice' ? 'Информация за посетителите.' : '',
    date: '2026-12-20', time: '11:00', background: type === 'hero' ? '#0b0049' : '#ffffff', color: type === 'hero' ? '#ffffff' : '#1d1942',
  };
}
export function defaultBlocks(): Block[] {
  return [newBlock('hero', 'hero-1'), newBlock('event', 'event-2'), newBlock('notice', 'notice-3')];
}
export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return year >= 1900 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
export function validBlock(value: unknown): value is Block {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === 'string' && /^[a-z0-9-]{1,80}$/.test(v.id)
    && (v.type === 'hero' || v.type === 'event' || v.type === 'notice')
    && typeof v.title === 'string' && v.title.length <= 120
    && typeof v.body === 'string' && v.body.length <= 300
    && typeof v.date === 'string' && validDate(v.date)
    && typeof v.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v.time)
    && typeof v.background === 'string' && /^#[0-9a-f]{6}$/i.test(v.background)
    && typeof v.color === 'string' && /^#[0-9a-f]{6}$/i.test(v.color);
}
export function parseDraft(raw: string | null): Block[] | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const obj = data as Record<string, unknown>;
    if (obj.version !== 1 || !Array.isArray(obj.blocks) || obj.blocks.length > maxBlocks || !obj.blocks.every(validBlock)) return null;
    if (new Set(obj.blocks.map((block: Block) => block.id)).size !== obj.blocks.length) return null;
    return obj.blocks as Block[];
  } catch { return null; }
}
