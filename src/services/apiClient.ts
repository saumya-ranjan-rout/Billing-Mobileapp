import axios from "axios";
import { store } from "../store/store";

const API_BASE = "http://192.168.29.179:3001";

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// 🔐 Attach token automatically
apiClient.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
