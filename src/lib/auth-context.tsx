"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "staff";
}

interface AuthContextType {
  user: AdminUser | null;
  isLoading: boolean;
  login: (userData: { _id: string; name: string; email: string; role: string }) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = "http://localhost:3000/v1";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const res = await fetch(`${API_URL}/admin/me`, {
        method: "GET",
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        const userData = data.data;
        if (userData && (userData.role === "admin" || userData.role === "staff")) {
          setUser(userData);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  function login(userData: { _id: string; name: string; email: string; role: string }): boolean {
    if (userData.role === "admin" || userData.role === "staff") {
      setUser({
        _id: userData._id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
      });
      return true;
    }
    return false;
  }

  async function logout() {
    try {
      await fetch(`${API_URL}/admin/logout`, {
        method: "PUT",
        credentials: "include",
      });
    } catch {
      // ignore errors
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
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