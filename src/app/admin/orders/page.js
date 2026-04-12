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
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrders([]);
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
      const data = await res.json();
      if (!res.ok) {
        alert(`Failed: ${data.error}`);
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setConfirming(null);
    }
  }

  const statuses = ["All", "Processing", "Paid", "Delivered"];
  const filtered = statusFilter === "All" ? orders : orders.filter((o) => o.status === statusFilter);
  const totalRevenue = orders.filter((o) => o.status === "Paid" || o.status === "Delivered").reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingPayments = orders.filter((o) => o.status === "Processing").length;

  function formatDate(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-NG", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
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
      <div className="flex flex-col gap-6">
        <div className="h-8 w-32 bg-gray-200 rounded-full animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">Orders</h1>
        <p className="text-gray-400 mt-1 text-sm">
          {orders.length} orders · ₦{(totalRevenue / 100).toLocaleString()} revenue
        </p>
      </div>

      {/* Alert */}
      {pendingPayments > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold text-yellow-800 text-sm">
                {pendingPayments} order{pendingPayments > 1 ? "s" : ""} awaiting payment
              </p>
              <p className="text-yellow-600 text-xs mt-0.5">
                Pay on Delivery orders need confirmation
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter("Processing")}
            className="shrink-0 bg-yellow-500 text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-yellow-600 transition-all duration-200"
          >
            View Pending →
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: "🧾", label: "Total", value: orders.length, color: "text-indigo-600", bg: "bg-indigo-50" },
          { icon: "⏳", label: "Processing", value: orders.filter((o) => o.status === "Processing").length, color: "text-yellow-600", bg: "bg-yellow-50" },
          { icon: "✅", label: "Paid", value: orders.filter((o) => o.status === "Paid").length, color: "text-green-600", bg: "bg-green-50" },
          { icon: "🚚", label: "Delivered", value: orders.filter((o) => o.status === "Delivered").length, color: "text-purple-600", bg: "bg-purple-50" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center text-xl mb-3`}>
              {stat.icon}
            </div>
            <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
            <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200
              ${statusFilter === status
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-400 hover:text-indigo-600"
              }`}
          >
            {status}
            <span className="ml-1 opacity-70">
              ({status === "All" ? orders.length : orders.filter((o) => o.status === status).length})
            </span>
          </button>
        ))}
        <button
          onClick={fetchOrders}
          className="ml-auto text-xs text-gray-400 hover:text-indigo-600 transition-colors duration-200"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="text-5xl mb-4">🧾</div>
          <p className="text-gray-500 font-medium">No orders found</p>
          <p className="text-gray-400 text-sm mt-1">
            {statusFilter !== "All" ? `No ${statusFilter} orders yet` : "Orders appear here after checkout"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-2xl border overflow-hidden hover:shadow-md transition-all duration-300
                ${order.status === "Processing" ? "border-yellow-200 shadow-yellow-50 shadow-md" : "border-gray-100 shadow-sm"}`}
            >
              {/* Order Row */}
              <div className="p-4 sm:p-6">
                {/* Top row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-800 text-sm">
                        #{order.id?.slice(-8) || "—"}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm">
                      {order.delivery?.name || "—"} · {order.delivery?.city || "—"}
                    </p>
                    <p className="text-gray-400 text-xs">{formatDate(order.date)}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-indigo-600 font-extrabold text-lg">
                      ₦{((order.total || 0) / 100).toLocaleString()}
                    </span>

                    {order.status === "Processing" && (
                      <button
                        onClick={() => updateStatus(order.id, "Paid")}
                        disabled={confirming === order.id}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-all duration-200 shadow-md
                          ${confirming === order.id ? "bg-green-300 text-white cursor-not-allowed" : "bg-green-500 text-white hover:bg-green-600 hover:scale-105 active:scale-95"}`}
                      >
                        {confirming === order.id ? (
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : "✅"} Confirm Payment
                      </button>
                    )}

                    {order.status === "Paid" && (
                      <button
                        onClick={() => updateStatus(order.id, "Delivered")}
                        disabled={confirming === order.id}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-all duration-200 shadow-md
                          ${confirming === order.id ? "bg-indigo-300 text-white cursor-not-allowed" : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95"}`}
                      >
                        {confirming === order.id ? (
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : "🚚"} Delivered
                      </button>
                    )}

                    {order.status === "Delivered" && (
                      <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-3 py-2 rounded-full">
                        🎉 Done
                      </span>
                    )}

                    <button
                      onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                      className="text-xs bg-gray-100 text-gray-600 px-3 py-2 rounded-full font-semibold hover:bg-gray-200 transition-all duration-200"
                    >
                      {expandedOrder === order.id ? "Hide" : "Details"}
                    </button>
                  </div>
                </div>

                {/* Items preview */}
                {order.items && order.items.length > 0 && (
                  <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                    {order.items.map((item, index) => (
                      <div key={index} className="relative shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                        />
                        {item.quantity > 1 && (
                          <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                            {item.quantity}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Expanded Details */}
              <div className={`overflow-hidden transition-all duration-500 ${expandedOrder === order.id ? "max-h-96" : "max-h-0"}`}>
                <div className="border-t border-gray-100 p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">

                  {/* Items */}
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 text-sm">Items Ordered</h3>
                    <div className="flex flex-col gap-2">
                      {order.items?.map((item, index) => (
                        <div key={index} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{item.name}</p>
                            <p className="text-xs text-gray-400">x{item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold text-indigo-600 shrink-0">
                            ₦{(((item.price || 0) * item.quantity) / 100).toLocaleString()}
                          </p>
                        </div>
                      ))}
                      <div className="flex justify-between pt-2 border-t border-gray-100">
                        <span className="font-bold text-gray-700 text-sm">Total</span>
                        <span className="font-extrabold text-indigo-600">
                          ₦{((order.total || 0) / 100).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery */}
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 text-sm">Delivery Info</h3>
                    <div className="bg-gray-50 rounded-xl p-3 flex flex-col gap-2">
                      {[
                        { label: "Name", value: order.delivery?.name },
                        { label: "Email", value: order.delivery?.email },
                        { label: "Phone", value: order.delivery?.phone },
                        { label: "Address", value: order.delivery?.address && order.delivery?.city ? `${order.delivery.address}, ${order.delivery.city}` : order.delivery?.address || order.delivery?.city },
                        { label: "Payment", value: order.paymentMethod },
                      ].map((d) => (
                        <div key={d.label} className="flex gap-2">
                          <span className="text-gray-400 font-medium text-xs w-14 shrink-0 mt-0.5">{d.label}:</span>
                          <span className="text-gray-700 font-semibold text-xs">{d.value || "—"}</span>
                        </div>
                      ))}
                    </div>
                    {order.paymentMethod === "Pay on Delivery" && order.status === "Processing" && (
                      <div className="mt-3 bg-yellow-50 rounded-xl p-3 text-xs text-yellow-700 font-medium">
                        💡 Click <strong>Confirm Payment</strong> once cash is received.
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="text-xs text-gray-400 text-center">
          Showing {filtered.length} of {orders.length} orders · MongoDB Atlas ✅
        </div>
      )}

    </div>
  );
}