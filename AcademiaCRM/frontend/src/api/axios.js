import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

/**
 * Axios instance pre-configured with base URL and JWT interceptor.
 * Falls back to relative path (/api) to use the Vite dev proxy.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 → auto logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Typed API endpoint helpers
export const authAPI = {
  login:    (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
};

export const leadsAPI = {
  getAll:  () => api.get('/api/leads'),
  create:  (data) => api.post('/api/leads', data),
  update:  (id, data) => api.put(`/api/leads/${id}`, data),
  remove:  (id) => api.delete(`/api/leads/${id}`),
};

export const meetingsAPI = {
  getAll:  () => api.get('/api/meetings'),
  create:  (data) => api.post('/api/meetings', data),
  update:  (id, data) => api.put(`/api/meetings/${id}`, data),
  remove:  (id) => api.delete(`/api/meetings/${id}`),
};

export const proposalsAPI = {
  getAll:  () => api.get('/api/proposals'),
  create:  (data) => api.post('/api/proposals', data),
  update:  (id, data) => api.put(`/api/proposals/${id}`, data),
  remove:  (id) => api.delete(`/api/proposals/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats'),
};
