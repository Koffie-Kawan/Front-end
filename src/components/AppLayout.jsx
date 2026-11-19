import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';

export const NAV = [
  { to: '/kasir', label: 'Kasir', short: 'Kasir', roles: ['pemilik', 'kasir'] },
  { to: '/pesanan', label: 'Pesanan', short: 'Pesanan', roles: ['pemilik', 'kasir'] },
  { to: '/stok', label: 'Stok', short: 'Stok', roles: ['pemilik', 'kasir'] },
  { to: '/laporan', label: 'Laporan Keuangan', short: 'Laporan', roles: ['pemilik'] },
  { to: '/menu', label: 'Kelola Menu', short: 'Menu', roles: ['pemilik'] },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV.filter((n) => n.roles.includes(user.role));
  const roleLabel = user.role === 'pemilik' ? 'Pemilik' : 'Kasir';

  return (
    <CartProvider>
      <header className="topbar no-print">
        <div className="brand">
          <img src="/logo.jpg" alt="" />
          <div>
            <b>Koffie Kawan</b>
            <small>Kantin Sehat KKP</small>
          </div>
        </div>
        <div className="topbar-right">
          <span className="user-chip"><span className="role">{roleLabel}</span>{user.name !== roleLabel && <span className="name">: {user.name}</span>}</span>
          <button className="btn btn-sm" onClick={() => { logout(); navigate('/login'); }}>Keluar</button>
        </div>
      </header>

      <div className="shell">
        <aside className="sidebar no-print" aria-label="Menu utama">
          {items.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {label}
            </NavLink>
          ))}
          <div className="sidebar-foot">
            <a className="btn btn-sm" href="/chatbot" target="_blank" rel="noreferrer">Buka chatbot pelanggan</a>
          </div>
        </aside>
        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="tabbar no-print" aria-label="Navigasi">
        {items.map(({ to, short }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
            {short}
          </NavLink>
        ))}
      </nav>
    </CartProvider>
  );
}
