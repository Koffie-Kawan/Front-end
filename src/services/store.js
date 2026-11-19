import { useSyncExternalStore } from 'react';
import { SEED_BAHAN, SEED_MENU, SEED_TRANSAKSI } from '../data/seed';

const KEY = 'koffie-kawan:data';
const VERSION = 1;
const listeners = new Set();

const pad = (n) => String(n).padStart(2, '0');
export const codeFor = (date, seq) =>
  `TRX-${String(date.getFullYear()).slice(2)}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${String(seq).padStart(3, '0')}`;

function buildSeedState() {
  const orders = SEED_TRANSAKSI.map((t, idx) => {
    const [menuId, name, price, qty] = t.item;
    return {
      id: `o${t.seq}`,
      code: t.code,
      createdAt: t.createdAt,
      paidAt: t.createdAt,
      source: 'Kasir',
      customer: '',
      items: [{ menuId, name, price, qty }],
      total: price * qty,
      paymentMethod: t.metode,
      paid: true,
      cashReceived: t.metode === 'Tunai' ? price * qty : null,
      change: 0,
      status: 'selesai',
      stockApplied: true,
      cashier: 'Kasir',
      idx,
    };
  });

  // Beberapa pesanan hari ini supaya halaman Pesanan & Laporan "Hari ini" tidak kosong saat pertama dibuka.
  const now = new Date();
  const at = (h, m) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).toISOString();
  const nowHM = now.getHours() * 60 + now.getMinutes();
  const t = (h, m) => (h * 60 + m <= nowHM ? at(h, m) : at(Math.max(0, now.getHours() - 1), 5));
  let seq = SEED_TRANSAKSI.length;
  const mk = (partial) => {
    seq += 1;
    return {
      id: `o${seq}`,
      code: codeFor(now, seq),
      customer: '',
      cashier: 'Kasir',
      stockApplied: partial.paid,
      cashReceived: null,
      change: 0,
      ...partial,
    };
  };
  const m = (id) => SEED_MENU.find((x) => x.id === id);
  const it = (id, qty) => ({ menuId: id, name: m(id).nama, price: m(id).harga, qty });
  orders.push(
    mk({ createdAt: t(9, 50), source: 'Chatbot', items: [], total: 0, paymentMethod: null, paid: false, paidAt: null, status: 'perlu_manual', rawText: 'kopi susu yg biasa 2 sama minuman yg ijo itu' }),
    mk({ createdAt: t(10, 15), paidAt: t(10, 15), source: 'Kasir', items: [it('m18', 1)], total: 21000, paymentMethod: 'Tunai', cashReceived: 50000, change: 29000, paid: true, status: 'selesai' }),
    mk({ createdAt: t(10, 42), paidAt: t(10, 42), source: 'Kasir', items: [it('m2', 2)], total: 42000, paymentMethod: 'QRIS', paid: true, status: 'diproses' }),
    mk({ createdAt: t(10, 58), source: 'Chatbot', customer: 'Rani', items: [it('m16', 1), it('m4', 1)], total: 44000, paymentMethod: 'QRIS', paid: false, paidAt: null, status: 'baru' }),
  );

  return {
    version: VERSION,
    menu: SEED_MENU.map((x) => ({ ...x })),
    bahan: SEED_BAHAN.map((x) => ({ ...x })),
    orders,
    stockLogs: [],
    seq,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === VERSION) return s;
    }
  } catch {
    /* abaikan: pakai data seed */
  }
  return buildSeedState();
}

let state = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* penyimpanan penuh / diblokir: aplikasi tetap jalan di memori */
  }
}
const emit = () => listeners.forEach((l) => l());

export const getState = () => state;
export function setState(updater) {
  state = updater(state);
  persist();
  emit();
}
export function resetState() {
  state = buildSeedState();
  persist();
  emit();
}
export const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, getState, getState);

// Sinkron antar tab (mis. chatbot di tab lain -> daftar pesanan kasir)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  });
}
