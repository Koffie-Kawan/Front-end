import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../services/store';
import { angka, fmtDateTime, rupiah } from '../utils/format';

export default function Nota() {
  const { id } = useParams();
  const { orders } = useStore();
  const navigate = useNavigate();
  const o = orders.find((x) => x.id === id);

  if (!o) {
    return (
      <div className="center-msg">
        <h1>Nota tidak ditemukan</h1>
        <Link className="btn btn-primary" to="/pesanan">Ke daftar pesanan</Link>
      </div>
    );
  }

  return (
    <div className="nota-wrap">
      <div className="page-head no-print" style={{ width: 'min(380px,100%)', marginBottom: 0 }}>
        <div><h1>Nota</h1></div>
      </div>
      <div className="receipt" id="receipt">
        <div className="r-head">
          <b>Koffie Kawan</b>
          <span>Kantin Sehat KKP, Jakarta Pusat</span>
        </div>
        <hr />
        <div className="r-row"><span>No. {o.code}</span></div>
        <div className="r-row"><span>{fmtDateTime(o.paidAt || o.createdAt)}</span>{o.cashier ? <span>Kasir: {o.cashier}</span> : null}</div>
        {o.customer && <div className="r-row"><span>A.n. {o.customer}</span></div>}
        <hr />
        {o.items.map((i) => (
          <div className="r-row item" key={i.menuId}>
            <span>{i.qty} x {i.name}</span>
            <span>{angka(i.price * i.qty)}</span>
          </div>
        ))}
        <hr />
        <div className="r-row big"><span>Total</span><span>{rupiah(o.total)}</span></div>
        {o.paid ? (
          <>
            <div className="r-row"><span>Bayar ({o.paymentMethod})</span><span>{rupiah(o.paymentMethod === 'Tunai' ? o.cashReceived : o.total)}</span></div>
            {o.paymentMethod === 'Tunai' && <div className="r-row"><span>Kembali</span><span>{rupiah(o.change)}</span></div>}
          </>
        ) : (
          <div className="r-stamp">BELUM DIBAYAR</div>
        )}
        <hr />
        <p className="r-foot">Terima kasih, sampai jumpa lagi!</p>
      </div>
      <div className="nota-actions no-print">
        <button className="btn btn-primary btn-lg" onClick={() => window.print()}>Cetak</button>
        <button className="btn btn-lg" onClick={() => navigate('/kasir')}>Pesanan baru</button>
      </div>
    </div>
  );
}
