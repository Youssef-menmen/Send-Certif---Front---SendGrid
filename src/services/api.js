import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// ── Instance principale ───────────────────────────────────────────────────────
const api = axios.create({ baseURL: API_BASE_URL, timeout: 120000 });
const healthApi = axios.create({ baseURL: API_BASE_URL, timeout: 4000 });

// Injecte automatiquement le token JWT dans chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirige vers /login si le token est expiré (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const response = await api.post('/auth/change-password', { currentPassword, newPassword });
  return response.data;
};

// ── Gestion admins ────────────────────────────────────────────────────────────
export const getAllAdmins = async () => {
  const response = await api.get('/admins');
  return response.data;
};

export const createAdmin = async (data) => {
  const response = await api.post('/admins', data);
  return response.data;
};

export const deactivateAdmin = async (id) => {
  const response = await api.put(`/admins/${id}/deactivate`);
  return response.data;
};

export const reactivateAdmin = async (id) => {
  const response = await api.put(`/admins/${id}/reactivate`);
  return response.data;
};

// ── Certificats ───────────────────────────────────────────────────────────────
export const sendCertificates = async (files, emailSubject, emailBody, onProgress) => {
  const formData = new FormData();
  files.forEach(file => formData.append('files', file));
  formData.append('emailSubject', emailSubject);
  formData.append('emailBody', emailBody);

  const response = await api.post('/emails/send', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
  return response.data;
};

// ── Historique ────────────────────────────────────────────────────────────────
export const getLogs = async () => (await api.get('/emails/logs')).data;
export const clearHistory = async () => (await api.delete('/emails/logs')).data;

// ── Statistiques ──────────────────────────────────────────────────────────────
export const getDashboardStats = async () => (await api.get('/emails/stats')).data;

// ── Export ────────────────────────────────────────────────────────────────────
export const exportExcel = () => {
  const token = localStorage.getItem('token');
  const url = `${API_BASE_URL}/export/excel`;
  // Ouvre dans un nouvel onglet avec le token en query param
  // (axios ne gère pas bien le download de fichiers binaires)
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', '');
  // Fetch avec le token pour télécharger
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then(r => r.blob())
    .then(blob => {
      const blobUrl = URL.createObjectURL(blob);
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    });
};

export const exportCsv = () => {
  const token = localStorage.getItem('token');
  const url = `${API_BASE_URL}/export/csv`;
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then(r => r.blob())
    .then(blob => {
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', `historique_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    });
};

// ── Health ────────────────────────────────────────────────────────────────────
export const checkBackendHealth = async () => {
  try {
    const r = await healthApi.get('/emails/health');
    return r.data?.status === 'UP';
  } catch { return false; }
};

// ── Auth helpers ──────────────────────────────────────────────────────────────
export const isAuthenticated = () => !!localStorage.getItem('token');
export const getStoredAdmin = () => {
  try { return JSON.parse(localStorage.getItem('admin')); } catch { return null; }
};
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('admin');
  window.location.href = '/login';
};

export default api;
