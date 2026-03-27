"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getOrders } from "@/lib/orders";
import products from "@/lib/products";

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setOrders(getOrders());
    setMounted(true);
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const paidOrders = orders.filter((o) => o.status === "Paid");
  const processingOrders = orders.filter((o) => o.status === "Processing");

  const stats = [
    {
      icon: "🧾",
      label: "Total Orders",
      value: orders.length,
      sub: "All time",
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      href: "/admin/orders",
    },
    {
      icon: "💰",
      label: "Total Revenue",
      value: `₦${(totalRevenue / 100).toLocaleString()}`,
      sub: "From all orders",
      color: "text-green-600",
      bg: "bg-green-50",
      href: "/admin/orders",
    },
    {
      icon: "📦",
      label: "Total Products",
      value: products.length,
      sub: "In store",
      color: "text-orange-600",
      bg: "bg-orange-50",
      href: "/admin/products",
    },
    {
      icon: "✅",
      label: "Paid Orders",
      value: paidOrders.length,
      sub: "Via Paystack",
      color: "text-purple-600",
      bg: "bg-purple-50",
      href: "/admin/orders",
    },
  ];

  return (
    <div className="flex flex-col gap-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back, Admin 👋</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center text-2xl mb-4`}>
                {stat.icon}
              </div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
              <p className="text-gray-400 text-xs mt-1">{stat.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-sm text-indigo-600 hover:underline font-medium"
            >
              View All →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-3">🧾</div>
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all duration-200"
                >
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">
                      #{order.id.slice(-8)}
                    </p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {order.delivery.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-indigo-600 text-sm">
                      ₦{(order.total / 100).toLocaleString()}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                      ${order.status === "Paid"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Quick Actions</h2>
          <div className="flex flex-col gap-3">
            {[
              { icon: "➕", label: "Add New Product", href: "/admin/products?action=add", color: "bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white" },
              { icon: "🧾", label: "View All Orders", href: "/admin/orders", color: "bg-green-50 text-green-600 hover:bg-green-600 hover:text-white" },
              { icon: "👥", label: "View Customers", href: "/admin/customers", color: "bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white" },
              { icon: "🏠", label: "Visit Store", href: "/", color: "bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 ${action.color}`}
              >
                <span className="text-lg">{action.icon}</span>
                {action.label}
                <span className="ml-auto">→</span>
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* Products Overview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Products Overview</h2>
          <Link
            href="/admin/products"
            className="text-sm text-indigo-600 hover:underline font-medium"
          >
            Manage →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all duration-200 group"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-12 h-12 rounded-xl object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm truncate">
                  {product.name}
                </p>
                <p className="text-indigo-600 font-bold text-xs mt-0.5">
                  ₦{(product.price / 100).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}