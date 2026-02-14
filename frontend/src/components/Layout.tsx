import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="layout">
      <nav className="sidebar">
        <h2>Restaurant</h2>
        <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : ''}>
          Products
        </NavLink>
        <NavLink to="/stock-movements" className={({ isActive }) => isActive ? 'active' : ''}>
          Stock Movements
        </NavLink>
        <NavLink to="/purchase-requests" className={({ isActive }) => isActive ? 'active' : ''}>
          Purchase Requests
        </NavLink>
        {isAdmin && (
          <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
            Users
          </NavLink>
        )}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-user-name">{user.name}</span>
            <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
          </div>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
