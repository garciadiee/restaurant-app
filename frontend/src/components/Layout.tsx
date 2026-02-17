import { useState } from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!user) return <Navigate to="/login" replace />;

  const closeMenu = () => setMenuOpen(false);

  // Close menu on navigation
  const navClassName = ({ isActive }: { isActive: boolean }) => {
    return isActive ? 'active' : '';
  };

  return (
    <div className="layout">
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? '\u2715' : '\u2630'}
      </button>
      <div className={`sidebar-overlay ${menuOpen ? 'open' : ''}`} onClick={closeMenu} />
      <nav className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <h2>Restaurante</h2>
        <NavLink to="/products" className={navClassName} onClick={closeMenu}>
          Productos
        </NavLink>
        <NavLink to="/stock-movements" className={navClassName} onClick={closeMenu}>
          Movimientos de Stock
        </NavLink>
        <NavLink to="/purchase-requests" className={navClassName} onClick={closeMenu}>
          Solicitudes de Compra
        </NavLink>
        {isAdmin && (
          <NavLink to="/users" className={navClassName} onClick={closeMenu}>
            Usuarios
          </NavLink>
        )}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-user-name">{user.name}</span>
            <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
          </div>
          <button className="btn-logout" onClick={logout}>Cerrar sesión</button>
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
