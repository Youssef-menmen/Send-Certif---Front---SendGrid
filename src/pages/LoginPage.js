import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [showPwd, setShowPwd]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await login(username, password);
      // Stocke le token et les infos admin dans localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('admin', JSON.stringify({
        username: data.username,
        fullName: data.fullName,
        role: data.role,
      }));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--gray-100)',
    }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '0 20px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '52px', marginBottom: '12px' }}>🎓</div>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: 'var(--navy)', letterSpacing: '-0.5px' }}>
            CertSender
          </h1>
          <p style={{ color: 'var(--gray-600)', fontSize: '14px', marginTop: '4px' }}>
            Plateforme d'envoi de certificats PDF
          </p>
        </div>

        {/* Carte de login */}
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px', color: 'var(--navy)' }}>
            Connexion administrateur
          </h2>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '20px' }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="form-group">
              <label className="form-label">Nom d'utilisateur</label>
              <input
                type="text"
                className="form-input"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                autoFocus
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(p => !p)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', fontSize: '16px',
                    color: 'var(--gray-400)',
                  }}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
            >
              {loading ? (
                <><div className="spinner" />Connexion...</>
              ) : (
                '🔐 Se connecter'
              )}
            </button>
          </form>

          <div style={{
            marginTop: '20px', padding: '12px 16px',
            background: 'var(--gold-pale)', borderRadius: 'var(--radius)',
            fontSize: '12px', color: 'var(--warning)',
          }}>
            <strong>Identifiants par défaut :</strong> admin / Admin@2024<br />
            Changez-les après votre première connexion.
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--gray-400)', marginTop: '20px' }}>
          CertSender v2.0 — Accès réservé aux administrateurs
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
