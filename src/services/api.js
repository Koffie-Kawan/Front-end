/**
 * "Backend palsu" berbasis localStorage supaya frontend bisa dijalankan & didemokan tanpa server.
 *
 * Saat backend Express + MySQL siap, ganti isi fungsi-fungsi di file ini dengan pemanggilan REST
 * (fetch/axios) dengan NAMA FUNGSI & BENTUK DATA yang sama. Halaman-halaman tidak perlu diubah banyak.
 * Semua fungsi melempar `Error(message)` berbahasa Indonesia saat validasi gagal.
 */
import { recipeFor } from '../data/recipes';
import { codeFor, getState, resetState, setState } from './store';

const round3 = (n) => Math.round(n * 1000) / 1000;
const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const PAYMENT_METHODS = ['Tunai', 'QRIS', 'Transfer'];

/* ---------------- Auth ---------------- */
const USERS = [
  { username: 'pemilik', password: 'pemilik123', role: 'pemilik', name: 'Pemilik' },
  { username: 'kasir', password: 'kasir123', role: 'kasir', name: 'Kasir' },
];
export async function login(username, password) {
  const u = USERS.find((x) => x.username === String(username).trim().toLowerCase());
  if (!u || u.password !== password) throw new Error('Username atau password salah.');
  return { token: `mock-${u.role}`, user: { username: u.username, role: u.role, name: u.name } };
}

/* ---------------- Stok (helper internal) ---------------- */
function consumption(items, menu) {
  const need = {};
  items.forEach((i) => {
    const m = menu.find((x) => x.id === i.menuId);
    const r = recipeFor(m ? m.nama : i.name);
    Object.entries(r).forEach(([bid, per]) => {
      need[bid] = round3((need[bid] || 0) + per * i.qty);
    });
  });
  return need;
}

function checkStock(items, state) {
  const need = consumption(items, state.menu);
  const short = [];
  Object.entries(need).forEach(([bid, qty]) => {
    const b = state.bahan.find((x) => x.id === bid);
    if (b && b.stok + 1e-9 < qty) short.push(`${b.nama} (butuh ${qty} ${b.satuan}, tersisa ${b.stok})`);
  });
  return { need, short };
}

/* ---------------- Menu ---------------- */
export async function saveMenu({ id, nama, harga, kategori, foto }) {
  nama = String(nama || '').trim();
  const price = Number(harga);
  if (!nama) throw new Error('Nama menu wajib diisi.');
  if (!Number.isFinite(price) || price <= 0) throw new Error('Harga harus berupa angka lebih dari 0.');
  const dup = getState().menu.find((m) => m.nama.toLowerCase() === nama.toLowerCase() && m.id !== id);
  if (dup) throw new Error(`Menu "${dup.nama}" sudah ada.`);
  setState((s) => {
    if (id) return { ...s, menu: s.menu.map((m) => (m.id === id ? { ...m, nama, harga: price, kategori, foto: foto === undefined ? m.foto : foto } : m)) };
    return { ...s, menu: [...s.menu, { id: uid('m'), nama, harga: price, kategori, grup: 'Minuman', aktif: true, foto: foto || null }] };
  });
}
export async function toggleMenu(id) {
  setState((s) => ({ ...s, menu: s.menu.map((m) => (m.id === id ? { ...m, aktif: !m.aktif } : m)) }));
}

/* ---------------- Pesanan ---------------- */
function normalizeItems(items) {
  const merged = new Map();
  (items || []).forEach((i) => {
    const qty = Math.floor(Number(i.qty));
    if (!qty || qty < 1) return;
    const cur = merged.get(i.menuId);
    merged.set(i.menuId, { menuId: i.menuId, name: i.name, price: Number(i.price), qty: (cur ? cur.qty : 0) + qty });
  });
  return [...merged.values()];
}

function validatePayment({ paymentMethod, total, cashReceived }) {
  if (!paymentMethod) throw new Error('Pilih metode bayar dulu.');
  if (!PAYMENT_METHODS.includes(paymentMethod)) throw new Error('Metode bayar tidak dikenal.');
  if (paymentMethod === 'Tunai') {
    const cash = Number(cashReceived);
    if (!cash) throw new Error('Isi uang yang diterima.');
    if (cash < total) throw new Error('Uang yang diterima kurang dari total.');
  }
}

/** Buat pesanan baru. `pay: true` -> langsung dibayar (stok berkurang). `replaceId` -> melengkapi pesanan chatbot yang tidak dipahami. */
export async function createOrder({ source = 'Kasir', customer = '', items, pay = false, paymentMethod = null, cashReceived = null, cashier = 'Kasir', replaceId = null, status }) {
  const clean = normalizeItems(items);
  if (!clean.length) throw new Error('Pesanan masih kosong. Tambahkan minimal 1 menu.');
  const total = clean.reduce((a, i) => a + i.price * i.qty, 0);
  if (pay) validatePayment({ paymentMethod, total, cashReceived });
  else if (paymentMethod && !PAYMENT_METHODS.includes(paymentMethod)) throw new Error('Metode bayar tidak dikenal.');

  const s0 = getState();
  if (pay) {
    const { short } = checkStock(clean, s0);
    if (short.length) throw new Error(`Stok tidak cukup: ${short.join('; ')}. Catat stok masuk dulu.`);
  }

  const now = new Date();
  let created;
  setState((s) => {
    const need = pay ? consumption(clean, s.menu) : {};
    const seq = replaceId ? null : s.seq + 1;
    const base = {
      customer: String(customer || '').trim(),
      items: clean,
      total,
      paymentMethod: paymentMethod || null,
      paid: !!pay,
      paidAt: pay ? now.toISOString() : null,
      cashReceived: pay && paymentMethod === 'Tunai' ? Number(cashReceived) : null,
      change: pay && paymentMethod === 'Tunai' ? Number(cashReceived) - total : 0,
      status: status || (pay ? 'diproses' : 'baru'),
      stockApplied: !!pay,
      cashier,
    };
    let orders;
    if (replaceId) {
      orders = s.orders.map((o) => {
        if (o.id !== replaceId) return o;
        created = { ...o, ...base, status: status || 'diproses', source: o.source };
        return created;
      });
    } else {
      created = { id: uid('o'), code: codeFor(now, seq), createdAt: now.toISOString(), source, ...base };
      orders = [...s.orders, created];
    }
    const bahan = pay
      ? s.bahan.map((b) => (need[b.id] ? { ...b, stok: round3(b.stok - need[b.id]) } : b))
      : s.bahan;
    const logs = pay
      ? [
          ...Object.entries(need).map(([bid, qty]) => ({ id: uid('l'), at: now.toISOString(), bahanId: bid, type: 'keluar', qty, note: `Pesanan ${created.code}` })),
          ...s.stockLogs,
        ]
      : s.stockLogs;
    return { ...s, seq: seq ?? s.seq, orders, bahan, stockLogs: logs };
  });
  return created;
}

/** Catat pembayaran untuk pesanan yang belum dibayar. */
export async function payOrder(id, { paymentMethod, cashReceived, cashier = 'Kasir' }) {
  const s0 = getState();
  const o = s0.orders.find((x) => x.id === id);
  if (!o) throw new Error('Pesanan tidak ditemukan.');
  if (o.paid) throw new Error('Pesanan ini sudah dibayar.');
  if (!o.items.length) throw new Error('Pesanan belum berisi menu. Gunakan "Input manual".');
  validatePayment({ paymentMethod, total: o.total, cashReceived });
  const { short } = checkStock(o.items, s0);
  if (short.length) throw new Error(`Stok tidak cukup: ${short.join('; ')}. Catat stok masuk dulu.`);

  const now = new Date();
  let updated;
  setState((s) => {
    const need = consumption(o.items, s.menu);
    updated = {
      ...o,
      paid: true,
      paidAt: now.toISOString(),
      paymentMethod,
      cashReceived: paymentMethod === 'Tunai' ? Number(cashReceived) : null,
      change: paymentMethod === 'Tunai' ? Number(cashReceived) - o.total : 0,
      stockApplied: true,
      cashier,
    };
    return {
      ...s,
      orders: s.orders.map((x) => (x.id === id ? updated : x)),
      bahan: s.bahan.map((b) => (need[b.id] ? { ...b, stok: round3(b.stok - need[b.id]) } : b)),
      stockLogs: [
        ...Object.entries(need).map(([bid, qty]) => ({ id: uid('l'), at: now.toISOString(), bahanId: bid, type: 'keluar', qty, note: `Pesanan ${o.code}` })),
        ...s.stockLogs,
      ],
    };
  });
  return updated;
}

export async function setOrderStatus(id, status) {
  setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
}

/** Pesanan dari chatbot (pelanggan). Belum dibayar; kasir yang mencatat pembayaran. */
export async function createChatbotOrder({ customer = '', items, paymentMethod }) {
  const clean = normalizeItems(items);
  if (!clean.length) throw new Error('Pesanan masih kosong.');
  if (!paymentMethod) throw new Error('Pilih metode bayar dulu.');
  return createOrder({ source: 'Chatbot', customer, items: clean, pay: false, paymentMethod, status: 'baru' });
}
export async function createUnrecognizedChatOrder(rawText) {
  const now = new Date();
  let created;
  setState((s) => {
    const seq = s.seq + 1;
    created = { id: uid('o'), code: codeFor(now, seq), createdAt: now.toISOString(), source: 'Chatbot', customer: '', items: [], total: 0, paymentMethod: null, paid: false, paidAt: null, cashReceived: null, change: 0, status: 'perlu_manual', stockApplied: false, rawText: String(rawText || '').slice(0, 300), cashier: '' };
    return { ...s, seq, orders: [...s.orders, created] };
  });
  return created;
}

/* ---------------- Stok ---------------- */
export async function stockIn({ bahanId, qty, note = '' }) {
  qty = Number(qty);
  if (!bahanId) throw new Error('Pilih bahan dulu.');
  if (!(qty > 0)) throw new Error('Jumlah harus lebih dari 0.');
  applyStock(bahanId, qty, 'masuk', note || 'Belanja bahan');
}
export async function createBahanWithStock({ nama, kategori, satuan, qty, min = 0, expired = '', note = '' }) {
  nama = String(nama || '').trim();
  kategori = String(kategori || '').trim();
  satuan = String(satuan || '').trim();
  qty = Number(qty);
  min = Number(min);
  if (!nama) throw new Error('Nama bahan wajib diisi.');
  if (!kategori) throw new Error('Kategori bahan wajib diisi.');
  if (!satuan) throw new Error('Satuan bahan wajib diisi.');
  if (!(qty > 0) || !Number.isFinite(qty)) throw new Error('Jumlah harus lebih dari 0.');
  if (!Number.isFinite(min) || min < 0) throw new Error('Batas minimum tidak valid.');

  const now = new Date().toISOString();
  const id = uid('b');
  setState((s) => {
    if (s.bahan.some((b) => b.nama.trim().toLowerCase() === nama.toLowerCase())) {
      throw new Error('Bahan dengan nama tersebut sudah ada. Pilih bahan yang tersedia.');
    }
    const nextCode = Math.max(0, ...s.bahan.map((b, index) => {
      const match = String(b.kode || '').match(/^BHN-(\d+)$/);
      return match ? Number(match[1]) : index + 1;
    })) + 1;
    return {
      ...s,
      bahan: [...s.bahan, { id, kode: `BHN-${String(nextCode).padStart(3, '0')}`, nama, kategori, satuan, expired: String(expired || ''), stok: round3(qty), min: round3(min), prediksi: 0 }],
      stockLogs: [{ id: uid('l'), at: now, bahanId: id, type: 'masuk', qty: round3(qty), note: note || 'Stok awal bahan baru' }, ...s.stockLogs],
    };
  });
}
export async function stockOut({ bahanId, qty, note = '' }) {
  qty = Number(qty);
  if (!bahanId) throw new Error('Pilih bahan dulu.');
  if (!(qty > 0)) throw new Error('Jumlah harus lebih dari 0.');
  const b = getState().bahan.find((x) => x.id === bahanId);
  if (b && qty > b.stok) throw new Error(`Stok ${b.nama} hanya ${b.stok} ${b.satuan}.`);
  applyStock(bahanId, -qty, 'keluar', note || 'Stok keluar manual');
}
function applyStock(bahanId, delta, type, note) {
  const now = new Date().toISOString();
  setState((s) => ({
    ...s,
    bahan: s.bahan.map((b) => (b.id === bahanId ? { ...b, stok: round3(b.stok + delta) } : b)),
    stockLogs: [{ id: uid('l'), at: now, bahanId, type, qty: Math.abs(delta), note }, ...s.stockLogs],
  }));
}
export async function updateBahan(id, { stok, min, expired = '' }) {
  stok = Number(stok);
  min = Number(min);
  if (!Number.isFinite(stok) || stok < 0) throw new Error('Stok tidak boleh kosong atau negatif.');
  if (!Number.isFinite(min) || min < 0) throw new Error('Batas minimum tidak valid.');
  const old = getState().bahan.find((b) => b.id === id);
  setState((s) => ({
    ...s,
    bahan: s.bahan.map((b) => (b.id === id ? { ...b, stok, min, expired: String(expired || '') } : b)),
    stockLogs:
      old && old.stok !== stok
        ? [{ id: uid('l'), at: new Date().toISOString(), bahanId: id, type: 'koreksi', qty: stok, note: `Koreksi stok (sebelumnya ${old.stok})` }, ...s.stockLogs]
        : s.stockLogs,
  }));
}

export const resetDemoData = () => resetState();
