import { User } from "./db";

const STORAGE_KEY = "current_user";

export function saveUser(user: User) {
  if (typeof window !== "undefined") {
    const safe = { ...user };
    delete (safe as any).password;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  }
}

export function loadUser(): User | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function clearUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
}
