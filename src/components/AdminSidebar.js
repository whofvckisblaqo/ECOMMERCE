"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAdmin } from "@/lib/AdminAuthContext";

const navLinks = [
  { icon: "📊", label: "Dashboard", href: "/admin" },
  { icon: "📦", label: "Products", href: "/admin/products" },
  { icon: "🧾", label: "Orders", href: "/admin/orders" },
  { icon: "👥", label: "Customers", href: "/admin/customers" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { adminLogout } = useAdmin();

  function handleLogout() {
    adminLogout();
    router.push("/admin/login");
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-100 shadow-sm min-h-screen flex flex-col shrink-0">

      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-extrabold shadow-md">
            B
          </div>
          <div>
            <p className="font-extrabold text-gray-800 text-sm">Blaqo Admin</p>
            <p className="text-gray-400 text-xs">Control Panel</p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 flex flex-col gap-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group
                ${isActive
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
            >
              <span className={`text-lg group-hover:scale-110 transition-transform duration-200`}>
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