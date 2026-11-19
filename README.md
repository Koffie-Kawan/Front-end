# Koffie Kawan — Frontend (A26-CS020)

Aplikasi web responsif (desktop & HP) untuk Pemilik dan Kasir Koffie Kawan: kasir, pesanan, nota cetak, stok bahan, laporan keuangan, kelola menu, dan web chat pemesanan.
Stack: React 18 + Vite + React Router. Tanpa library UI/chart tambahan.

## Menjalankan
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

## Akun demo
| Peran | Username | Password |
|---|---|---|
| Pemilik | `pemilik` | `pemilik123` |
| Kasir | `kasir` | `kasir123` |

- Kasir: Kasir, Pesanan, Stok. Pemilik: semua + Laporan Keuangan + Kelola Menu.
- Chatbot pelanggan (tanpa login): `/chatbot`.

## Data
`src/data/seed.js` dibuat dari `DATA_CAPSTONE_DICODING.xlsx`: 26 menu, 6 bahan baku, 50 transaksi (Sep–Okt 2026, total Rp1.384.000).
Yang **tidak ada di Excel dan berupa data contoh**: stok awal, batas minimum, perkiraan kebutuhan minggu depan, jam transaksi, takaran resep per menu (`src/data/recipes.js`), dan kategori Kopi/Non-Kopi.
Data tersimpan di `localStorage` browser. Reset: Kelola Menu → "Reset data demo".

## Menyambung ke backend
Semua akses data lewat `src/services/api.js` (saat ini mock localStorage). Ganti isinya dengan pemanggilan REST ke Express/MySQL dengan nama fungsi dan bentuk data yang sama; JWT bisa disimpan di `AuthContext`. Chatbot: `src/utils/chatParser.js` (aturan kata kunci) dapat diganti pemanggilan API chatbot dengan keluaran `{items, ambiguous, unknown}`.

## Deploy Vercel
Import repo → framework Vite. `vercel.json` sudah menangani routing SPA.
