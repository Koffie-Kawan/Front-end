import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../services/store';
import { createOrder, PAYMENT_METHODS } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MenuThumb from '../components/MenuThumb';
import EmptyState from '../components/EmptyState';
import { digitsOnly, rupiah } from '../utils/format';

const CATS = ['Semua', 'Kopi', 'Non-Kopi', 'Add-on'];

export default function Kasir() {
  const { menu, orders } = useStore();
  const cart = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const manualId = params.get('manual');
  const manualOrder = manualId ? orders.find((o) => o.id === manualId && o.status === 'perlu_manual') : null;

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [method, setMethod] = useState(null);
  const [cash, setCash] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);

  // Saat membuka "Input manual" dari pesanan chatbot: mulai dengan keranjang kosong + nama/catatan.
  const loadedFor = useRef(null);
  useEffect(() => {
    if (manualOrder && loadedFor.current !== manualOrder.id) {
      loadedFor.current = manualOrder.id;
      cart.load([], manualOrder.customer);
    }
  }, [manualOrder, cart]);

  const list = useMemo(
    () =>
      menu
        .filter((m) => m.aktif)
        .filter((m) => cat === 'Semua' || m.kategori === cat)
        .filter((m) => m.nama.toLowerCase().includes(q.trim().toLowerCase())),
    [menu, cat, q],
  );
  const qtyOf = (id) => cart.items.find((i) => i.menuId === id)?.qty || 0;

  const cashNum = Number(digitsOnly(cash));
  const change = Math.max(0, cashNum - cart.total);
  const reset = () => {
    setMethod(null);
    setCash('');
    setError('');
    setSheet(false);
  };

  const pay = async () => {
    setError('');
    setBusy(true);
    try {
      const o = await createOrder({
        items: cart.items,
        customer: cart.customer,
        pay: true,
        paymentMethod: method,
        cashReceived: cashNum,
        cashier: user.name,
        replaceId: manualOrder?.id || null,
      });
      cart.clear();
      reset();
      if (manualOrder) setParams({}, { replace: true });
      toast.ok(`Pembayaran ${rupiah(o.total)} tercatat.`);
      navigate(`/nota/${o.id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const saveUnpaid = async () => {
    setError('');
    setBusy(true);
    try {
      const o = await createOrder({
        items: cart.items,
        customer: cart.customer,
        pay: false,
        paymentMethod: method,
        cashier: user.name,
        replaceId: manualOrder?.id || null,
        status: 'baru',
      });
      cart.clear();
      reset();
      if (manualOrder) setParams({}, { replace: true });
      toast.ok(`Pesanan ${o.code} disimpan (belum bayar).`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Kasir</h1>
          <p>Pilih menu, atur jumlah, lalu bayar dan cetak nota.</p>
        </div>
      </div>

      <div className="kasir">
        <section aria-label="Daftar menu">
          <div className="menu-tools">
            <div className="input-icon">
              <input className="input" placeholder="Cari menu..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari menu" />
            </div>
            <div className="chips" role="group" aria-label="Kategori">
              {CATS.map((c) => (
                <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
          </div>

          {list.length === 0 ? (
            <div className="card"><EmptyState title="Menu tidak ditemukan">Coba kata kunci atau kategori lain.</EmptyState></div>
          ) : (
            <div className="menu-grid">
              {list.map((m) => (
                <article key={m.id} className="card menu-card">
                  <MenuThumb menu={m} />
                  {qtyOf(m.id) > 0 && <span className="in-cart" aria-label={`${qtyOf(m.id)} di pesanan`}>{qtyOf(m.id)}</span>}
                  <h2>{m.nama}</h2>
                  <span className="price">{rupiah(m.harga)}</span>
                  <button className="btn btn-block" onClick={() => cart.add(m)}>Tambah</button>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className={`cart-backdrop ${sheet ? 'open' : ''}`} onClick={() => setSheet(false)} />
        <aside className={`card cart ${sheet ? 'open' : ''}`} aria-label="Pesanan baru">
          <div className="total-row">
            <h2>{manualOrder ? 'Input Manual' : 'Pesanan Baru'}</h2>
            <button className="btn btn-ghost btn-sm cart-close" onClick={() => setSheet(false)}>Tutup</button>
          </div>

          {manualOrder && (
            <div className="manual-banner">
              <b>Pesanan chatbot {manualOrder.code}</b>
              Pesan pelanggan: “{manualOrder.rawText || '-'}”. Tambahkan menu yang dimaksud.
            </div>
          )}

          <div className="field">
            <label className="label" htmlFor="cust">Nama pelanggan / catatan</label>
            <input id="cust" className="input" value={cart.customer} onChange={(e) => cart.setCustomer(e.target.value)} placeholder="Opsional" />
          </div>

          <div className="cart-lines">
            {cart.items.length === 0 ? (
              <p className="cart-empty">Belum ada menu dipilih.</p>
            ) : (
              cart.items.map((i) => (
                <div key={i.menuId} className="cart-line">
                  <div>
                    <div className="nm">{i.name}</div>
                    <div className="sub">{rupiah(i.price)}</div>
                  </div>
                  <div className="qty">
                    <button className={i.qty === 1 ? 'qty-remove' : ''} onClick={() => cart.setQty(i.menuId, i.qty - 1)} aria-label={i.qty === 1 ? `Hapus ${i.name}` : `Kurangi ${i.name}`}>{i.qty === 1 ? 'Hapus' : '−'}</button>
                    <span aria-live="polite">{i.qty}</span>
                    <button onClick={() => cart.setQty(i.menuId, i.qty + 1)} aria-label={`Tambah ${i.name}`}>+</button>
                  </div>
                  <div className="ln">{rupiah(i.price * i.qty)}</div>
                </div>
              ))
            )}
          </div>

          <div className="total-row"><b>Total</b><span>{rupiah(cart.total)}</span></div>

          <div className="field">
            <span className="label">Metode bayar</span>
            <div className="seg" role="group" aria-label="Metode bayar">
              {PAYMENT_METHODS.map((m) => (
                <button key={m} aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>
              ))}
            </div>
          </div>

          {method === 'Tunai' && (
            <>
              <div className="field">
                <label className="label" htmlFor="cash">Uang diterima</label>
                <input id="cash" className="input" inputMode="numeric" placeholder="0" value={cash ? new Intl.NumberFormat('id-ID').format(cashNum) : ''} onChange={(e) => setCash(e.target.value)} />
                {cart.total > 0 && (
                  <div className="quick-cash">
                    <button type="button" onClick={() => setCash(String(cart.total))}>Uang pas</button>
                    {[20000, 50000, 100000].filter((v) => v >= cart.total).slice(0, 2).map((v) => (
                      <button type="button" key={v} onClick={() => setCash(String(v))}>{rupiah(v)}</button>
                    ))}
                  </div>
                )}
              </div>
              <div className="field">
                <span className="label">Kembalian</span>
                <input className="input" readOnly value={rupiah(change)} aria-label="Kembalian" />
              </div>
            </>
          )}

          {error && <div className="form-error" role="alert"><span>{error}</span></div>}

          <button className="btn btn-primary btn-lg btn-block" onClick={pay} disabled={busy}>Bayar & Cetak Nota</button>
          <button className="btn btn-block" onClick={saveUnpaid} disabled={busy}>Simpan Pesanan (belum bayar)</button>
        </aside>
      </div>

      {cart.count > 0 && !sheet && (
        <button className="cart-fab no-print" onClick={() => setSheet(true)}>
          <span className="l">Lihat pesanan <span className="cnt">{cart.count}</span></span>
          <span>{rupiah(cart.total)}</span>
        </button>
      )}
    </>
  );
}
