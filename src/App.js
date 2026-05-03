import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { checkBackendHealth, isAuthenticated, getStoredAdmin, logout } from './services/api';
import LoginPage   from './pages/LoginPage';
import Dashboard   from './pages/Dashboard';
import UploadPage  from './pages/UploadPage';
import HistoryPage from './pages/HistoryPage';
import GuidePage   from './pages/GuidePage';
import AdminsPage  from './pages/AdminsPage';
import './styles/global.css';

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout() {
  const [backendOnline, setBackendOnline] = useState(null);
  const currentAdmin = getStoredAdmin();

  useEffect(() => {
    const check = async () => setBackendOnline(await checkBackendHealth());
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, []);

  const handleLogout = () => {
    if (window.confirm('Voulez-vous vous déconnecter ?')) logout();
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>🎓 CertSender</h1>
          <p>Envoi automatique de certificats</p>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
            <span className="nav-icon">📊</span><span>Tableau de bord</span>
          </NavLink>
          <NavLink to="/upload" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📤</span><span>Envoyer certificats</span>
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📋</span><span>Historique</span>
          </NavLink>
          {currentAdmin?.role === 'SUPER_ADMIN' && (
            <NavLink to="/admins" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">👥</span><span>Administrateurs</span>
            </NavLink>
          )}
          <NavLink to="/guide" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📖</span><span>Guide configuration</span>
          </NavLink>
        </nav>

        <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', marginBottom: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: currentAdmin?.role === 'SUPER_ADMIN' ? 'var(--gold)' : 'rgba(255,255,255,0.2)', color: currentAdmin?.role === 'SUPER_ADMIN' ? 'var(--navy)' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', flexShrink: 0 }}>
              {currentAdmin?.username?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--white)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentAdmin?.fullName || currentAdmin?.username}
              </div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>
                {currentAdmin?.role === 'SUPER_ADMIN' ? '⭐ Super Admin' : '👤 Admin'}
              </div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', fontSize: '12px', padding: '7px', color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.15)', justifyContent: 'center' }}>
            🚪 Déconnexion
          </button>
        </div>

        <div className="sidebar-status">
          <div className="status-indicator">
            <div className={`status-dot ${backendOnline === null ? '' : backendOnline ? 'online' : 'offline'}`} />
            <span>{backendOnline === null ? 'Connexion...' : backendOnline ? 'Backend connecté' : 'Backend hors ligne'}</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/"        element={<Dashboard backendOnline={backendOnline} />} />
          <Route path="/upload"  element={<UploadPage backendOnline={backendOnline} />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/admins"  element={<AdminsPage currentAdmin={currentAdmin} />} />
          <Route path="/guide"   element={<GuidePage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
