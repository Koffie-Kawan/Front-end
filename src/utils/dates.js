export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
export const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const mondayOf = (d) => {
  const x = startOfDay(d);
  const dow = (x.getDay() + 6) % 7; // Senin = 0
  return addDays(x, -dow);
};
export const toInputDate = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const fromInputDate = (s) => {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function presetRange(preset, now = new Date()) {
  if (preset === 'hari') return { from: startOfDay(now), to: endOfDay(now) };
  if (preset === 'minggu') {
    const m = mondayOf(now);
    return { from: m, to: endOfDay(addDays(m, 6)) };
  }
  if (preset === 'bulan') {
    return {
      from: new Date(now.getFullYear(), now.getMonth(), 1),
      to: endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
    };
  }
  return { from: null, to: null }; // semua
}
