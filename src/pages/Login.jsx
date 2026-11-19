import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      const u = await login(username, password);
      const from = loc.state?.from;
      const allowed = u.role === 'pemilik' || !['/laporan', '/menu'].includes(from);
      navigate(from && allowed ? from : '/kasir', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const fill = (u, p) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={submit} noValidate>
        <img className="logo" src="/logo.jpg" alt="Logo Koffie Kawan" />
        <h1>Koffie Kawan</h1>
        

        <div className="field">
          <label className="label" htmlFor="username">Username</label>
          <input id="username" className="input" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Password</label>
          <div className="pw">
            <input id="password" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && <div className="form-error" role="alert">{error}</div>}

        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>Masuk</button>
        <p className="login-foot">
          Pelanggan? <Link to="/chatbot">Pesan lewat chat →</Link>
        </p>
      </form>
    </div>
  );
}
