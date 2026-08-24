import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../services/api";
import type { ApiResponse, User } from "../types/api";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api.get<ApiResponse<User>>("/auth/me").then((res) => setUser(res.data.data)).catch(() => localStorage.removeItem("token")).finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    async login(email, password) {
      const res = await api.post<ApiResponse<{ user: User; token: string }>>("/auth/login", { email, password });
      localStorage.setItem("token", res.data.data.token);
      setUser(res.data.data.user);
      return res.data.data.user;
    },
    async register(name, email, password) {
      const res = await api.post<ApiResponse<{ user: User; token: string }>>("/auth/register", { name, email, password });
      localStorage.setItem("token", res.data.data.token);
      setUser(res.data.data.user);
      return res.data.data.user;
    },
    logout() {
      localStorage.removeItem("token");
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
