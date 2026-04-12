"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only access localStorage inside useEffect — runs only in browser
    try {
      const saved = localStorage.getItem("blaqo_admin");
      if (saved === "true") {
        setIsAdmin(true);
      }
    } catch (error) {
      // localStorage not available
      console.warn("localStorage not available:", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  async function adminLogin(username, password) {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      const settings = data.settings;

      const correctUsername =
        settings?.adminUsername ||
        process.env.NEXT_PUBLIC_ADMIN_USERNAME ||
        "admin";

      const correctPassword =
        settings?.adminPassword ||
        process.env.NEXT_PUBLIC_ADMIN_PASSWORD ||
        "blaqoadmin2024";

      if (
        username.trim() === correctUsername &&
        password === correctPassword
      ) {
        try {
          localStorage.setItem("blaqo_admin", "true");
        } catch {}
        setIsAdmin(true);
        return { success: true };
      }

      return { success: false, error: "Invalid username or password" };
    } catch (error) {
      console.error("Admin login error:", error);

      // Fallback to env variables
      if (
        username === process.env.NEXT_PUBLIC_ADMIN_USERNAME &&
        password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD
      ) {
        try {
          localStorage.setItem("blaqo_admin", "true");
        } catch {}
        setIsAdmin(true);
        return { success: true };
      }

      return { success: false, error: "Login failed. Try again." };
    }
  }

  function adminLogout() {
    try {
      localStorage.removeItem("blaqo_admin");
    } catch {}
    setIsAdmin(false);
  }

  return (
    <AdminAuthContext.Provider
      value={{ isAdmin, loading, adminLogin, adminLogout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminAuthContext);
}