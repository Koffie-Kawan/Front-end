import { useState } from 'react';
import Modal from './Modal';
import { PAYMENT_METHODS } from '../services/api';
import { digitsOnly, rupiah } from '../utils/format';

/** Modal pembayaran untuk pesanan yang belum dibayar (dipakai di halaman Pesanan). */
export default function PayModal({ order, onClose, onPay }) {
  const [method, setMethod] = useState(order.paymentMethod || 'Tunai');
  const [cash, setCash] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cashNum = Number(digitsOnly(cash));
  const change = Math.max(0, cashNum - order.total);

  const submit = async () => {
    setError('');
    setBusy(true);
    try {
      await onPay({ paymentMethod: method, cashReceived: cashNum });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`Bayar ${order.code}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>Bayar & Cetak Nota</button>
        </>
      }
    >
      <div className="total-row"><b>Total</b><span>{rupiah(order.total)}</span></div>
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
            <div className="quick-cash">
              <button type="button" onClick={() => setCash(String(order.total))}>Uang pas</button>
              {[50000, 100000].filter((v) => v >= order.total).map((v) => (
                <button type="button" key={v} onClick={() => setCash(String(v))}>{rupiah(v)}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="label">Kembalian</span>
            <input className="input" readOnly value={rupiah(change)} />
          </div>
        </>
      )}
      {error && <div className="form-error" role="alert">{error}</div>}
    </Modal>
  );
}
