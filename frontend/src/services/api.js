import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5003/api";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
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
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  logout: () => api.post("/auth/logout"),
  refresh: () => api.post("/auth/refresh"),
  profile: () => api.get("/auth/profile"),
};

// Analysis API
export const analysisAPI = {
  // File analysis
  analyzeFile: (formData) => {
    // For file uploads, we need to set the correct content type
    return api.post("/analysis/analyze", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Get analysis history
  getHistory: (params) => api.get("/analysis/history", { params }),

  // Get specific analysis
  getById: (id) => api.get(`/analysis/${id}`),

  // Delete analysis
  delete: (id) => api.delete(`/analysis/${id}`),

  // Get supported file types
  getSupportedTypes: () => api.get("/analysis/supported-types"),
};

// Reports API
export const reportsAPI = {
  getAll: (params) => api.get("/reports", { params }),
  getById: (id) => api.get(`/reports/${id}`),
  create: (reportData) => api.post("/reports", reportData),
  update: (id, reportData) => api.put(`/reports/${id}`, reportData),
  delete: (id) => api.delete(`/reports/${id}`),
};

// Users API
export const usersAPI = {
  getAll: (params) => api.get("/users", { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
  changePassword: (id, passwordData) =>
    api.put(`/users/${id}/password`, passwordData),
};

export default api;
