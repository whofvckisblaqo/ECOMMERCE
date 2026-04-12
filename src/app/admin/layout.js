"use client";

import { useAdmin } from "@/lib/AdminAuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const navLinks = [
  { icon: "📊", label: "Dashboard", href: "/admin" },
  { icon: "📦", label: "Products", href: "/admin/products" },
  { icon: "🧾", label: "Orders", href: "/admin/orders" },
  { icon: "👥", label: "Customers", href: "/admin/customers" },
  { icon: "⚙️", label: "Settings", href: "/admin/settings" },
];

function AdminSidebar({ onClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminLogout } = useAdmin();

  function handleLogout() {
    adminLogout();
    router.push("/admin/login");
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-100 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-extrabold shadow-md">
            B
          </div>
          <div>
            <p className="font-extrabold text-gray-800 text-sm">Blaqo Admin</p>
            <p className="text-gray-400 text-xs">Control Panel</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 flex flex-col gap-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group
                ${isActive
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
            >
              <span className="text-lg group-hover:scale-110 transition-transform duration-200">
                {link.icon}
              </span>
              {link.label}
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-gray-100 flex flex-col gap-2">
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all duration-200"
        >
          <span>🏠</span>
          Back to Store
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200 w-full text-left"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default function AdminLayout({ children }) {
  const { isAdmin, loading } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";
useEffect(() => {
  if (!loading && !isAdmin && !isLoginPage) {
    router.replace("/admin/login");
  }
}, [isAdmin, loading, isLoginPage, router]);

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isAdmin) return null;

  return (
    <div className="flex min-h-screen bg-gray-50 -mx-6 -my-10">

      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <AdminSidebar />
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 left-0 h-full z-50 lg:hidden transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <AdminSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Mobile Top Bar */}
        <div className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex flex-col gap-1.5 cursor-pointer p-1"
            >
              <span className="block w-6 h-0.5 bg-gray-700 rounded-full" />
              <span className="block w-6 h-0.5 bg-gray-700 rounded-full" />
              <span className="block w-6 h-0.5 bg-gray-700 rounded-full" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-extrabold">
                B
              </div>
              <span className="font-bold text-gray-800 text-sm">
                Blaqo Admin
              </span>
            </div>
          </div>

          {/* Mobile Quick Nav Icons */}
          <div className="flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                title={link.label}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all duration-200
                  ${pathname === link.href
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-indigo-50"
                  }`}
              >
                {link.icon}
              </Link>
            ))}
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          {children}
        </main>

      </div>
    </div>
  );
}