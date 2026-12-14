
import axios from "axios";

// ========================================
// KONFIGURASI URL BACKEND SI-TAMU
// ========================================

export const API_URL =
  (
    import.meta.env.VITE_API_URL ||
    "https://si-tamu-dinsosppkbdanp3a-kabwonogiri-production.up.railway.app/api"
  ).replace(/\/+$/, "");

// ========================================
// AXIOS INSTANCE
// ========================================

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ========================================
// REQUEST INTERCEPTOR
// Mengirim token autentikasi
// ========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sitamu_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ========================================
// RESPONSE INTERCEPTOR
// Menangani error autentikasi
// ========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("sitamu_token");
      localStorage.removeItem("sitamu_user");
    }

    return Promise.reject(error);
  }
);

// ========================================
// EXPORT API
// ========================================

export default api;