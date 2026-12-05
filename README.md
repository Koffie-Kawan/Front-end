# Koffie Kawan — Frontend (A26-CS020)

Aplikasi web responsif (desktop & HP) untuk Pemilik dan Kasir Koffie Kawan: kasir, pesanan, nota cetak, stok bahan, laporan keuangan, kelola menu, dan Chat internal untuk Pemilik.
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

- Kasir: Kasir, Pesanan, Stok. Pemilik: semua + Laporan Keuangan + Kelola Menu + Chat.
- Chat (`/chatbot`) memerlukan login Pemilik dan membantu mengecek omzet, menu terlaris, serta stok bahan dari data operasional.

## Data
`src/data/seed.js` mengikuti `DATA_DUMMY_CAPSTONE_dengan resep.xlsx`: 26 menu, 21 bahan baku, 112 baris resep, dan 50 transaksi (Sep–Okt 2026). Tabel menu, bahan baku, resep, transaksi, dan rekap pemakaian memakai kolom dari lembar Excel terkait.
Stok awal, batas minimum, dan tanggal expired **tidak tersedia di Excel**, sehingga tetap menjadi data operasional contoh aplikasi.
Data tersimpan di `localStorage` browser. Reset: Kelola Menu → "Reset data demo".

## Menyambung ke backend
Semua akses data lewat `src/services/api.js` (saat ini mock localStorage). Ganti isinya dengan pemanggilan REST ke Express/MySQL dengan nama fungsi dan bentuk data yang sama; JWT bisa disimpan di `AuthContext`. Chat saat ini merangkum data transaksi dan stok yang tersedia di aplikasi.

## Deploy Vercel
Import repo → framework Vite. `vercel.json` sudah menangani routing SPA.
