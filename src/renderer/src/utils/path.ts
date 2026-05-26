export function basename(path: string): string {
  if (!path) return '';
  const cleaned = path.replace(/[\\/]+$/, '');
  const lastSep = Math.max(cleaned.lastIndexOf('/'), cleaned.lastIndexOf('\\'));
  return lastSep === -1 ? cleaned : cleaned.slice(lastSep + 1);
}

export function dirname(path: string): string {
  if (!path) return '';
  const cleaned = path.replace(/[\\/]+$/, '');
  const lastSep = Math.max(cleaned.lastIndexOf('/'), cleaned.lastIndexOf('\\'));
  return lastSep === -1 ? '' : cleaned.slice(0, lastSep);
}
