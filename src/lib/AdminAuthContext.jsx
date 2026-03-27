"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("blaqo_admin");
    if (saved === "true") setIsAdmin(true);
    setLoading(false);
  }, []);

  function adminLogin(username, password) {
    if (
      username === process.env.NEXT_PUBLIC_ADMIN_USERNAME &&
      password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD
    ) {
      localStorage.setItem("blaqo_admin", "true");
      setIsAdmin(true);
      return true;
    }
    return false;
  }

  function adminLogout() {
    localStorage.removeItem("blaqo_admin");
    setIsAdmin(false);
  }

  return (
    <AdminAuthContext.Provider value={{ isAdmin, loading, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminAuthContext);
}