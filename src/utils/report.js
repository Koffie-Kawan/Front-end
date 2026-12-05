import { addDays, endOfDay, mondayOf, startOfDay } from './dates';
import { fmtDayMonth } from './format';

export const METHODS = ['Tunai', 'QRIS', 'Transfer'];

/** Hitung ringkasan laporan dari daftar pesanan yang SUDAH DIBAYAR dalam rentang tanggal. */
export function buildReport(orders, from, to) {
  const paid = orders.filter((o) => o.paid && o.paidAt);
  const inRange = paid.filter((o) => {
    const t = new Date(o.paidAt);
    return (!from || t >= from) && (!to || t <= to);
  });
  inRange.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));

  const byMethod = Object.fromEntries(METHODS.map((m) => [m, 0]));
  let total = 0;
  inRange.forEach((o) => {
    total += o.total;
    byMethod[o.paymentMethod] = (byMethod[o.paymentMethod] || 0) + o.total;
  });

  // Rentang efektif untuk grafik
  let start = from;
  let end = to;
  if (inRange.length) {
    const times = inRange.map((o) => new Date(o.paidAt).getTime());
    if (!start) start = startOfDay(new Date(Math.min(...times)));
    if (!end) end = endOfDay(new Date(Math.max(...times)));
  }
  const series = inRange.length || (start && end) ? buildSeries(inRange, start, end) : { title: 'Pemasukan per hari', data: [] };

  // Menu terlaris
  const sold = new Map();
  inRange.forEach((o) => o.items.forEach((i) => sold.set(i.name, (sold.get(i.name) || 0) + i.qty)));
  const top = [...sold.entries()].map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 5);

  // Waktu ramai (per 2 jam)
  const hourCount = new Map();
  const hasTimeForEveryOrder = inRange.length > 0 && inRange.every((o) => o.timeAvailable !== false);
  if (hasTimeForEveryOrder) {
    inRange.forEach((o) => {
      const b = Math.floor(new Date(o.paidAt).getHours() / 2) * 2;
      hourCount.set(b, (hourCount.get(b) || 0) + 1);
    });
  }
  const hours = [];
  if (hasTimeForEveryOrder) {
    const keys = [...hourCount.keys()];
    const lo = Math.min(8, ...keys);
    const hi = Math.max(16, ...keys);
    for (let h = lo; h <= hi; h += 2) hours.push({ key: h, label: String(h).padStart(2, '0') + '.00', value: hourCount.get(h) || 0 });
  }
  const busiest = hours.length ? hours.reduce((a, b) => (b.value > a.value ? b : a)) : null;

  return { rows: inRange, total, byMethod, count: inRange.length, series, top, hours, busiest };
}

function buildSeries(rows, start, end) {
  const days = Math.round((startOfDay(end) - startOfDay(start)) / 86400000) + 1;

  if (days <= 1 && rows.every((o) => o.timeAvailable !== false)) {
    const map = new Map();
    rows.forEach((o) => {
      const h = new Date(o.paidAt).getHours();
      map.set(h, (map.get(h) || 0) + o.total);
    });
    const keys = [...map.keys()];
    const lo = Math.min(8, ...(keys.length ? keys : [8]));
    const hi = Math.max(17, ...(keys.length ? keys : [17]));
    const data = [];
    for (let h = lo; h <= hi; h++) data.push({ key: h, label: String(h).padStart(2, '0'), value: map.get(h) || 0, title: `${String(h).padStart(2, '0')}.00` });
    return { title: 'Pemasukan per jam', data };
  }

  if (days <= 31) {
    const map = new Map();
    rows.forEach((o) => {
      const k = startOfDay(new Date(o.paidAt)).getTime();
      map.set(k, (map.get(k) || 0) + o.total);
    });
    const data = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(startOfDay(start), i);
      data.push({ key: d.getTime(), label: String(d.getDate()), title: fmtDayMonth(d), value: map.get(d.getTime()) || 0 });
    }
    return { title: 'Pemasukan per hari', data };
  }

  const map = new Map();
  rows.forEach((o) => {
    const k = mondayOf(new Date(o.paidAt)).getTime();
    map.set(k, (map.get(k) || 0) + o.total);
  });
  const data = [];
  for (let d = mondayOf(start); d <= end; d = addDays(d, 7)) {
    data.push({ key: d.getTime(), label: fmtDayMonth(d), title: `Minggu ${fmtDayMonth(d)} – ${fmtDayMonth(addDays(d, 6))}`, value: map.get(d.getTime()) || 0 });
  }
  return { title: 'Pemasukan per minggu', data };
}

export function reportToCsv(report, menu = []) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const menuById = new Map(menu.map((item) => [item.id, item]));
  const lines = [[
    'No',
    'Tanggal',
    'ID Transaksi',
    'ID Menu',
    'Nama Menu',
    'Kategori',
    'Jumlah',
    'Harga Satuan (Rp)',
    'Total(Rp)',
    'Metode Pembayaran',
    'Yang Melayani',
  ].map(esc).join(',')];
  const orders = [...report.rows].sort((a, b) => {
    if (Number.isInteger(a.no) && Number.isInteger(b.no)) return a.no - b.no;
    if (Number.isInteger(a.no)) return -1;
    if (Number.isInteger(b.no)) return 1;
    return new Date(a.paidAt) - new Date(b.paidAt);
  });
  let no = 0;
  orders.forEach((order) => {
    const date = new Date(order.paidAt);
    const dateLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    order.items.forEach((item) => {
      no += 1;
      const menuItem = menuById.get(item.menuId);
      lines.push([
        no,
        dateLabel,
        order.code,
        item.menuCode || menuItem?.kode || '',
        item.name,
        item.category || menuItem?.kategori || '',
        item.qty,
        item.price,
        item.price * item.qty,
        order.paymentMethod,
        order.cashier || '',
      ].map(esc).join(','));
    });
  });
  return '﻿' + lines.join('\n');
}
