import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Kasir from './pages/Kasir';
import Pesanan from './pages/Pesanan';
import Stok from './pages/Stok';
import Laporan from './pages/Laporan';
import KelolaMenu from './pages/KelolaMenu';
import Nota from './pages/Nota';
import Chatbot from './pages/Chatbot';
import { Forbidden, NotFound } from './pages/Misc';

function RequireAuth() {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <AppLayout />;
}
function RequireRole({ roles }) {
  const { user } = useAuth();
  return roles.includes(user.role) ? <Outlet /> : <Forbidden />;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/kasir' : '/login'} replace />} />
      <Route path="/login" element={user ? <Navigate to="/kasir" replace /> : <Login />} />
      <Route element={<RequireAuth />}>
        <Route path="/kasir" element={<Kasir />} />
        <Route path="/pesanan" element={<Pesanan />} />
        <Route path="/stok" element={<Stok />} />
        <Route path="/nota/:id" element={<Nota />} />
        <Route element={<RequireRole roles={['pemilik']} />}>
          <Route path="/laporan" element={<Laporan />} />
          <Route path="/menu" element={<KelolaMenu />} />
          <Route path="/chatbot" element={<Chatbot />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
