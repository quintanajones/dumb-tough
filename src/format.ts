const pad = (n: number) => String(n).padStart(2, '0');

/** MM/DD/YY, e.g. 12/20/26. */
export function formatDate(ms: number) {
  const d = new Date(ms);
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${pad(d.getFullYear() % 100)}`;
}

/** MM/DD/YY h:mm AM/PM, e.g. 12/20/26 9:05 AM. */
export function formatDateTime(ms: number) {
  const d = new Date(ms);
  const h = d.getHours();
  return `${formatDate(ms)} ${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Members in alphabetical order by name (case-insensitive, numbers in natural order). */
export function byName<T extends { name: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
}
