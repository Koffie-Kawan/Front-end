// Dibuat otomatis dari DATA_CAPSTONE_DICODING.xlsx (Data Menu, Data Bahan Baku, Data Transaksi).
// Catatan: stok awal, batas minimum, prediksi, dan jam transaksi adalah DATA CONTOH (tidak ada di Excel).
export const SEED_MENU = [
  {
    "id": "m1",
    "nama": "Kopi Susu Kawan",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m2",
    "nama": "Kopi Susu Jawa",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m3",
    "nama": "Kopi Susu Pisang",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m4",
    "nama": "Yakult",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 23000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m5",
    "nama": "Mango Yakult",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 23000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m6",
    "nama": "Lychee Yakult",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 23000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m7",
    "nama": "Kiwi Yakult",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 23000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m8",
    "nama": "Choco Banana",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m9",
    "nama": "Choco Hazelnut",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m10",
    "nama": "Choco Origin",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m11",
    "nama": "Chococinno",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m12",
    "nama": "Choco Pandan",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m13",
    "nama": "Redvelvet",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m14",
    "nama": "Matcha",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m15",
    "nama": "Strawberry",
    "kategori": "Non-Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m16",
    "nama": "Americano",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m17",
    "nama": "Long Black",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m18",
    "nama": "Cappuccino",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m19",
    "nama": "Coffee Latte",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 21000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m20",
    "nama": "Caramel",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m21",
    "nama": "Pandan",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m22",
    "nama": "Hazelnut",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m23",
    "nama": "Vanilla",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m24",
    "nama": "Butterscotch",
    "kategori": "Kopi",
    "grup": "Minuman",
    "harga": 24000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m25",
    "nama": "Extra Espresso",
    "kategori": "Add-on",
    "grup": "Add-on",
    "harga": 4000,
    "aktif": true,
    "foto": null
  },
  {
    "id": "m26",
    "nama": "Extra Sirup",
    "kategori": "Add-on",
    "grup": "Add-on",
    "harga": 6000,
    "aktif": true,
    "foto": null
  }
];

export const SEED_BAHAN = [
  {
    "id": "b1",
    "nama": "Sirup",
    "kategori": "Pemanis/Perasa",
    "satuan": "Botol",
    "stok": 2,
    "min": 3,
    "prediksi": 4
  },
  {
    "id": "b2",
    "nama": "Susu UHT",
    "kategori": "Produk Susu",
    "satuan": "Kotak",
    "stok": 4,
    "min": 5,
    "prediksi": 8
  },
  {
    "id": "b3",
    "nama": "Susu Kental Manis (SKM)",
    "kategori": "Produk Susu",
    "satuan": "Kaleng",
    "stok": 6,
    "min": 3,
    "prediksi": 3
  },
  {
    "id": "b4",
    "nama": "Gula Aren",
    "kategori": "Pemanis",
    "satuan": "Kg",
    "stok": 2,
    "min": 1,
    "prediksi": 2
  },
  {
    "id": "b5",
    "nama": "Gula Pasir",
    "kategori": "Pemanis",
    "satuan": "Kg",
    "stok": 5,
    "min": 2,
    "prediksi": 2
  },
  {
    "id": "b6",
    "nama": "Biji Kopi",
    "kategori": "Kopi",
    "satuan": "Kg",
    "stok": 4,
    "min": 2,
    "prediksi": 3
  }
];

export const SEED_TRANSAKSI = [{"code": "TRX-260901-001", "seq": 1, "createdAt": "2026-09-01T14:13:00", "item": ["m21", "Pandan", 24000, 2], "metode": "Tunai"}, {"code": "TRX-260901-002", "seq": 2, "createdAt": "2026-09-01T12:26:00", "item": ["m18", "Cappuccino", 21000, 2], "metode": "Tunai"}, {"code": "TRX-260902-003", "seq": 3, "createdAt": "2026-09-02T10:39:00", "item": ["m8", "Choco Banana", 24000, 1], "metode": "QRIS"}, {"code": "TRX-260902-004", "seq": 4, "createdAt": "2026-09-02T15:52:00", "item": ["m17", "Long Black", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260904-005", "seq": 5, "createdAt": "2026-09-04T12:05:00", "item": ["m2", "Kopi Susu Jawa", 21000, 2], "metode": "Tunai"}, {"code": "TRX-260904-006", "seq": 6, "createdAt": "2026-09-04T10:18:00", "item": ["m18", "Cappuccino", 21000, 2], "metode": "QRIS"}, {"code": "TRX-260904-007", "seq": 7, "createdAt": "2026-09-04T16:31:00", "item": ["m23", "Vanilla", 24000, 1], "metode": "QRIS"}, {"code": "TRX-260905-008", "seq": 8, "createdAt": "2026-09-05T13:44:00", "item": ["m8", "Choco Banana", 24000, 1], "metode": "Tunai"}, {"code": "TRX-260907-009", "seq": 9, "createdAt": "2026-09-07T11:57:00", "item": ["m6", "Lychee Yakult", 23000, 1], "metode": "QRIS"}, {"code": "TRX-260908-010", "seq": 10, "createdAt": "2026-09-08T09:10:00", "item": ["m2", "Kopi Susu Jawa", 21000, 1], "metode": "Transfer"}, {"code": "TRX-260909-011", "seq": 11, "createdAt": "2026-09-09T14:23:00", "item": ["m2", "Kopi Susu Jawa", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260909-012", "seq": 12, "createdAt": "2026-09-09T12:36:00", "item": ["m5", "Mango Yakult", 23000, 1], "metode": "QRIS"}, {"code": "TRX-260909-013", "seq": 13, "createdAt": "2026-09-09T10:49:00", "item": ["m17", "Long Black", 21000, 2], "metode": "QRIS"}, {"code": "TRX-260911-014", "seq": 14, "createdAt": "2026-09-11T15:02:00", "item": ["m19", "Coffee Latte", 21000, 2], "metode": "QRIS"}, {"code": "TRX-260912-015", "seq": 15, "createdAt": "2026-09-12T12:15:00", "item": ["m16", "Americano", 21000, 2], "metode": "QRIS"}, {"code": "TRX-260917-016", "seq": 16, "createdAt": "2026-09-17T10:28:00", "item": ["m21", "Pandan", 24000, 1], "metode": "QRIS"}, {"code": "TRX-260919-017", "seq": 17, "createdAt": "2026-09-19T16:41:00", "item": ["m16", "Americano", 21000, 2], "metode": "QRIS"}, {"code": "TRX-260920-018", "seq": 18, "createdAt": "2026-09-20T13:54:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260920-019", "seq": 19, "createdAt": "2026-09-20T11:07:00", "item": ["m1", "Kopi Susu Kawan", 21000, 1], "metode": "Tunai"}, {"code": "TRX-260920-020", "seq": 20, "createdAt": "2026-09-20T09:20:00", "item": ["m17", "Long Black", 21000, 1], "metode": "Transfer"}, {"code": "TRX-260922-021", "seq": 21, "createdAt": "2026-09-22T14:33:00", "item": ["m7", "Kiwi Yakult", 23000, 1], "metode": "Transfer"}, {"code": "TRX-260924-022", "seq": 22, "createdAt": "2026-09-24T12:46:00", "item": ["m16", "Americano", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260926-023", "seq": 23, "createdAt": "2026-09-26T10:59:00", "item": ["m18", "Cappuccino", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260926-024", "seq": 24, "createdAt": "2026-09-26T15:12:00", "item": ["m5", "Mango Yakult", 23000, 2], "metode": "QRIS"}, {"code": "TRX-260928-025", "seq": 25, "createdAt": "2026-09-28T12:25:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "QRIS"}, {"code": "TRX-260930-026", "seq": 26, "createdAt": "2026-09-30T10:38:00", "item": ["m14", "Matcha", 24000, 1], "metode": "QRIS"}, {"code": "TRX-261002-027", "seq": 27, "createdAt": "2026-10-02T16:51:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "Tunai"}, {"code": "TRX-261002-028", "seq": 28, "createdAt": "2026-10-02T13:04:00", "item": ["m8", "Choco Banana", 24000, 1], "metode": "QRIS"}, {"code": "TRX-261003-029", "seq": 29, "createdAt": "2026-10-03T11:17:00", "item": ["m20", "Caramel", 24000, 1], "metode": "Transfer"}, {"code": "TRX-261003-030", "seq": 30, "createdAt": "2026-10-03T09:30:00", "item": ["m23", "Vanilla", 24000, 1], "metode": "QRIS"}, {"code": "TRX-261006-031", "seq": 31, "createdAt": "2026-10-06T14:43:00", "item": ["m12", "Choco Pandan", 24000, 1], "metode": "QRIS"}, {"code": "TRX-261009-032", "seq": 32, "createdAt": "2026-10-09T12:56:00", "item": ["m17", "Long Black", 21000, 1], "metode": "Tunai"}, {"code": "TRX-261011-033", "seq": 33, "createdAt": "2026-10-11T10:09:00", "item": ["m18", "Cappuccino", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261012-034", "seq": 34, "createdAt": "2026-10-12T15:22:00", "item": ["m2", "Kopi Susu Jawa", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261014-035", "seq": 35, "createdAt": "2026-10-14T12:35:00", "item": ["m17", "Long Black", 21000, 1], "metode": "Tunai"}, {"code": "TRX-261014-036", "seq": 36, "createdAt": "2026-10-14T10:48:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261014-037", "seq": 37, "createdAt": "2026-10-14T16:01:00", "item": ["m16", "Americano", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261015-038", "seq": 38, "createdAt": "2026-10-15T13:14:00", "item": ["m16", "Americano", 21000, 2], "metode": "Transfer"}, {"code": "TRX-261017-039", "seq": 39, "createdAt": "2026-10-17T11:27:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261018-040", "seq": 40, "createdAt": "2026-10-18T09:40:00", "item": ["m2", "Kopi Susu Jawa", 21000, 3], "metode": "QRIS"}, {"code": "TRX-261019-041", "seq": 41, "createdAt": "2026-10-19T14:53:00", "item": ["m7", "Kiwi Yakult", 23000, 1], "metode": "Tunai"}, {"code": "TRX-261022-042", "seq": 42, "createdAt": "2026-10-22T12:06:00", "item": ["m20", "Caramel", 24000, 1], "metode": "Tunai"}, {"code": "TRX-261022-043", "seq": 43, "createdAt": "2026-10-22T10:19:00", "item": ["m24", "Butterscotch", 24000, 1], "metode": "Tunai"}, {"code": "TRX-261024-044", "seq": 44, "createdAt": "2026-10-24T15:32:00", "item": ["m4", "Yakult", 23000, 1], "metode": "Tunai"}, {"code": "TRX-261025-045", "seq": 45, "createdAt": "2026-10-25T12:45:00", "item": ["m5", "Mango Yakult", 23000, 1], "metode": "QRIS"}, {"code": "TRX-261026-046", "seq": 46, "createdAt": "2026-10-26T10:58:00", "item": ["m2", "Kopi Susu Jawa", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261027-047", "seq": 47, "createdAt": "2026-10-27T16:11:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "Tunai"}, {"code": "TRX-261029-048", "seq": 48, "createdAt": "2026-10-29T13:24:00", "item": ["m9", "Choco Hazelnut", 24000, 2], "metode": "Transfer"}, {"code": "TRX-261029-049", "seq": 49, "createdAt": "2026-10-29T11:37:00", "item": ["m1", "Kopi Susu Kawan", 21000, 1], "metode": "QRIS"}, {"code": "TRX-261031-050", "seq": 50, "createdAt": "2026-10-31T09:50:00", "item": ["m3", "Kopi Susu Pisang", 21000, 1], "metode": "Tunai"}];
