"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
      ]);
      const ordersData = await ordersRes.json();
      const productsData = await productsRes.json();
      setOrders(Array.isArray(ordersData.orders) ? ordersData.orders : []);
      setProducts(Array.isArray(productsData.products) ? productsData.products : []);
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
      setOrders([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status === "Paid" || o.status === "Delivered")
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const processingOrders = orders.filter((o) => o.status === "Processing");
  const paidOrders = orders.filter((o) => o.status === "Paid");
  const deliveredOrders = orders.filter((o) => o.status === "Delivered");

  const stats = [
    { icon: "🧾", label: "Total Orders", value: orders.length, sub: "All time", color: "text-indigo-600", bg: "bg-indigo-50", href: "/admin/orders" },
    { icon: "💰", label: "Revenue", value: `₦${(totalRevenue / 100).toLocaleString()}`, sub: "Confirmed", color: "text-green-600", bg: "bg-green-50", href: "/admin/orders" },
    { icon: "📦", label: "Products", value: products.length, sub: "In store", color: "text-orange-600", bg: "bg-orange-50", href: "/admin/products" },
    { icon: "✅", label: "Paid", value: paidOrders.length, sub: "Via Paystack", color: "text-purple-600", bg: "bg-purple-50", href: "/admin/orders" },
  ];

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 bg-gray-200 rounded-full animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-xl mb-3" />
              <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-2" />
              <div className="h-6 bg-gray-100 rounded-full w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          Dashboard
        </h1>
        <p className="text-gray-400 mt-1 text-sm">Welcome back, Admin 👋</p>
      </div>

      {/* Alert Banner */}
      {processingOrders.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold text-yellow-800 text-sm">
                {processingOrders.length} order{processingOrders.length > 1 ? "s" : ""} awaiting payment
              </p>
              <p className="text-yellow-600 text-xs mt-0.5">
                Pay on Delivery orders need confirmation
              </p>
            </div>
          </div>
          <Link
            href="/admin/orders"
            className="shrink-0 bg-yellow-500 text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-yellow-600 transition-all duration-200"
          >
            View →
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.bg} rounded-xl flex items-center justify-center text-xl sm:text-2xl mb-3 sm:mb-4`}>
                {stat.icon}
              </div>
              <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
              <p className={`text-xl sm:text-2xl font-extrabold ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-gray-400 text-xs mt-1">{stat.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Status Breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Order Status</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: "⏳", label: "Processing", value: processingOrders.length, color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200" },
            { icon: "✅", label: "Paid", value: paidOrders.length, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
            { icon: "🚚", label: "Delivered", value: deliveredOrders.length, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" },
          ].map((stat) => (
            <Link href="/admin/orders" key={stat.label}>
              <div className={`${stat.bg} border ${stat.border} rounded-2xl p-3 sm:p-5 text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300`}>
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{stat.icon}</div>
                <p className={`text-2xl sm:text-3xl font-extrabold ${stat.color} mb-1`}>
                  {stat.value}
                </p>
                <p className="text-gray-500 text-xs font-medium">{stat.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-indigo-600 hover:underline font-medium">
              View All →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🧾</div>
              <p className="text-gray-400 text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all duration-200"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-800 text-sm truncate">
                      #{order.id?.slice(-8) || "—"}
                    </p>
                    <p className="text-gray-400 text-xs truncate">
                      {order.delivery?.name || "—"}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="font-bold text-indigo-600 text-sm">
                      ₦{((order.total || 0) / 100).toLocaleString()}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                      ${order.status === "Paid" ? "bg-green-100 text-green-600"
                        : order.status === "Delivered" ? "bg-indigo-100 text-indigo-600"
                        : "bg-yellow-100 text-yellow-600"}`}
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
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="flex flex-col gap-2">
            {[
              { icon: "➕", label: "Add New Product", href: "/admin/products", color: "bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white" },
              { icon: "🧾", label: "View All Orders", href: "/admin/orders", color: "bg-green-50 text-green-600 hover:bg-green-600 hover:text-white" },
              { icon: "👥", label: "View Customers", href: "/admin/customers", color: "bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white" },
              { icon: "➕", label: "Add Customer", href: "/admin/customers/create", color: "bg-yellow-50 text-yellow-600 hover:bg-yellow-500 hover:text-white" },
              { icon: "🏠", label: "Visit Store", href: "/", color: "bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 ${action.color}`}
              >
                <span>{action.icon}</span>
                {action.label}
                <span className="ml-auto">→</span>
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* Products Overview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Products Overview</h2>
          <Link href="/admin/products" className="text-sm text-indigo-600 hover:underline font-medium">
            Manage →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">📦</div>
            <p className="text-gray-400 text-sm">No products yet</p>
            <Link
              href="/admin/products"
              className="inline-block mt-3 bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all duration-200"
            >
              Add First Product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all duration-200 group"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform duration-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">
                    {product.name}
                  </p>
                  <p className="text-indigo-600 font-bold text-xs mt-0.5">
                    ₦{((product.price || 0) / 100).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}