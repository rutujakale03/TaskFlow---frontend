import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("taskflow_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },
  login: async (data) => {
    const res = await api.post("/auth/login", data);
    return res.data;
  },
  getUsers: async () => {
    const res = await api.get("/auth/users");
    return res.data;
  },
};

export const taskService = {
  getTasks: async (params = {}) => {
    const cleanParams = {};
    if (params.status && params.status !== "All") cleanParams.status = params.status;
    if (params.search) cleanParams.search = params.search;
    if (params.sort_by) cleanParams.sort_by = params.sort_by;
    if (params.user_id) cleanParams.user_id = params.user_id;

    const response = await api.get("/tasks", { params: cleanParams });
    return response.data;
  },

  getStats: async (userId = null) => {
    const params = userId ? { user_id: userId } : {};
    const response = await api.get("/tasks/stats", { params });
    return response.data;
  },

  createTask: async (taskData) => {
    const response = await api.post("/tasks", taskData);
    return response.data;
  },

  updateTask: async (id, taskData) => {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data;
  },

  deleteTask: async (id) => {
    await api.delete(`/tasks/${id}`);
  },
};
