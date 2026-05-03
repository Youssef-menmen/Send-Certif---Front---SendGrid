import React, { useState, useRef } from 'react';
import { sendCertificates } from '../services/api';

function UploadPage({ backendOnline }) {
  const [files, setFiles] = useState([]);
  const [emailSubject, setEmailSubject] = useState('Votre certificat de formation');
  const [emailBody, setEmailBody] = useState(
    `Bonjour,\n\nVeuillez trouver ci-joint votre certificat de formation.\n\nCe certificat atteste de votre participation et réussite à notre programme.\n\nCordialement,\nL'équipe de formation`
  );
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const extractEmail = (fileName) => {
    if (!fileName || !fileName.toLowerCase().endsWith('.pdf')) return null;
    const withoutPdf = fileName.slice(0, -4);
    if (withoutPdf.includes('@') && withoutPdf.includes('.')) {
      const parts = withoutPdf.split('@');
      if (parts.length === 2 && parts[0] && parts[1].includes('.')) return withoutPdf.toLowerCase();
    }
    return null;
  };

  const handleFiles = (newFiles) => {
    const fileArray = Array.from(newFiles).filter(f => f.name.toLowerCase().endsWith('.pdf'));
    setFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name));
      return [...prev, ...fileArray.filter(f => !existingNames.has(f.name))];
    });
    setResults(null);
    setError(null);
  };

  const removeFile = (index) => setFiles(prev => prev.filter((_, i) => i !== index));

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);
  const handleDrop = (e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); };

  const handleSend = async () => {
    if (files.length === 0) { setError('Veuillez sélectionner au moins un fichier PDF.'); return; }
    if (!emailSubject.trim()) { setError('L\'objet de l\'email est obligatoire.'); return; }
    const validFiles = files.filter(f => extractEmail(f.name) !== null);
    if (validFiles.length === 0) { setError('Aucun fichier valide (les noms doivent être email@domaine.ext.pdf).'); return; }

    try {
      setSending(true); setError(null); setProgress(0);
      const summary = await sendCertificates(files, emailSubject, emailBody, (p) => setProgress(p));
      setResults(summary); setProgress(100);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de l\'envoi.');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setFiles([]); setResults(null); setError(null); setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validCount = files.filter(f => extractEmail(f.name) !== null).length;
  const invalidCount = files.length - validCount;

  return (
    <div>
      <div className="page-header">
        <h2>Envoyer des certificats</h2>
        <p>Sélectionnez les PDF nommés avec les emails des étudiants</p>
      </div>

      {backendOnline === false && (
        <div className="alert alert-error">
          <span>⚠️</span><strong>Backend non accessible — </strong>Démarrez Spring Boot avant d'envoyer.
        </div>
      )}

      <div className="hint-box">
        <strong>💡 Convention :</strong> Chaque PDF doit être nommé avec l'email de l'étudiant.
        Exemple : <code>amine@gmail.com.pdf</code>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* Colonne gauche : Upload */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '15px', fontWeight: '600' }}>1. Sélectionnez les fichiers PDF</h3>
            <div
              className={`drop-zone ${dragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input ref={fileInputRef} type="file" multiple accept=".pdf"
                onChange={(e) => handleFiles(e.target.files)} style={{ display: 'none' }} />
              <span className="drop-icon">📁</span>
              <h3>Glissez les PDF ici</h3>
              <p>ou cliquez pour sélectionner</p>
            </div>

            {files.length > 0 && (
              <div style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <span className="badge badge-success">✓ {validCount} valide{validCount > 1 ? 's' : ''}</span>
                {invalidCount > 0 && <span className="badge badge-error">⚠ {invalidCount} invalide{invalidCount > 1 ? 's' : ''}</span>}
                <button className="btn btn-outline" style={{ padding: '3px 10px', fontSize: '12px' }}
                  onClick={(e) => { e.stopPropagation(); handleReset(); }}>Tout effacer</button>
              </div>
            )}
          </div>

          {files.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '14px', fontSize: '14px', fontWeight: '600' }}>
                Fichiers sélectionnés ({files.length})
              </h3>
              <div className="file-list" style={{ maxHeight: '320px', overflowY: 'auto' }}>
                {files.map((file, index) => {
                  const email = extractEmail(file.name);
                  return (
                    <div key={index} className="file-item">
                      <span className="file-item-icon">📄</span>
                      <div className="file-item-info">
                        <div className="file-item-name">{file.name}</div>
                        <div className={`file-item-email ${email ? 'valid' : 'invalid'}`}>
                          {email ? `→ ${email}` : '⚠ Nom invalide'}
                        </div>
                      </div>
                      <button className="file-remove" onClick={() => removeFile(index)}>×</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Colonne droite : Email config + envoi */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '15px', fontWeight: '600' }}>2. Configurez l'email</h3>
            <div className="form-group">
              <label className="form-label">Objet de l'email <span>*obligatoire</span></label>
              <input type="text" className="form-input" value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)} placeholder="Ex: Votre certificat de formation" />
            </div>
            <div className="form-group">
              <label className="form-label">Corps du message <span>(utilisez {'{email}'} pour personnaliser)</span></label>
              <textarea className="form-textarea" value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)} style={{ minHeight: '160px' }} />
            </div>
            <div className="hint-box" style={{ marginBottom: 0, fontSize: '12px' }}>
              Variables : <code>{'{email}'}</code> → email étudiant, <code>{'{date}'}</code> → date du jour
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '16px', fontSize: '15px', fontWeight: '600' }}>3. Lancer l'envoi</h3>
            {error && <div className="alert alert-error"><span>❌</span><span>{error}</span></div>}
            {sending && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span>Upload en cours...</span><span>{progress}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                </div>
                <p style={{ fontSize: '12px', color: 'var(--gray-600)', marginTop: '6px' }}>
                  ⏳ Ne fermez pas cette page...
                </p>
              </div>
            )}
            <button className="btn btn-gold btn-lg" onClick={handleSend}
              disabled={sending || files.length === 0 || backendOnline === false}
              style={{ width: '100%', justifyContent: 'center' }}>
              {sending ? (
                <><div className="spinner" style={{ borderTopColor: 'var(--navy)' }} />Envoi en cours...</>
              ) : (
                <>🚀 Envoyer {validCount} certificat{validCount > 1 ? 's' : ''}</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Résultats */}
      {results && (
        <div className="card" style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Résultats</h3>
            <button className="btn btn-outline" onClick={handleReset} style={{ fontSize: '13px' }}>Nouvel envoi</button>
          </div>
          <div className="stats-grid" style={{ marginBottom: '20px' }}>
            <div className="stat-card total"><div className="stat-label">Total</div><div className="stat-value">{results.totalFiles}</div></div>
            <div className="stat-card success"><div className="stat-label">Succès</div><div className="stat-value success">{results.successCount}</div></div>
            <div className="stat-card error"><div className="stat-label">Échecs</div><div className="stat-value error">{results.failureCount}</div></div>
          </div>
          <div className="result-grid">
            {results.results?.map((r, i) => (
              <div key={i} className={`result-item ${r.success ? 'success' : 'error'}`}>
                <span className="result-icon">{r.success ? '✅' : '❌'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="result-email">{r.email}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-600)' }}>{r.fileName}</div>
                </div>
                <span style={{ fontSize: '12px', color: r.success ? 'var(--success)' : 'var(--error)' }}>{r.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadPage;
