# Koffie Kawan — Coffee Shop Management System

Aplikasi frontend React + Vite untuk operasional kedai kopi. Data disimpan secara lokal di browser (`localStorage`); aplikasi ini tidak menggunakan backend atau mengirim data ke layanan eksternal.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite. Untuk memeriksa produksi dan pengujian:

```bash
npm test
npm run build
npm run preview
```

## Akun demo

| Peran | Username | Email | Kata sandi |
| --- | --- | --- | --- |
| Pemilik | `owner` | `owner@koffiekawan.com` | `owner123` |
| Kasir | `kasir` | `kasir@koffiekawan.com` | `kasir123` |

Login menerima username atau email.

Pemilik mengakses dashboard, pesanan, menu, stok, resep, laporan, AI Business Assistant, dan pengaturan. Kasir mengakses dashboard, pesanan, menu, dan riwayat transaksi.

## Data dan stok

Data awal pada `src/data/initialData.js` mencakup 26 menu, 21 bahan baku, 112 baris resep, 50 transaksi, dan 17 baris rekap pemakaian dari file sumber. Record transaksi lama tetap menjadi data laporan dan tidak mengurangi stok awal.

Saldo stok dan batas minimum sengaja belum diisi karena file sumber tidak menyediakannya. Pemilik perlu melakukan stok opname dan mengatur kedua nilai tersebut sebelum pesanan dengan resep terkait dapat diselesaikan. Pesanan memvalidasi kecukupan bahan sebelum menyimpan transaksi; pemakaian dan riwayat pergerakan kemudian dicatat bersama transaksi.

Semua perubahan aplikasi disimpan di `localStorage` browser. Gunakan **Pengaturan → Reset data demo** untuk mengembalikan data ke kondisi sumber awal.

## Fitur

- POS dengan pencarian/kategori, keranjang, tunai/QRIS/transfer, perhitungan kembalian, validasi stok, dan nota browser-print.
- CRUD menu, bahan baku, dan resep; pergerakan stok serta status stok minimum.
- Laporan periode/metode pembayaran, detail transaksi, grafik, dan ekspor `.xlsx`.
- Ringkasan dashboard dan AI Business Assistant berbasis analisis deterministik dari data lokal.

AI Business Assistant adalah simulasi analisis lokal, bukan integrasi AI API.
