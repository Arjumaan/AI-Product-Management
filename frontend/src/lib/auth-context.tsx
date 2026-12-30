"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi, productsApi } from "./api";

export type UserRole = "product_manager" | "developer" | "marketer" | "executive";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
  avatar_url?: string;
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: any) => Promise<void>;
  loginAsRole: (role: UserRole) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => Promise<void>;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  products: any[];
  refreshProducts: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const refreshProducts = async () => {
    try {
      const prods = await productsApi.list();
      setProducts(prods);
      if (prods.length > 0 && !selectedProductId) {
        setSelectedProductId(prods[0].id);
      }
    } catch (err) {
      console.error("Failed to load products:", err);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (storedToken) {
        setToken(storedToken);
        try {
          const me = await authApi.getMe();
          setUser(me);
        } catch {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      }
      await refreshProducts();
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await authApi.login({ email, password: pass });
    localStorage.setItem("token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    await refreshProducts();
  };

  const signup = async (data: any) => {
    const res = await authApi.signup(data);
    localStorage.setItem("token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    await refreshProducts();
  };

  const loginAsRole = async (targetRole: UserRole) => {
    try {
      const res = await authApi.loginAs(targetRole);
      localStorage.setItem("token", res.access_token);
      setToken(res.access_token);
      setUser(res.user);
      await refreshProducts();
    } catch (err) {
      console.error("Error logging in as role:", err);
    }
  };

  const switchRole = async (newRole: UserRole) => {
    await loginAsRole(newRole);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || "product_manager",
        token,
        isAuthenticated: !!user,
        login,
        signup,
        loginAsRole,
        logout,
        switchRole,
        selectedProductId,
        setSelectedProductId,
        products,
        refreshProducts,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
