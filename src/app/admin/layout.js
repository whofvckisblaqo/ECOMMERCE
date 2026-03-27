"use client";

import { useAdmin } from "@/lib/AdminAuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({ children }) {
  const { isAdmin, loading } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!loading && !isAdmin && !isLoginPage) {
      router.push("/admin/login");
    }
  }, [isAdmin, loading, isLoginPage]);

  // Loading spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Show login page without sidebar
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Block access if not admin
  if (!isAdmin) return null;

  return (
    <div className="flex gap-0 -mx-6 -my-10 min-h-screen">
      <AdminSidebar />
      <div className="flex-1 p-8 bg-gray-50 overflow-auto">
        {children}
      </div>
    </div>
  );
}