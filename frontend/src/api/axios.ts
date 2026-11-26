import axios from "axios";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  // Адрес API берём из .env (VITE_API_URL), чтобы после деплоя не править код
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  // Берём токен прямо из Zustand-стора, а не парсим localStorage руками
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Токен живёт 15 минут. Когда он истёк, бэкенд отвечает 401 —
    // выходим из аккаунта, и ProtectedRoute перекинет на /login
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export default api;
