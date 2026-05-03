import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/api';

function Dashboard({ backendOnline }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await getDashboardStats();
        setStats(data);
        setError(null);
      } catch (err) {
        setError('Impossible de charger les statistiques. Le backend est-il démarré ?');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>Tableau de bord</h2>
        <p>Vue d'ensemble de l'activité d'envoi de certificats</p>
      </div>

      {backendOnline === false && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>
            <strong>Backend non accessible</strong> — Assurez-vous que Spring Boot est démarré
            sur <code>http://localhost:8080</code>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: 'var(--gray-600)' }}>Chargement des statistiques...</p>
        </div>
      ) : error ? (
        <div className="alert alert-warning"><span>⚠️</span><span>{error}</span></div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-label">Total envoyés</div>
            <div className="stat-value">{stats?.totalSent ?? 0}</div>
            <div className="stat-sub">Tous les envois</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Succès</div>
            <div className="stat-value success">{stats?.successCount ?? 0}</div>
            <div className="stat-sub">Emails délivrés</div>
          </div>
          <div className="stat-card error">
            <div className="stat-label">Échecs</div>
            <div className="stat-value error">{stats?.failureCount ?? 0}</div>
            <div className="stat-sub">Erreurs d'envoi</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-label">Taux de succès</div>
            <div className="stat-value" style={{ color: 'var(--gold)' }}>{stats?.successRate ?? 0}%</div>
            <div className="stat-sub">Performance globale</div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '18px', fontSize: '16px', fontWeight: '600' }}>Actions rapides</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/upload" className="btn btn-primary btn-lg"><span>📤</span>Envoyer des certificats</Link>
          <Link to="/history" className="btn btn-outline"><span>📋</span>Voir l'historique</Link>
          <Link to="/guide" className="btn btn-outline"><span>📖</span>Guide de configuration</Link>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: '600' }}>Comment ça fonctionne</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {[
            { step: '1', icon: '📁', title: 'Préparez les PDF', desc: 'Nommez chaque fichier avec l\'email : amine@gmail.com.pdf' },
            { step: '2', icon: '⚙️', title: 'Configurez l\'email', desc: 'Définissez l\'objet et le message personnalisé' },
            { step: '3', icon: '🚀', title: 'Lancez l\'envoi', desc: 'Le système extrait les emails et envoie chaque PDF' },
            { step: '4', icon: '📊', title: 'Consultez l\'historique', desc: 'Vérifiez les succès et échecs dans l\'onglet Historique' },
          ].map(({ step, icon, title, desc }) => (
            <div key={step} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--navy)', color: 'var(--gold-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', flexShrink: 0 }}>
                {step}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>{icon} {title}</div>
                <div style={{ fontSize: '13px', color: 'var(--gray-600)', lineHeight: '1.5' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
