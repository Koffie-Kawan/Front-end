import { Link } from 'react-router-dom';

export function Forbidden() {
  return (
    <div className="center-msg">
      <h1>Halaman khusus Pemilik</h1>
      <p>Akun Kasir tidak dapat membuka halaman ini.</p>
      <Link className="btn btn-primary" to="/kasir">Kembali ke Kasir</Link>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="center-msg" style={{ minHeight: '100vh' }}>
      <h1>Halaman tidak ditemukan</h1>
      <Link className="btn btn-primary" to="/">Ke beranda</Link>
    </div>
  );
}
