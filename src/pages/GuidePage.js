import React, { useState } from 'react';

function GuidePage() {
  const [open, setOpen] = useState(null);
  const toggle = (id) => setOpen(prev => prev === id ? null : id);

  return (
    <div>
      <div className="page-header">
        <h2>Guide de configuration</h2>
        <p>Comment configurer SendGrid pour l'envoi d'emails</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: '24px' }}>
        <span>ℹ️</span>
        <div>
          Cette application utilise <strong>SendGrid</strong> pour envoyer les emails.
          SendGrid fonctionne via HTTPS (port 443), ce qui évite les blocages SMTP
          des hébergeurs comme Render.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

        <Section icon="🎯" title="Pourquoi SendGrid ?" open={open === 'why'} onToggle={() => toggle('why')}>
          <p>Les hébergeurs gratuits comme <strong>Render</strong> bloquent les ports SMTP (465, 587)
          utilisés par Gmail pour envoyer des emails directement.</p>
          <br />
          <p>SendGrid est un service professionnel d'envoi d'emails qui passe par
          <strong> HTTPS (port 443)</strong> — jamais bloqué. Il gère lui-même
          la connexion SMTP vers les boîtes des destinataires.</p>
          <br />
          <div className="alert alert-success">
            ✅ <strong>Plan gratuit SendGrid :</strong> 100 emails/jour, sans limite de durée, sans carte bancaire.
          </div>
        </Section>

        <Section icon="📝" title="Étape 1 — Créer un compte SendGrid" open={open === 'account'} onToggle={() => toggle('account')}>
          <ol style={{ paddingLeft: '20px', lineHeight: '2.5' }}>
            <li>Allez sur <a href="https://sendgrid.com" target="_blank" rel="noreferrer" style={{ color: 'var(--navy)', fontWeight: '600' }}>sendgrid.com</a> → cliquez <strong>Start for Free</strong></li>
            <li>Créez votre compte avec votre email professionnel</li>
            <li>Confirmez votre email (vérifiez les spams)</li>
            <li>Connectez-vous au dashboard SendGrid</li>
          </ol>
        </Section>

        <Section icon="✉️" title="Étape 2 — Vérifier votre email expéditeur" open={open === 'sender'} onToggle={() => toggle('sender')}>
          <p style={{ marginBottom: '12px' }}>SendGrid doit vérifier l'email depuis lequel vous envoyez les certificats.</p>
          <ol style={{ paddingLeft: '20px', lineHeight: '2.5' }}>
            <li>Dans le dashboard SendGrid → <strong>Settings</strong> → <strong>Sender Authentication</strong></li>
            <li>Cliquez <strong>Verify a Single Sender</strong></li>
            <li>Remplissez : From Name (ex: "Administration"), From Email (votre Gmail)</li>
            <li>Cliquez <strong>Create</strong></li>
            <li>SendGrid envoie un email de vérification à votre adresse</li>
            <li>Cliquez le lien dans cet email → ✅ votre email est vérifié</li>
          </ol>
          <div className="alert alert-warning" style={{ marginTop: '12px' }}>
            ⚠️ Sans cette étape, tous les envois échoueront avec l'erreur "Forbidden".
          </div>
        </Section>

        <Section icon="🔑" title="Étape 3 — Générer la clé API" open={open === 'apikey'} onToggle={() => toggle('apikey')}>
          <ol style={{ paddingLeft: '20px', lineHeight: '2.5' }}>
            <li>Dashboard SendGrid → <strong>Settings</strong> → <strong>API Keys</strong></li>
            <li>Cliquez <strong>Create API Key</strong></li>
            <li>Nom : <code>CertSender</code></li>
            <li>Permission : <strong>Full Access</strong></li>
            <li>Cliquez <strong>Create & View</strong></li>
            <li>Copiez la clé (commence par <code>SG.</code>) — elle ne s'affiche qu'une seule fois !</li>
          </ol>
          <Code>{`# Exemple de clé API SendGrid
SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`}</Code>
          <div className="alert alert-error" style={{ marginTop: '12px' }}>
            🚨 Ne partagez jamais cette clé. Ne la mettez pas sur GitHub.
            Stockez-la uniquement dans les variables d'environnement Render.
          </div>
        </Section>

        <Section icon="⚙️" title="Étape 4 — Configurer Render avec la clé API" open={open === 'render'} onToggle={() => toggle('render')}>
          <p style={{ marginBottom: '12px' }}>Dans le dashboard Render → votre service backend → <strong>Environment</strong>, ajoutez ces variables :</p>
          <div className="table-container" style={{ marginBottom: '16px' }}>
            <table>
              <thead><tr><th>Clé</th><th>Valeur</th></tr></thead>
              <tbody>
                <tr><td><code>SENDGRID_API_KEY</code></td><td>Votre clé SG.xxxx...</td></tr>
                <tr><td><code>SENDGRID_FROM_EMAIL</code></td><td>votre-email@gmail.com (vérifié dans SendGrid)</td></tr>
                <tr><td><code>SENDGRID_FROM_NAME</code></td><td>Administration (ou votre nom)</td></tr>
              </tbody>
            </table>
          </div>
          <p>Cliquez <strong>Save Changes</strong> → Render redémarre automatiquement.</p>
        </Section>

        <Section icon="🧪" title="Étape 5 — Tester en local" open={open === 'local'} onToggle={() => toggle('local')}>
          <p style={{ marginBottom: '12px' }}>Dans <code>application.properties</code> (local), mettez votre clé API :</p>
          <Code>{`sendgrid.api.key=SG.votre-cle-api-ici
sendgrid.from.email=votre-email@gmail.com
sendgrid.from.name=Administration`}</Code>
          <p style={{ marginTop: '12px' }}>Relancez Spring Boot avec <code>mvn spring-boot:run</code> et testez l'envoi d'un certificat.</p>
        </Section>

        <Section icon="📊" title="Limites du plan gratuit SendGrid" open={open === 'limits'} onToggle={() => toggle('limits')}>
          <div className="table-container">
            <table>
              <thead><tr><th>Limite</th><th>Plan Gratuit</th><th>Plan Pro (15$/mois)</th></tr></thead>
              <tbody>
                <tr><td>Emails/jour</td><td>100</td><td>40 000</td></tr>
                <tr><td>Durée</td><td>Illimitée</td><td>Illimitée</td></tr>
                <tr><td>Pièces jointes</td><td>✅ Oui</td><td>✅ Oui</td></tr>
                <tr><td>Statistiques</td><td>Basiques</td><td>Avancées</td></tr>
              </tbody>
            </table>
          </div>
          <br />
          <p>Pour dépasser 100 emails/jour, passez au plan <strong>Essentials</strong> (15$/mois = 40 000 emails/mois).</p>
        </Section>

      </div>
    </div>
  );
}

function Section({ icon, title, open, onToggle, children }) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <button onClick={onToggle} style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '18px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '600', fontSize: '15px', color: 'var(--navy)' }}>
          <span style={{ fontSize: '20px' }}>{icon}</span>{title}
        </span>
        <span style={{ fontSize: '20px', color: 'var(--gray-400)', transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>⌄</span>
      </button>
      {open && (
        <div style={{ padding: '0 24px 24px', borderTop: '1px solid var(--gray-200)', paddingTop: '20px', fontSize: '14px', lineHeight: '1.7' }}>
          {children}
        </div>
      )}
    </div>
  );
}

function Code({ children }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position: 'relative', marginTop: '8px' }}>
      <pre style={{ background: 'var(--navy)', color: '#a8d8a8', padding: '16px 20px', borderRadius: '10px', fontSize: '13px', fontFamily: 'var(--font-mono)', lineHeight: '1.8', overflow: 'auto', whiteSpace: 'pre-wrap' }}>
        {children}
      </pre>
      <button onClick={() => { navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.7)', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>
        {copied ? '✓ Copié' : 'Copier'}
      </button>
    </div>
  );
}

export default GuidePage;
