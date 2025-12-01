import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('section8_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('section8_token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verifyToken: (token) => api.get('/auth/verify', {
    headers: { Authorization: `Bearer ${token}` }
  }).then(response => response.data.user),
};

export const dosService = {
  getActiveAttacks: () => api.get('/dos/attacks'),
  startHttpFlood: (params) => api.post('/dos/http-flood', params),
  startSynFlood: (params) => api.post('/dos/syn-flood', params),
  startUdpFlood: (params) => api.post('/dos/udp-flood', params),
  stopAttack: (attackId) => api.post(`/dos/stop/${attackId}`),
  getAttackStatus: (attackId) => api.get(`/dos/attack/${attackId}`),
  getSystemStats: () => api.get('/dos/stats'),
  emergencyStop: () => api.post('/dos/emergency-stop'),
};

export const analyticsService = {
  getHistory: (params) => api.get('/analytics/history', { params }),
  getAttackDetails: (attackId) => api.get(`/analytics/attack/${attackId}/details`),
  getSystemMetrics: () => api.get('/analytics/system'),
  getSummary: (timeframe) => api.get('/analytics/summary', { params: { timeframe } }),
  exportReport: (params) => api.get('/analytics/export', { params }),
};

export default api;
