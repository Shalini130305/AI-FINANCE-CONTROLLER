import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth Services
export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },
  getCurrentUser: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

// Transactions Services
export const transactionService = {
  getAll: async (params = {}) => {
    const res = await api.get('/transactions', { params });
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/transactions', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/transactions/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/transactions/${id}`);
    return res.data;
  },
  importCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/transactions/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  seedData: async () => {
    const res = await api.post('/transactions/seed');
    return res.data;
  },
};

// Budgets Services
export const budgetService = {
  getAll: async () => {
    const res = await api.get('/budgets');
    return res.data;
  },
  createOrUpdate: async (data) => {
    const res = await api.post('/budgets', data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/budgets/${id}`);
    return res.data;
  },
};

// Dashboard Service
export const dashboardService = {
  getOverview: async (params = {}) => {
    const res = await api.get('/dashboard', { params });
    return res.data;
  },
};

// Reports Service
export const reportsService = {
  getReport: async (params) => {
    const res = await api.get('/reports', { params });
    return res.data;
  },
};

// AI Insights & Assistant Services
export const aiService = {
  getInsights: async () => {
    const res = await api.get('/insights');
    return res.data;
  },
  triggerAnalysis: async () => {
    const res = await api.post('/ai/analyze');
    return res.data;
  },
  askChat: async (question) => {
    const res = await api.post('/ai/chat', { question });
    return res.data;
  },
};

export default api;
