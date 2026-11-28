// Helpers for opening hours. Times are 24h "HH:MM" strings in Calgary time.
export function fmtTime(t) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function fmtRanges(open) {
  if (!open || open.length === 0) return 'Closed';
  return open.map(([a, b]) => `${fmtTime(a)} to ${fmtTime(b)}`).join(', ');
}
