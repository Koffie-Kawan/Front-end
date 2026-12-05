/**
 * REST API client terhubung langsung ke Go + Gin Core Backend (/api/v1).
 * Semua fungsi mempertahankan nama & bentuk data yang sama dan melempar Error(message) berbahasa Indonesia.
 */
import { resetState, syncFromBackend } from './store';

const SESSION_KEY = 'koffie-kawan:session';
const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

export const PAYMENT_METHODS = ['Tunai', 'QRIS', 'Transfer'];

function getToken() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || parsed?.access_token || null;
  } catch {
    return null;
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server backend. Pastikan server Go berjalan.');
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Permintaan gagal (${res.status}).`);
  }
  return json.data;
}

/* ---------------- Auth ---------------- */
export async function login(username, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    auth: false,
    body: { username: String(username || '').trim(), password },
  });
  const token = data.access_token || data.token;
  return {
    token,
    user: {
      id: data.user.id,
      username: data.user.username || data.user.email,
      role: data.user.role,
      name: data.user.name,
    },
  };
}

/* ---------------- Menu ---------------- */
export async function saveMenu({ id, nama, harga, kategori, foto }) {
  nama = String(nama || '').trim();
  const price = Number(harga);
  if (!nama) throw new Error('Nama menu wajib diisi.');
  if (!Number.isFinite(price) || price <= 0) throw new Error('Harga harus berupa angka lebih dari 0.');
  const payload = { nama, harga: Number(harga), kategori };
  if (foto !== undefined) payload.foto = foto;

  const data = id
    ? await request(`/menus/${id}`, { method: 'PUT', body: payload })
    : await request('/menus', { method: 'POST', body: payload });

  await syncFromBackend();
  return data;
}

export async function toggleMenu(id) {
  const data = await request(`/menus/${id}/toggle`, { method: 'PATCH' });
  await syncFromBackend();
  return data;
}

/* ---------------- Pesanan ---------------- */
export async function createOrder({
  source = 'Kasir',
  customer = '',
  items,
  pay = false,
  paymentMethod = null,
  cashReceived = null,
  cashier = 'Kasir',
  replaceId = null,
  status,
}) {
  const data = await request('/orders', {
    method: 'POST',
    body: {
      source,
      customer,
      items,
      pay: !!pay,
      paymentMethod: paymentMethod || null,
      cashReceived: cashReceived != null && cashReceived !== '' ? Number(cashReceived) : null,
      cashier,
      replaceId: replaceId || null,
      status: status || '',
    },
  });
  await syncFromBackend();
  return data;
}

export async function payOrder(id, { paymentMethod, cashReceived, cashier = 'Kasir' }) {
  const data = await request(`/orders/${id}/pay`, {
    method: 'POST',
    body: {
      paymentMethod,
      cashReceived: cashReceived != null && cashReceived !== '' ? Number(cashReceived) : null,
      cashier,
    },
  });
  await syncFromBackend();
  return data;
}

export async function setOrderStatus(id, status) {
  await request(`/orders/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
  await syncFromBackend();
}

export async function createChatbotOrder({ customer = '', items, paymentMethod }) {
  const data = await request('/orders/chatbot', {
    method: 'POST',
    auth: false,
    body: { customer, items, paymentMethod },
  });
  await syncFromBackend();
  return data;
}

export async function createUnrecognizedChatOrder(rawText) {
  const data = await request('/orders/chatbot/unrecognized', {
    method: 'POST',
    auth: false,
    body: { rawText: String(rawText || '').slice(0, 300) },
  });
  await syncFromBackend();
  return data;
}

/* ---------------- Stok & Bahan ---------------- */
export async function stockIn({ bahanId, qty, note = '' }) {
  if (!bahanId) throw new Error('Pilih bahan dulu.');
  const amount = Number(qty);
  if (!(amount > 0) || !Number.isFinite(amount)) throw new Error('Jumlah harus lebih dari 0.');
  await request(`/bahan/${bahanId}/in`, {
    method: 'POST',
    body: { qty: amount, note },
  });
  await syncFromBackend();
}

export async function createBahanWithStock({
  nama,
  kategori,
  satuan,
  satuanResep = '',
  isiPerSatuan = '',
  hargaBeli = '',
  qty,
  min = 0,
  expired = '',
  note = '',
}) {
  const amount = Number(String(qty).replace(',', '.'));
  const minimum = Number(String(min).replace(',', '.'));
  if (!(amount > 0) || !Number.isFinite(amount)) throw new Error('Jumlah harus lebih dari 0.');
  if (!Number.isFinite(minimum) || minimum < 0) throw new Error('Batas minimum tidak valid.');
  await request('/bahan', {
    method: 'POST',
    body: {
      nama,
      kategori,
      satuan,
      satuanResep,
      isiPerSatuan: isiPerSatuan === '' ? null : Number(String(isiPerSatuan).replace(',', '.')),
      hargaBeli: hargaBeli === '' ? null : Number(String(hargaBeli).replace(',', '.')),
      qty: amount,
      min: minimum,
      expired: String(expired || ''),
      note,
    },
  });
  await syncFromBackend();
}

export async function stockOut({ bahanId, qty, note = '' }) {
  if (!bahanId) throw new Error('Pilih bahan dulu.');
  await request(`/bahan/${bahanId}/out`, {
    method: 'POST',
    body: { qty: Number(qty), note },
  });
  await syncFromBackend();
}

export async function updateBahan(id, { stok, min, expired = '' }) {
  await request(`/bahan/${id}`, {
    method: 'PUT',
    body: {
      stok: Number(stok),
      min: Number(min),
      expired: String(expired || ''),
    },
  });
  await syncFromBackend();
}

export const resetDemoData = () => resetState();
