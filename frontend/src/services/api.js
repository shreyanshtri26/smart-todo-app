import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const taskAPI = {
  // Task operations
  getAllTasks: () => api.get('/tasks/tasks/'),
  getTask: (id) => api.get(`/tasks/tasks/${id}/`),
  createTask: (data) => api.post('/tasks/tasks/', data),
  updateTask: (id, data) => api.patch(`/tasks/tasks/${id}/`, data),
  deleteTask: (id) => api.delete(`/tasks/tasks/${id}/`),
  
  // AI-powered operations
  getAISuggestions: () => api.post('/tasks/tasks/get_ai_suggestions/'),
  reprioritizeTasks: () => api.post('/tasks/tasks/reprioritize_tasks/'),
  getAnalytics: () => api.get('/tasks/tasks/analytics/'),
  
  // Categories
  getCategories: () => api.get('/tasks/categories/'),
  createCategory: (data) => api.post('/tasks/categories/', data),
  updateCategory: (id, data) => api.patch(`/tasks/categories/${id}/`, data),
  deleteCategory: (id) => api.delete(`/tasks/categories/${id}/`),
};

export const contextAPI = {
  // Context operations
  getAllContexts: () => api.get('/contexts/entries/'),
  getContext: (id) => api.get(`/contexts/entries/${id}/`),
  createContext: (data) => api.post('/contexts/entries/', data),
  deleteContext: (id) => api.delete(`/contexts/entries/${id}/`),
  
  // Insights
  getRecentInsights: (days = 7) => api.get(`/contexts/entries/recent_insights/?days=${days}`),
  
  // User preferences
  getPreferences: () => api.get('/contexts/preferences/'),
  updatePreferences: (data) => api.patch('/contexts/preferences/1/', data),
};

export default api;