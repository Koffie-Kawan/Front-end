import { useSyncExternalStore } from 'react';
import { SEED_BAHAN, SEED_MENU } from '../data/seed';

const SESSION_KEY = 'koffie-kawan:session';
const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');
const listeners = new Set();

const pad = (n) => String(n).padStart(2, '0');
export const codeFor = (date, seq) =>
  `TRX-${String(date.getFullYear()).slice(2)}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${String(seq).padStart(3, '0')}`;

let state = {
  version: 2,
  menu: SEED_MENU.map((x) => ({ ...x })),
  bahan: SEED_BAHAN.map((x) => ({ ...x })),
  orders: [],
  stockLogs: [],
  seq: 0,
  synced: false,
};

const emit = () => listeners.forEach((l) => l());

export const getState = () => state;
export function setState(updater) {
  state = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
  emit();
}
export const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useStore = () => useSyncExternalStore(subscribe, getState, getState);

function readStoredToken() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || parsed?.access_token || null;
  } catch {
    return null;
  }
}

/**
 * Tarik state terbaru dari backend Go + Gin.
 * Jika ada token (staff), tarik /api/v1/bootstrap; jika tidak (chatbot publik), tarik /api/v1/menus.
 */
export async function syncFromBackend(overrideToken) {
  const token = overrideToken !== undefined ? overrideToken : readStoredToken();
  try {
    if (token) {
      const res = await fetch(`${API_BASE}/bootstrap`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.success && json.data) {
          setState((s) => ({
            ...s,
            menu: json.data.menu || [],
            bahan: json.data.bahan || [],
            orders: json.data.orders || [],
            stockLogs: json.data.stockLogs || [],
            synced: true,
          }));
          return;
        }
      }
    }

    // Fallback publik untuk halaman /chatbot agar daftar menu tetap sinkron
    const menuRes = await fetch(`${API_BASE}/menus`);
    if (menuRes.ok) {
      const json = await menuRes.json();
      if (json?.success && Array.isArray(json.data)) {
        setState((s) => ({ ...s, menu: json.data, synced: true }));
      }
    }
  } catch {
    // Biarkan state sementara tetap tampil jika server belum siap
  }
}

export async function resetState() {
  const token = readStoredToken();
  if (!token) return;
  const res = await fetch(`${API_BASE}/reset-demo`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Gagal mereset data demo.');
  }
  if (json.data) {
    setState((s) => ({
      ...s,
      menu: json.data.menu || [],
      bahan: json.data.bahan || [],
      orders: json.data.orders || [],
      stockLogs: json.data.stockLogs || [],
      synced: true,
    }));
  }
}

if (typeof window !== 'undefined') {
  syncFromBackend();
}
