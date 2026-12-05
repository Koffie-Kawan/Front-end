import { useMemo, useState } from 'react';
import { useStore } from '../services/store';
import { createBahanWithStock, stockIn, stockOut, updateBahan } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { fmtDate, fmtShortDate, fmtTime, angka, rupiah } from '../utils/format';
import { buildUsageSummary } from '../utils/usage';

const statusOf = (b) => (b.stok <= 0 ? 'habis' : b.stok <= b.min ? 'menipis' : 'aman');
const STATUS_LABEL = { aman: 'Aman', menipis: 'Menipis', habis: 'Habis' };
const wholeQty = (value) => {
  const qty = Number(value) || 0;
  if (qty !== 0 && Math.round(Math.abs(qty)) === 0) return '<1';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(qty));
};

export default function Stok() {
  const { bahan, stockLogs, orders } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [stockFilter, setStockFilter] = useState('semua');
  const [section, setSection] = useState('stok');
  const [modal, setModal] = useState(null); // {type:'masuk'|'keluar'|'ubah', bahan?}

  const low = bahan.filter((b) => statusOf(b) !== 'aman');
  const safe = bahan.length - low.length;
  const usageRows = useMemo(() => buildUsageSummary(orders, bahan), [orders, bahan]);
  const rows = useMemo(
    () =>
      bahan
        .filter((b, index) => `${b.kode || `BHN-${String(index + 1).padStart(3, '0')}`} ${b.nama} ${b.kategori}`.toLowerCase().includes(q.trim().toLowerCase()))
        .filter((b) => stockFilter === 'semua' || (stockFilter === 'menipis' ? statusOf(b) !== 'aman' : statusOf(b) === 'aman')),
    [bahan, q, stockFilter],
  );
  const nameOf = (id) => bahan.find((b) => b.id === id);

  return (
    <>
      <div className="page-head stock-head">
        <div>
          <h1>Stok Bahan</h1>
          <p>Stok berkurang otomatis dari pesanan. Catat stok masuk saat belanja bahan.</p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Bagian stok" style={{ marginBottom: 16 }}>
        <button className="chip" aria-pressed={section === 'stok'} onClick={() => setSection('stok')}>Stok Bahan</button>
        <button className="chip" aria-pressed={section === 'riwayat'} onClick={() => setSection('riwayat')}>Riwayat Stok Terbaru</button>
        <button className="chip" aria-pressed={section === 'pemakaian'} onClick={() => setSection('pemakaian')}>Rekap Pemakaian</button>
      </div>

      {section === 'stok' && (
        <>
          <div className="stats stock-stats">
            <button type="button" className="card stat stock-stat-button" aria-pressed={stockFilter === 'semua'} onClick={() => setStockFilter('semua')}>
              <small>Semua bahan</small><b>{bahan.length}</b>
            </button>
            <button type="button" className={`card stat stock-stat-button ${low.length ? 'warn' : 'hl'}`} aria-pressed={stockFilter === 'menipis'} onClick={() => setStockFilter('menipis')}>
              <small>Perlu restok</small><b>{low.length}</b>
            </button>
            <button type="button" className="card stat stock-stat-button stock-stat-safe" aria-pressed={stockFilter === 'aman'} onClick={() => setStockFilter('aman')}>
              <small>Stok aman</small><b>{safe}</b>
            </button>
          </div>

          <div className="menu-tools stock-toolbar">
            <div className="input-icon" style={{ maxWidth: 340 }}>
              <input className="input" placeholder="Cari nama atau kategori bahan..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama atau kategori bahan" />
            </div>
            <div className="page-actions stock-actions">
              <button className="btn btn-primary" onClick={() => setModal({ type: 'masuk' })}>Stok Masuk</button>
              <button className="btn" onClick={() => setModal({ type: 'keluar' })}>Stok Keluar</button>
            </div>
          </div>

          <div className="card stock-table-card">
            {rows.length === 0 ? (
              <EmptyState title="Bahan tidak ditemukan" />
            ) : (
              <div className="table-wrap">
                <table className="table rtable stock-table">
                  <thead>
                    <tr><th>No</th><th>ID Bahan Baku</th><th>Nama Bahan Baku</th><th>Kategori</th><th>Satuan</th><th>Harga Beli(Rp)</th><th>Stok</th><th>Batas minimum</th><th>Expired</th><th>Status</th><th>Aksi</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((b) => {
                      const st = statusOf(b);
                      const code = b.kode || `BHN-${String(bahan.findIndex((item) => item.id === b.id) + 1).padStart(3, '0')}`;
                      return (
                        <tr key={b.id}>
                          <td data-label="No">{b.no || '-'}</td>
                          <td data-label="ID Bahan Baku" className="mono nowrap">{code}</td>
                          <td data-label="Nama Bahan Baku" className="cell-main">{b.nama}</td>
                          <td data-label="Kategori">{b.kategori}</td>
                          <td data-label="Satuan">{b.satuan}</td>
                          <td data-label="Harga Beli(Rp)">{b.hargaBeli ? rupiah(b.hargaBeli) : '-'}</td>
                          <td data-label="Stok"><b>{wholeQty(b.stok)}</b> {b.satuan.toLowerCase()}</td>
                          <td data-label="Batas minimum">{wholeQty(b.min)} {b.satuan.toLowerCase()}</td>
                          <td data-label="Expired" className="nowrap">{b.expired ? fmtDate(b.expired) : '-'}</td>
                          <td data-label="Status"><span className={`badge badge-${st}`}>{STATUS_LABEL[st]}</span></td>
                          <td className="cell-actions"><button className="btn btn-sm" onClick={() => setModal({ type: 'ubah', bahan: b })}>Ubah</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="note">Kolom master bahan mengikuti sheet Data Bahan Baku. Stok, batas minimum, dan expired adalah data operasional aplikasi; stok awal masih contoh.</p>
        </>
      )}

      {section === 'riwayat' && (
        <>
          <h2 className="stock-history-title">Riwayat Stok Terbaru</h2>
          <div className="card">
            {stockLogs.length === 0 ? (
              <EmptyState title="Belum ada pergerakan stok">Pesanan yang dibayar dan stok masuk/keluar akan tercatat di sini.</EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="table rtable">
                  <thead><tr><th>Waktu</th><th>Bahan</th><th>Jenis</th><th>Jumlah</th><th>Catatan</th></tr></thead>
                  <tbody>
                    {stockLogs.slice(0, 10).map((l) => {
                      const b = nameOf(l.bahanId);
                      return (
                        <tr key={l.id}>
                          <td data-label="Waktu" className="nowrap">{fmtShortDate(l.at)}, {fmtTime(l.at)}</td>
                          <td data-label="Bahan" className="cell-main">{b?.nama}</td>
                          <td data-label="Jenis"><span className={`badge ${l.type === 'masuk' ? 'badge-aman' : l.type === 'keluar' ? 'badge-diproses' : 'badge-baru'}`}>{l.type === 'masuk' ? 'Masuk' : l.type === 'keluar' ? 'Keluar' : 'Koreksi'}</span></td>
                          <td data-label="Jumlah">{l.type === 'masuk' ? '+' : l.type === 'keluar' ? '−' : ''}{wholeQty(l.qty)} {b?.satuan.toLowerCase()}</td>
                          <td data-label="Catatan" className="muted">{l.note}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {section === 'pemakaian' && (
        <>
          <h2 className="stock-history-title">Rekap Pemakaian</h2>
          <p className="muted" style={{ marginBottom: 12 }}>Perhitungan berdasarkan transaksi lunas dan takaran pada Data Resep.</p>
          <div className="card">
            {usageRows.length === 0 ? (
              <EmptyState title="Belum ada pemakaian bahan">Transaksi yang sudah dibayar akan dihitung di sini.</EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="table rtable">
                  <thead>
                    <tr><th>No</th><th>ID Bahan Baku</th><th>Nama Bahan Baku</th><th>Satuan Resep</th><th>Pemakaian</th><th>Satuan</th><th>Isi per Satuan</th><th>Harga Beli(Rp)</th><th>Pemakaian (Satuan Beli)</th><th>Estimasi Biaya(Rp)</th></tr>
                  </thead>
                  <tbody>
                    {usageRows.map((row) => (
                      <tr key={row.kode}>
                        <td data-label="No">{row.no}</td>
                        <td data-label="ID Bahan Baku" className="mono nowrap">{row.kode}</td>
                        <td data-label="Nama Bahan Baku" className="cell-main">{row.nama}</td>
                        <td data-label="Satuan Resep">{row.satuanResep}</td>
                        <td data-label="Pemakaian">{angka(row.pemakaian)}</td>
                        <td data-label="Satuan">{row.satuan}</td>
                        <td data-label="Isi per Satuan">{angka(row.isiPerSatuan)}</td>
                        <td data-label="Harga Beli(Rp)">{rupiah(row.hargaBeli)}</td>
                        <td data-label="Pemakaian (Satuan Beli)">{angka(row.pemakaianSatuanBeli)}</td>
                        <td data-label="Estimasi Biaya(Rp)">{rupiah(row.estimasiBiaya)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {modal && <StockModal modal={modal} bahan={bahan} onClose={() => setModal(null)} toast={toast} />}
    </>
  );
}

function StockModal({ modal, bahan, onClose, toast }) {
  const { type } = modal;
  const [bahanId, setBahanId] = useState(modal.bahan?.id || '');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [newBahan, setNewBahan] = useState({ nama: '', kategori: '', satuan: '', satuanResep: '', isiPerSatuan: '', hargaBeli: '', min: '0', expired: '' });
  const [stok, setStok] = useState(modal.bahan ? String(modal.bahan.stok) : '');
  const [min, setMin] = useState(modal.bahan ? String(modal.bahan.min) : '');
  const [expired, setExpired] = useState(modal.bahan?.expired || '');
  const [error, setError] = useState('');
  const sel = bahan.find((b) => b.id === bahanId);
  const addingBahan = type === 'masuk' && bahanId === '__baru__';
  const title = type === 'masuk' ? 'Stok Masuk' : type === 'keluar' ? 'Stok Keluar' : `Ubah ${modal.bahan.nama}`;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (addingBahan) {
        await createBahanWithStock({
          ...newBahan,
          qty: String(qty).replace(',', '.'),
          min: String(newBahan.min).replace(',', '.'),
          note,
        });
      } else if (type === 'masuk') await stockIn({ bahanId, qty: String(qty).replace(',', '.'), note });
      else if (type === 'keluar') await stockOut({ bahanId, qty: String(qty).replace(',', '.'), note });
      else await updateBahan(modal.bahan.id, { stok: String(stok).replace(',', '.'), min: String(min).replace(',', '.'), expired });
      toast.ok(type === 'ubah' ? 'Data bahan diperbarui.' : addingBahan ? 'Bahan baru ditambahkan dan stok masuk dicatat.' : type === 'masuk' ? 'Stok masuk dicatat.' : 'Stok keluar dicatat.');
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose} type="button">Batal</button>
          <button className="btn btn-primary" form="stock-form">Simpan</button>
        </>
      }
    >
      <form id="stock-form" className="form-grid" onSubmit={submit} noValidate>
        {type !== 'ubah' ? (
          <>
            <div className="field">
              <label className="label" htmlFor="bahan">Bahan</label>
              <select id="bahan" className="select" value={bahanId} onChange={(e) => setBahanId(e.target.value)}>
                <option value="">Pilih bahan...</option>
                {bahan.map((b) => <option key={b.id} value={b.id}>{b.nama} (stok {wholeQty(b.stok)} {b.satuan.toLowerCase()})</option>)}
                {type === 'masuk' && <option value="__baru__">+ Tambah bahan baru...</option>}
              </select>
            </div>
            {addingBahan && (
              <>
                <div className="field">
                  <label className="label" htmlFor="nama-bahan">Nama bahan</label>
                  <input id="nama-bahan" className="input" value={newBahan.nama} onChange={(e) => setNewBahan((v) => ({ ...v, nama: e.target.value }))} placeholder="Contoh: Susu oat" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="kategori-bahan">Kategori</label>
                  <input id="kategori-bahan" className="input" value={newBahan.kategori} onChange={(e) => setNewBahan((v) => ({ ...v, kategori: e.target.value }))} placeholder="Contoh: Produk susu" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="satuan-bahan">Satuan pembelian</label>
                  <input id="satuan-bahan" className="input" value={newBahan.satuan} onChange={(e) => setNewBahan((v) => ({ ...v, satuan: e.target.value }))} placeholder="Contoh: Kotak, kg, botol" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="satuan-resep-bahan">Satuan resep</label>
                  <input id="satuan-resep-bahan" className="input" value={newBahan.satuanResep} onChange={(e) => setNewBahan((v) => ({ ...v, satuanResep: e.target.value }))} placeholder="Contoh: ml, gr, pcs" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="isi-per-satuan-bahan">Isi per satuan</label>
                  <input id="isi-per-satuan-bahan" className="input" inputMode="decimal" value={newBahan.isiPerSatuan} onChange={(e) => setNewBahan((v) => ({ ...v, isiPerSatuan: e.target.value }))} placeholder="Contoh: 1000" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="harga-beli-bahan">Harga beli (Rp)</label>
                  <input id="harga-beli-bahan" className="input" inputMode="numeric" value={newBahan.hargaBeli} onChange={(e) => setNewBahan((v) => ({ ...v, hargaBeli: e.target.value }))} placeholder="Contoh: 18000" />
                </div>
                <div className="field">
                  <label className="label" htmlFor="expired-bahan">Tanggal expired (opsional)</label>
                  <input id="expired-bahan" className="input" type="date" value={newBahan.expired} onChange={(e) => setNewBahan((v) => ({ ...v, expired: e.target.value }))} />
                </div>
                <div className="field">
                  <label className="label" htmlFor="min-bahan">Batas minimum (opsional)</label>
                  <input id="min-bahan" className="input" inputMode="decimal" value={newBahan.min} onChange={(e) => setNewBahan((v) => ({ ...v, min: e.target.value }))} placeholder="0" />
                </div>
              </>
            )}
            <div className="field">
              <label className="label" htmlFor="qty">Jumlah{(sel || addingBahan) ? ` (${(sel?.satuan || newBahan.satuan || 'satuan').toLowerCase()})` : ''}</label>
              <input id="qty" className="input" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
            </div>
            <div className="field">
              <label className="label" htmlFor="note">Catatan</label>
              <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={type === 'masuk' ? 'Mis. belanja di pasar' : 'Mis. tumpah / rusak'} />
            </div>
          </>
        ) : (
          <>
            <div className="field">
              <label className="label" htmlFor="stok">Stok saat ini ({modal.bahan.satuan.toLowerCase()})</label>
              <input id="stok" className="input" inputMode="decimal" value={stok} onChange={(e) => setStok(e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="min">Batas minimum ({modal.bahan.satuan.toLowerCase()})</label>
              <input id="min" className="input" inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="expired">Tanggal expired (opsional)</label>
              <input id="expired" className="input" type="date" value={expired} onChange={(e) => setExpired(e.target.value)} />
            </div>
          </>
        )}
        {error && <div className="form-error" role="alert">{error}</div>}
      </form>
    </Modal>
  );
}
