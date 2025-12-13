import axios from "axios";

// Use relative URL to work with same origin in production
const api = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
    "Expires": "0"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Add timestamp to prevent caching
  config.params = { ...config.params, _t: Date.now() };
  return config;
});

export default api;
