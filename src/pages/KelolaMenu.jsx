import { useMemo, useRef, useState } from 'react';
import { useStore, resetState } from '../services/store';
import { saveMenu, toggleMenu } from '../services/api';
import { useToast } from '../context/ToastContext';
import MenuThumb from '../components/MenuThumb';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { digitsOnly, rupiah } from '../utils/format';

const EMPTY = { id: null, nama: '', harga: '', kategori: 'Kopi', foto: null };

function resizeImage(file, max = 420) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
    img.src = url;
  });
}

export default function KelolaMenu() {
  const { menu } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const formRef = useRef(null);
  const editing = !!form.id;

  const rows = useMemo(() => menu.filter((m) => m.nama.toLowerCase().includes(q.trim().toLowerCase())), [menu, q]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const edit = (m) => {
    setError('');
    setForm({ id: m.id, nama: m.nama, harga: String(m.harga), kategori: m.kategori, foto: m.foto });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const foto = await resizeImage(f);
      setForm((x) => ({ ...x, foto }));
    } catch (err) {
      setError(err.message);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await saveMenu({ ...form, harga: digitsOnly(form.harga) });
      toast.ok(editing ? 'Menu diperbarui.' : 'Menu ditambahkan.');
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Kelola Menu</h1>
          <p>Tambah menu baru, ubah harga, atau nonaktifkan menu yang sedang habis.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setError(''); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>Menu baru</button>
        </div>
      </div>

      <div className="split">
        <div>
          <div className="input-icon" style={{ maxWidth: 340, marginBottom: 14 }}>
            <input className="input" placeholder="Cari menu..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari menu" />
          </div>
          <div className="card">
            {rows.length === 0 ? (
              <EmptyState title="Menu tidak ditemukan" />
            ) : (
              <div className="table-wrap">
                <table className="table rtable menu-admin-table">
                  <thead><tr><th>Menu</th><th>Kategori</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {rows.map((m) => (
                      <tr key={m.id} style={m.aktif ? undefined : { opacity: 0.75 }}>
                        <td data-label="Menu" className="cell-main"><div className="menu-name"><MenuThumb menu={m} small />{m.nama}</div></td>
                        <td data-label="Kategori">{m.kategori}</td>
                        <td data-label="Harga" className="nowrap">{rupiah(m.harga)}</td>
                        <td data-label="Status"><span className={`badge ${m.aktif ? 'badge-aktif' : 'badge-nonaktif'}`}>{m.aktif ? 'Aktif' : 'Nonaktif'}</span></td>
                        <td className="cell-actions">
                          <div className="row-actions">
                            <button className="btn btn-sm" onClick={() => edit(m)}>Ubah</button>
                            {m.aktif ? (
                              <button className="btn btn-sm btn-danger" onClick={() => { toggleMenu(m.id); toast.ok(`${m.nama} dinonaktifkan.`); }}>Nonaktifkan</button>
                            ) : (
                              <button className="btn btn-sm btn-primary" onClick={() => { toggleMenu(m.id); toast.ok(`${m.nama} diaktifkan.`); }}>Aktifkan</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="note menu-note">
            <span>Data awal dari Excel UMKM (26 menu). Kategori Kopi / Non-Kopi / Add-on dapat diubah di sini.</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>Reset data demo</button>
          </div>
        </div>

        <form className="card card-pad side form-grid" ref={formRef} onSubmit={submit} noValidate>
          <h2>{editing ? 'Ubah Menu' : 'Tambah Menu'}</h2>
          <div className="field">
            <label className="label" htmlFor="nama">Nama menu</label>
            <input id="nama" className="input" value={form.nama} onChange={set('nama')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="harga">Harga (Rp)</label>
            <input id="harga" className="input" inputMode="numeric" value={form.harga ? new Intl.NumberFormat('id-ID').format(Number(digitsOnly(form.harga))) : ''} onChange={set('harga')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="kategori">Kategori</label>
            <select id="kategori" className="select" value={form.kategori} onChange={set('kategori')}>
              <option>Kopi</option>
              <option>Non-Kopi</option>
              <option>Add-on</option>
            </select>
          </div>
          <label className="upload">
            {form.foto ? <img src={form.foto} alt="Foto menu" /> : <span>Pilih foto menu (opsional)</span>}
            <input type="file" accept="image/*" onChange={onFile} />
          </label>
          {form.foto && <button type="button" className="btn btn-sm btn-ghost" onClick={() => setForm((f) => ({ ...f, foto: null }))}>Hapus foto</button>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="btn btn-primary btn-lg">Simpan Menu</button>
          {editing && <button type="button" className="btn" onClick={() => { setForm(EMPTY); setError(''); }}>Batal ubah</button>}
        </form>
      </div>

      {confirmReset && (
        <Modal
          title="Reset data demo?"
          onClose={() => setConfirmReset(false)}
          footer={
            <>
              <button className="btn" onClick={() => setConfirmReset(false)}>Batal</button>
              <button className="btn btn-danger" onClick={() => { resetState(); setConfirmReset(false); setForm(EMPTY); toast.ok('Data dikembalikan ke data awal dari Excel.'); }}>Ya, reset</button>
            </>
          }
        >
          <p>Semua menu, pesanan, dan stok akan dikembalikan ke data awal dari Excel. Perubahan yang sudah dibuat akan hilang.</p>
        </Modal>
      )}
    </>
  );
}
