import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../services/store';
import { payOrder, setOrderStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PayModal from '../components/PayModal';
import EmptyState from '../components/EmptyState';
import { fmtShortDate, fmtTime, itemsText } from '../utils/format';

const STATUS = {
  baru: { label: 'Baru', cls: 'badge-baru' },
  diproses: { label: 'Diproses', cls: 'badge-diproses' },
  selesai: { label: 'Selesai', cls: 'badge-selesai' },
  perlu_manual: { label: 'Perlu input manual', cls: 'badge-manual' },
};
const FILTERS = [
  ['semua', 'Semua'],
  ['baru', 'Baru'],
  ['diproses', 'Diproses'],
  ['selesai', 'Selesai'],
  ['perlu_manual', 'Perlu input manual'],
];
const PAGE = 20;

export default function Pesanan() {
  const { orders } = useStore();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('semua');
  const [limit, setLimit] = useState(PAGE);
  const [paying, setPaying] = useState(null);

  const sorted = useMemo(() => [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [orders]);
  const counts = useMemo(() => {
    const c = { semua: orders.length };
    orders.forEach((o) => (c[o.status] = (c[o.status] || 0) + 1));
    return c;
  }, [orders]);
  const rows = sorted.filter((o) => filter === 'semua' || o.status === filter);
  const shown = rows.slice(0, limit);

  const doPay = async (order, data) => {
    const o = await payOrder(order.id, { ...data, cashier: user.name });
    setPaying(null);
    toast.ok(`${o.code} lunas.`);
    navigate(`/nota/${o.id}`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Pesanan</h1>
          <p>Pesanan dari kasir dan chatbot masuk ke daftar ini. Ubah statusnya sampai selesai.</p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Filter status" style={{ marginBottom: 16 }}>
        {FILTERS.map(([k, label]) => (
          <button key={k} className="chip" aria-pressed={filter === k} onClick={() => { setFilter(k); setLimit(PAGE); }}>
            {label}
            {k === 'perlu_manual' && counts.perlu_manual > 0 && <span className="count">{counts.perlu_manual}</span>}
          </button>
        ))}
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <EmptyState title="Belum ada pesanan">Pesanan dengan status ini akan muncul di sini.</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table rtable">
              <thead>
                <tr><th>No.</th><th>Waktu</th><th>Sumber</th><th>Item</th><th>Bayar</th><th>Status</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {shown.map((o) => {
                  const st = STATUS[o.status] || STATUS.baru;
                  return (
                    <tr key={o.id}>
                      <td data-label="No." className="cell-main mono nowrap" style={{ fontSize: 13 }}>{o.code}</td>
                      <td data-label="Waktu" className="nowrap">{fmtShortDate(o.createdAt)}, {fmtTime(o.createdAt)}</td>
                      <td data-label="Sumber"><span className="badge badge-src">{o.source}</span></td>
                      <td data-label="Item" className="items-cell">
                        {o.items.length ? (
                          <>
                            {itemsText(o.items)}
                            {o.customer && <div className="muted" style={{ fontSize: 12.5 }}>a.n. {o.customer}</div>}
                          </>
                        ) : (
                          <span className="muted">Tidak dipahami bot{o.rawText ? `: “${o.rawText}”` : ''}</span>
                        )}
                      </td>
                      <td data-label="Bayar">
                        {o.paid ? o.paymentMethod : o.items.length ? <span className="nowrap">{o.paymentMethod ? `${o.paymentMethod} · ` : ''}<span className="badge badge-unpaid">Belum bayar</span></span> : '-'}
                      </td>
                      <td data-label="Status"><span className={`badge ${st.cls}`}>{st.label}</span></td>
                      <td className="cell-actions">
                        <div className="row-actions">
                          {o.status === 'perlu_manual' && <button className="btn btn-sm btn-primary" onClick={() => navigate(`/kasir?manual=${o.id}`)}>Input manual</button>}
                          {o.status === 'baru' && <button className="btn btn-sm" onClick={() => setOrderStatus(o.id, 'diproses')}>Proses</button>}
                          {o.status === 'diproses' && <button className="btn btn-sm btn-primary" onClick={() => setOrderStatus(o.id, 'selesai')}>Selesai</button>}
                          {!o.paid && o.items.length > 0 && <button className="btn btn-sm btn-accent" onClick={() => setPaying(o)}>Bayar</button>}
                          {o.paid && <button className="btn btn-sm" onClick={() => navigate(`/nota/${o.id}`)}>Lihat nota</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > limit && (
          <div style={{ padding: 14, textAlign: 'center', borderTop: '1px solid var(--line)' }}>
            <button className="btn btn-sm" onClick={() => setLimit((l) => l + PAGE)}>Tampilkan lebih banyak ({rows.length - limit})</button>
          </div>
        )}
      </div>
      <p className="note">Pesanan chatbot masuk sebagai “Baru”. Stok berkurang otomatis saat pembayaran dicatat.</p>

      {paying && <PayModal order={paying} onClose={() => setPaying(null)} onPay={(d) => doPay(paying, d)} />}
    </>
  );
}
