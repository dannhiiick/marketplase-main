import { useState, useEffect } from "react";
import { User } from "@/lib/db";
import { loadUser, saveUser, clearUser } from "@/lib/auth";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = loadUser();
    setUser(stored);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("Invalid credentials");
    const userData = await res.json();
    saveUser(userData);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    clearUser();
    setUser(null);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, action: "register" }),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error);
    }
    const userData = await res.json();
    saveUser(userData);
    setUser(userData);
    return userData;
  };

  return { user, loading, login, logout, register };
}
