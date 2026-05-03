import React, { useState, useEffect } from 'react';
import { getAllAdmins, createAdmin, deactivateAdmin, reactivateAdmin } from '../services/api';

function AdminsPage({ currentAdmin }) {
  const [admins, setAdmins]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [showForm, setShowForm]     = useState(false);
  const [formError, setFormError]   = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    username: '', password: '', fullName: '', email: '', role: 'ADMIN',
  });

  const isSuperAdmin = currentAdmin?.role === 'SUPER_ADMIN';

  useEffect(() => { fetchAdmins(); }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const data = await getAllAdmins();
      setAdmins(data);
      setError(null);
    } catch (e) {
      setError('Impossible de charger la liste des administrateurs.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setFormError('Le nom d\'utilisateur et le mot de passe sont obligatoires.');
      return;
    }
    try {
      setSubmitting(true); setFormError(null);
      await createAdmin(form);
      setFormSuccess(`Admin "${form.username}" créé avec succès !`);
      setForm({ username: '', password: '', fullName: '', email: '', role: 'ADMIN' });
      setShowForm(false);
      fetchAdmins();
      setTimeout(() => setFormSuccess(null), 4000);
    } catch (e) {
      setFormError(e.response?.data?.error || 'Erreur lors de la création.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id, username) => {
    if (!window.confirm(`Désactiver le compte de "${username}" ?`)) return;
    try {
      await deactivateAdmin(id);
      fetchAdmins();
    } catch (e) {
      alert(e.response?.data?.error || 'Erreur');
    }
  };

  const handleReactivate = async (id) => {
    try {
      await reactivateAdmin(id);
      fetchAdmins();
    } catch (e) {
      alert('Erreur lors de la réactivation');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div>
        <div className="page-header"><h2>Gestion des administrateurs</h2></div>
        <div className="alert alert-error">
          <span>🔒</span>
          <span>Accès réservé aux Super Administrateurs.</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Gestion des administrateurs</h2>
        <p>Créez et gérez les comptes d'accès à la plateforme</p>
      </div>

      {formSuccess && (
        <div className="alert alert-success"><span>✅</span><span>{formSuccess}</span></div>
      )}

      {/* Bouton + formulaire de création */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showForm ? '20px' : '0' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
            👥 Administrateurs actifs ({admins.length})
          </h3>
          <button
            className={showForm ? 'btn btn-outline' : 'btn btn-primary'}
            onClick={() => { setShowForm(f => !f); setFormError(null); }}
          >
            {showForm ? '✕ Annuler' : '+ Nouvel admin'}
          </button>
        </div>

        {/* Formulaire de création */}
        {showForm && (
          <form onSubmit={handleCreate} style={{
            background: 'var(--gray-100)', borderRadius: 'var(--radius)',
            padding: '20px', marginBottom: '20px',
          }}>
            <h4 style={{ marginBottom: '16px', fontSize: '14px', fontWeight: '600', color: 'var(--navy)' }}>
              Créer un nouveau compte administrateur
            </h4>

            {formError && (
              <div className="alert alert-error" style={{ marginBottom: '16px' }}>
                <span>⚠️</span><span>{formError}</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Nom d'utilisateur <span>*</span></label>
                <input type="text" className="form-input"
                  value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                  placeholder="ex: jdupont" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Mot de passe <span>*</span></label>
                <input type="password" className="form-input"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 caractères" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Nom complet</label>
                <input type="text" className="form-input"
                  value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Jean Dupont" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input type="email" className="form-input"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="jean@example.com" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Rôle</label>
                <select className="form-input"
                  value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="ADMIN">Admin — Envoi de certificats</option>
                  <option value="SUPER_ADMIN">Super Admin — Accès complet</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-gold" disabled={submitting}>
                {submitting ? 'Création...' : '✓ Créer le compte'}
              </button>
            </div>
          </form>
        )}

        {/* Table des admins */}
        {loading ? (
          <p style={{ color: 'var(--gray-600)', padding: '20px 0' }}>Chargement...</p>
        ) : error ? (
          <div className="alert alert-error"><span>⚠️</span><span>{error}</span></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Utilisateur</th><th>Nom complet</th><th>Email</th>
                  <th>Rôle</th><th>Créé le</th><th>Créé par</th>
                  <th>Dernière connexion</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins.map(admin => (
                  <tr key={admin.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          background: admin.role === 'SUPER_ADMIN' ? 'var(--gold)' : 'var(--navy)',
                          color: 'white', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: '13px', fontWeight: '700',
                        }}>
                          {admin.username.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: '500' }}>{admin.username}</span>
                        {admin.username === currentAdmin?.username && (
                          <span className="badge badge-pending" style={{ fontSize: '10px' }}>Vous</span>
                        )}
                      </div>
                    </td>
                    <td>{admin.fullName || '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{admin.email || '—'}</td>
                    <td>
                      <span className={`badge ${admin.role === 'SUPER_ADMIN' ? 'badge-pending' : 'badge-success'}`}>
                        {admin.role === 'SUPER_ADMIN' ? '⭐ Super Admin' : '👤 Admin'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{admin.createdAt}</td>
                    <td style={{ fontSize: '12px', color: 'var(--gray-600)' }}>{admin.createdBy || '—'}</td>
                    <td style={{ fontSize: '12px' }}>{admin.lastLogin}</td>
                    <td>
                      {admin.username !== currentAdmin?.username && (
                        admin.active ? (
                          <button
                            className="btn btn-danger"
                            style={{ padding: '5px 12px', fontSize: '12px' }}
                            onClick={() => handleDeactivate(admin.id, admin.username)}
                          >
                            Désactiver
                          </button>
                        ) : (
                          <button
                            className="btn btn-outline"
                            style={{ padding: '5px 12px', fontSize: '12px' }}
                            onClick={() => handleReactivate(admin.id)}
                          >
                            Réactiver
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminsPage;
