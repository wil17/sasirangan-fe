import { create } from "zustand";
import api from "../services/api";

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: localStorage.getItem("token") || null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token, user, isLoading: false });
      return { success: true, user };
    } catch (err) {
      const message = err.response?.data?.message || "Login gagal.";
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post("/auth/register", data);
      const { token, user } = res.data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token, user, isLoading: false });
      return { success: true, user };
    } catch (err) {
      const message = err.response?.data?.message || "Registrasi gagal.";
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (_) {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ user: null, token: null });
  },

  isAuthenticated: () => !!get().token,
  isBuyer: () => get().user?.role === "buyer",
  isSeller: () => get().user?.role === "seller",
  isAdmin: () => get().user?.role === "admin",
}));

export default useAuthStore;
