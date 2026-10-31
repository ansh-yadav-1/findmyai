import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("findmyai_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle expired/invalid tokens
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If a 401 occurs and a token was stored, clear it to avoid stale session loops
      const hadToken = !!localStorage.getItem("findmyai_token");
      if (hadToken) {
        localStorage.removeItem("findmyai_token");
        localStorage.removeItem("findmyai_user");
        // Dispatch custom event so AuthContext can handle logout without window.location reload loop
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  register: async (userData) => {
    const response = await API.post("/auth/register", userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await API.post("/auth/login", credentials);
    return response.data;
  },

  getMe: async () => {
    const response = await API.get("/auth/me");
    return response.data;
  },
};

// Collections API endpoints
export const collectionsAPI = {
  getCollections: async () => {
    const response = await API.get("/collections");
    return response.data;
  },

  getCollectionById: async (collectionId) => {
    const response = await API.get(`/collections/${collectionId}`);
    return response.data;
  },

  createCollection: async ({ name, description }) => {
    const response = await API.post("/collections", { name, description });
    return response.data;
  },

  updateCollection: async (collectionId, { name, description }) => {
    const response = await API.patch(`/collections/${collectionId}`, {
      name,
      description,
    });
    return response.data;
  },

  deleteCollection: async (collectionId) => {
    const response = await API.delete(`/collections/${collectionId}`);
    return response.data;
  },

  addTool: async (collectionId, toolId) => {
    const response = await API.post(`/collections/${collectionId}/tools`, {
      toolId,
    });
    return response.data;
  },

  removeTool: async (collectionId, toolId) => {
    const response = await API.delete(
      `/collections/${collectionId}/tools/${toolId}`
    );
    return response.data;
  },
};

// Tools API endpoints
export const toolsAPI = {
  getTools: async (params = {}) => {
    const response = await API.get("/tools", { params });
    return response.data;
  },

  getToolById: async (toolId) => {
    const response = await API.get(`/tools/${toolId}`);
    return response.data;
  },

  findToolsByTask: async (task) => {
    const response = await API.get("/tools/find", {
      params: { task },
    });
    return response.data;
  },
};

export default API;
