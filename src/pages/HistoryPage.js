import React, { useState, useEffect } from 'react';
import { getLogs, clearHistory, exportExcel, exportCsv } from '../services/api';

function HistoryPage() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [filter, setFilter]   = useState('ALL');
  const [clearing, setClearing] = useState(false);
  const [exportMsg, setExportMsg] = useState(null);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setLogs(await getLogs());
      setError(null);
    } catch { setError('Impossible de charger l\'historique.'); }
    finally { setLoading(false); }
  };

  const handleClear = async () => {
    if (!window.confirm('Supprimer tout l\'historique ?')) return;
    try { setClearing(true); await clearHistory(); setLogs([]); }
    catch { setError('Erreur lors de la suppression.'); }
    finally { setClearing(false); }
  };

  const handleExport = async (type) => {
    try {
      setExportMsg('Export en cours...');
      if (type === 'excel') exportExcel();
      else exportCsv();
      setTimeout(() => setExportMsg(null), 3000);
    } catch { setExportMsg('Erreur lors de l\'export.'); }
  };

  const formatDate = (d) => d
    ? new Date(d).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })
    : '—';

  const filteredLogs = filter === 'ALL' ? logs : logs.filter(l => l.status === filter);

  return (
    <div>
      <div className="page-header">
        <h2>Historique des envois</h2>
        <p>Tous les envois enregistrés dans la base de données</p>
      </div>

      {exportMsg && (
        <div className="alert alert-info" style={{ marginBottom: '16px' }}>
          <span>📥</span><span>{exportMsg}</span>
        </div>
      )}

      {/* Barre d'outils */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        
        {/* Filtres */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { value: 'ALL',     label: `Tous (${logs.length})` },
            { value: 'SUCCESS', label: `✓ Succès (${logs.filter(l => l.status === 'SUCCESS').length})` },
            { value: 'FAILED',  label: `✗ Échecs (${logs.filter(l => l.status === 'FAILED').length})` },
          ].map(({ value, label }) => (
            <button key={value}
              className={`btn ${filter === value ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '7px 16px', fontSize: '13px' }}
              onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>

        {/* Actions droite */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>

          {/* ─── BOUTON EXPORT ─── */}
          {logs.length > 0 && (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className="btn btn-gold"
                style={{ padding: '7px 14px', fontSize: '13px' }}
                onClick={() => handleExport('excel')}
                title="Télécharger en Excel (.xlsx)"
              >
                📊 Excel
              </button>
              <button
                className="btn btn-outline"
                style={{ padding: '7px 14px', fontSize: '13px' }}
                onClick={() => handleExport('csv')}
                title="Télécharger en CSV"
              >
                📄 CSV
              </button>
            </div>
          )}

          <button className="btn btn-outline" onClick={fetchLogs} disabled={loading}>
            🔄 Actualiser
          </button>
          {logs.length > 0 && (
            <button className="btn btn-danger" onClick={handleClear} disabled={clearing}>
              {clearing ? '...' : '🗑️ Effacer'}
            </button>
          )}
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ color: 'var(--gray-600)' }}>Chargement...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error"><span>⚠️</span><span>{error}</span></div>
      ) : filteredLogs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <h3>{logs.length === 0 ? 'Aucun envoi pour le moment' : 'Aucun résultat'}</h3>
            <p>{logs.length === 0 ? 'Les envois apparaîtront ici.' : 'Essayez un autre filtre.'}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Email étudiant</th><th>Fichier PDF</th>
                  <th>Session</th><th>Date d'envoi</th><th>Statut</th><th>Détails</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--gray-400)', fontSize: '12px' }}>{log.id}</td>
                    <td className="email-cell">{log.studentEmail || '—'}</td>
                    <td style={{ fontSize: '13px', color: 'var(--gray-600)' }}>{log.fileName}</td>
                    <td>
                      <code style={{ fontSize: '11px', background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px' }}>
                        {log.sessionId || '—'}
                      </code>
                    </td>
                    <td style={{ fontSize: '13px', whiteSpace: 'nowrap' }}>{formatDate(log.sentAt)}</td>
                    <td>
                      <span className={`badge badge-${log.status === 'SUCCESS' ? 'success' : log.status === 'FAILED' ? 'error' : 'pending'}`}>
                        {log.status === 'SUCCESS' ? '✓ Succès' : log.status === 'FAILED' ? '✗ Échec' : '⏳ Attente'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--error)', maxWidth: '200px' }}>
                      {log.errorMessage
                        ? <span title={log.errorMessage}>{log.errorMessage.length > 50 ? log.errorMessage.substring(0, 50) + '...' : log.errorMessage}</span>
                        : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '10px', textAlign: 'right' }}>
            {filteredLogs.length} enregistrement{filteredLogs.length > 1 ? 's' : ''}
          </p>
        </>
      )}
    </div>
  );
}

export default HistoryPage;
