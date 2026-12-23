import { Navigate, Outlet } from 'react-router-dom';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import restaurantMark from '../assets/restaurant-mark.svg';

export default function AdminLayout() {
  const { admin, checking, authError, signOut } = useAuth();
  if (checking) return <div className="admin-loading"><span className="spinner" /> Checking your session…</div>;
  if (authError) return <div className="admin-loading"><div><p>{authError}</p><button className="button button-gold" onClick={() => window.location.reload()}>Try again</button></div></div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand admin-brand" to="/"><span className="brand-mark"><img src={restaurantMark} alt="" /></span><span className="brand-copy"><strong>Jaineela</strong><small>ADMIN STUDIO</small></span></Link>
        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/qr">QR menu card</NavLink>
        </nav>
        <div className="admin-sidebar-bottom">
          <Link to="/menu"><FiArrowLeft /> View customer menu</Link>
          <button onClick={async () => { await signOut(); }}><FiLogOut /> Sign out</button>
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
