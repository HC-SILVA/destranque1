import axios from "axios";

interface ApiErrorResponse {
  message?: string;
  error?: string;
  errors?: { msg?: string; path?: string; param?: string }[];
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) return fallback;

  const data = error.response?.data;
  if (data?.errors?.length) {
    const fields = [...new Set(data.errors.map((item) => item.path || item.param).filter(Boolean))];
    if (fields.length) return `${data.message || "Dados inválidos"}: ${fields.join(", ")}.`;
  }
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (data?.errors?.length) {
    const fields = [...new Set(data.errors.map((item) => item.path || item.param).filter(Boolean))];
    return fields.length ? `Confira os campos: ${fields.join(", ")}.` : "Confira os dados informados.";
  }
  return fallback;
}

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
