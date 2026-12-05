import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, ClipboardList, MessageCircle, Package, ShoppingCart, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import Chatbot from '../pages/Chatbot';
import Modal from './Modal';

export const NAV = [
  { to: '/kasir', label: 'Kasir', short: 'Kasir', icon: ShoppingCart, roles: ['pemilik', 'kasir'] },
  { to: '/pesanan', label: 'Pesanan', short: 'Pesanan', icon: ClipboardList, roles: ['pemilik', 'kasir'] },
  { to: '/stok', label: 'Stok', short: 'Stok', icon: Package, roles: ['pemilik', 'kasir'] },
  { to: '/laporan', label: 'Laporan Keuangan', short: 'Laporan', icon: BarChart3, roles: ['pemilik'] },
  { to: '/menu', label: 'Kelola Menu', short: 'Menu', icon: UtensilsCrossed, roles: ['pemilik'] },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [chatOpen, setChatOpen] = useState(false);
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
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon className="nav-icon" size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </aside>
        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="tabbar no-print" aria-label="Navigasi">
        {items.map(({ to, label, short, icon: Icon }) => (
          <NavLink key={to} to={to} aria-label={label} title={label} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
            <Icon className="tab-icon" size={22} aria-hidden="true" />
            <span className="tab-label">{short}</span>
          </NavLink>
        ))}
      </nav>

      {user.role === 'pemilik' && (
        <>
          <button
            type="button"
            className={`chat-launcher no-print${location.pathname === '/kasir' ? ' chat-launcher-with-cart' : ''}`}
            onClick={() => setChatOpen(true)}
            aria-label="Buka Chat Koffie Kawan"
            aria-haspopup="dialog"
            aria-expanded={chatOpen}
            title="Chat Koffie Kawan"
          >
            <MessageCircle size={24} aria-hidden="true" />
          </button>
          {chatOpen && (
            <Modal
              title="Chat Koffie Kawan"
              onClose={() => setChatOpen(false)}
              centered
              wide
              hideHeader
            >
              <Chatbot embedded onClose={() => setChatOpen(false)} />
            </Modal>
          )}
        </>
      )}
    </CartProvider>
  );
}
