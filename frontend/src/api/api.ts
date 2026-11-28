import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Interceptor para adicionar o token JWT automaticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para tratar erros de forma amigável
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Erros vindos da API
      console.error("Erro da API:", error.response.data);
    } else {
      // Erros de rede ou inesperados
      console.error("Erro inesperado:", error);
    }
    return Promise.reject(error);
  }
);

export default api;
