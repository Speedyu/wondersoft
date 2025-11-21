import { Outlet, NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useWebSocketStore } from '../../stores/websocketStore';

export default function DashboardLayout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isConnected = useWebSocketStore((state) => state.isConnected);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
        </div>
        
        <nav className="sidebar-nav">
          <NavLink to="/workstations" className="nav-link">
            <span className="nav-icon">🖥️</span>
            <span>Workstations</span>
          </NavLink>
          <NavLink to="/queue" className="nav-link">
            <span className="nav-icon">⏳</span>
            <span>Queue</span>
          </NavLink>
          <NavLink to="/logs" className="nav-link">
            <span className="nav-icon">📝</span>
            <span>Logs</span>
          </NavLink>
          <NavLink to="/screenshots" className="nav-link">
            <span className="nav-icon">📷</span>
            <span>Screenshots</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="connection-status">
            <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`} />
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
          <div className="user-info">
            <span className="user-email">{user?.email}</span>
            <button onClick={logout} className="btn-text">
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
