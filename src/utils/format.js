const nf = new Intl.NumberFormat('id-ID');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad = (n) => String(n).padStart(2, '0');

export const rupiah = (n) => 'Rp ' + nf.format(Math.round(Number(n) || 0));
export const angka = (n) => nf.format(Math.round(Number(n) * 100) / 100 || 0);

export function compactRupiah(n) {
  const v = Math.abs(n);
  if (v >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '')} jt`;
  if (v >= 1_000) return `${Math.round(n / 1_000)} rb`;
  return String(Math.round(n));
}

export const fmtTime = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const fmtShortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const fmtDate = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const fmtDateTime = (iso) => `${fmtDate(iso)} ${fmtTime(iso)}`;
export const fmtDayMonth = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

export const itemsText = (items) => items.map((i) => `${i.qty} ${i.name}`).join(', ');
export const digitsOnly = (s) => String(s || '').replace(/[^0-9]/g, '');
