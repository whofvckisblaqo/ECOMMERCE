"use client";

import { useEffect, useState } from "react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [confirming, setConfirming] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch("/api/orders");
      
      // Safety check: If the route is missing or server crashes
      if (!res.ok) {
        const text = await res.text();
        console.error("Server returned non-JSON response:", text);
        return;
      }

      const data = await res.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId, newStatus) {
    setConfirming(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setConfirming(null);
    }
  }

  const statuses = ["All", "Processing", "Paid", "Delivered"];

  const filtered =
    statusFilter === "All"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const totalRevenue = orders
    .filter((o) => o.status === "Paid" || o.status === "Delivered")
    .reduce((sum, o) => sum + o.total, 0);

  const pendingPayments = orders.filter((o) => o.status === "Processing").length;

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusColor(status) {
    switch (status) {
      case "Paid": return "bg-green-100 text-green-600";
      case "Processing": return "bg-yellow-100 text-yellow-600";
      case "Delivered": return "bg-indigo-100 text-indigo-600";
      default: return "bg-gray-100 text-gray-600";
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Orders</h1>
        <p className="text-gray-400 mt-1">
          {orders.length} total orders · ₦{(totalRevenue / 100).toLocaleString()} confirmed revenue
        </p>
      </div>

      {/* PAYMENT ALERT BANNER */}
      {pendingPayments > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚠️</span>
            <div>
              <p className="font-bold text-yellow-800">
                {pendingPayments} order{pendingPayments > 1 ? "s" : ""} awaiting payment
              </p>
              <p className="text-yellow-600 text-sm mt-0.5">
                Confirm these once cash is received.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter("Processing")}
            className="bg-yellow-500 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-yellow-600 transition-all"
          >
            View Pending →
          </button>
        </div>
      )}

      {/* STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: "🧾", label: "Total", value: orders.length, color: "text-indigo-600", bg: "bg-indigo-50" },
          { icon: "⏳", label: "Pending", value: orders.filter(o => o.status === "Processing").length, color: "text-yellow-600", bg: "bg-yellow-50" },
          { icon: "✅", label: "Paid", value: orders.filter(o => o.status === "Paid").length, color: "text-green-600", bg: "bg-green-50" },
          { icon: "🚚", label: "Delivered", value: orders.filter(o => o.status === "Delivered").length, color: "text-purple-600", bg: "bg-purple-50" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center text-xl mb-3`}>{stat.icon}</div>
            <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
            <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* STATUS FILTER */}
      <div className="flex items-center gap-2 flex-wrap">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all 
              ${statusFilter === status ? "bg-indigo-600 text-white shadow-md" : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-400"}`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* ORDERS LIST */}
      <div className="flex flex-col gap-4">
        {filtered.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-gray-800">#{order.id.slice(-7)}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${getStatusColor(order.status)}`}>{order.status}</span>
                </div>
                <p className="text-gray-500 text-sm">{order.delivery.name} · {order.delivery.city}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-indigo-600 font-extrabold text-lg">₦{(order.total / 100).toLocaleString()}</span>
                
                {order.status === "Processing" && (
                  <button 
                    onClick={() => updateStatus(order.id, "Paid")}
                    disabled={confirming === order.id}
                    className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-green-600 transition-all"
                  >
                    {confirming === order.id ? "..." : "✅ Confirm"}
                  </button>
                )}

                {order.status === "Paid" && (
                  <button 
                    onClick={() => updateStatus(order.id, "Delivered")}
                    disabled={confirming === order.id}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-indigo-700 transition-all"
                  >
                    {confirming === order.id ? "..." : "🚚 Deliver"}
                  </button>
                )}

                <button
                  onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                  className="text-sm bg-gray-100 text-gray-600 px-4 py-2 rounded-full font-semibold"
                >
                  {expandedOrder === order.id ? "Hide" : "Details"}
                </button>
              </div>
            </div>

            {expandedOrder === order.id && (
              <div className="border-t border-gray-100 p-6 bg-gray-50/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold text-sm mb-3">Items</h3>
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between text-sm mb-2">
                        <span>{item.name} (x{item.quantity})</span>
                        <span className="font-semibold text-indigo-600">₦{(item.price * item.quantity / 100).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-sm">
                    <h3 className="font-bold mb-3">Customer</h3>
                    <p>{order.delivery.phone}</p>
                    <p className="text-gray-500">{order.delivery.address}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}