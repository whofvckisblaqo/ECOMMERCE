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
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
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
    <div className="flex flex-col gap-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Orders</h1>
        <p className="text-gray-400 mt-1">
          {orders.length} total orders · ₦{(totalRevenue / 100).toLocaleString()} confirmed revenue
        </p>
      </div>

      {/* ===== PAYMENT ALERT BANNER ===== */}
      {pendingPayments > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚠️</span>
            <div>
              <p className="font-bold text-yellow-800">
                {pendingPayments} order{pendingPayments > 1 ? "s" : ""} awaiting payment confirmation
              </p>
              <p className="text-yellow-600 text-sm mt-0.5">
                These are Pay on Delivery orders that need to be confirmed when cash is received.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter("Processing")}
            className="shrink-0 bg-yellow-500 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-yellow-600 hover:scale-105 transition-all duration-200"
          >
            View Pending →
          </button>
        </div>
      )}

      {/* ===== STATS ROW ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: "🧾",
            label: "Total Orders",
            value: orders.length,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            icon: "⏳",
            label: "Pending Payment",
            value: orders.filter((o) => o.status === "Processing").length,
            color: "text-yellow-600",
            bg: "bg-yellow-50",
          },
          {
            icon: "✅",
            label: "Confirmed Paid",
            value: orders.filter((o) => o.status === "Paid").length,
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            icon: "🚚",
            label: "Delivered",
            value: orders.filter((o) => o.status === "Delivered").length,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center text-xl mb-3`}>
              {stat.icon}
            </div>
            <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
            <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ===== STATUS FILTER ===== */}
      <div className="flex items-center gap-2 flex-wrap">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95
              ${statusFilter === status
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-400 hover:text-indigo-600"
              }`}
          >
            {status === "All" ? "All" : status}
            <span className="ml-2 text-xs opacity-70">
              {status === "All"
                ? orders.length
                : orders.filter((o) => o.status === status).length}
            </span>
          </button>
        ))}
      </div>

      {/* ===== ORDERS LIST ===== */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="text-5xl mb-4">🧾</div>
          <p className="text-gray-400">No orders found</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-2xl border overflow-hidden hover:shadow-md transition-all duration-300
                ${order.status === "Processing"
                  ? "border-yellow-200 shadow-yellow-50 shadow-md"
                  : "border-gray-100 shadow-sm"
                }`}
            >
              {/* Order Row */}
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-gray-800 text-sm">
                      #{order.id.slice(-10)}
                    </span>
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">
                      {order.paymentMethod}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm font-medium">
                    {order.delivery.name} · {order.delivery.city}
                  </p>
                  <p className="text-gray-400 text-xs">{formatDate(order.date)}</p>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-indigo-600 font-extrabold text-lg">
                    ₦{(order.total / 100).toLocaleString()}
                  </span>

                  {/* ===== CONFIRM PAYMENT BUTTON ===== */}
                  {order.status === "Processing" && (
                    <button
                      onClick={() => updateStatus(order.id, "Paid")}
                      disabled={confirming === order.id}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 shadow-md
                        ${confirming === order.id
                          ? "bg-green-300 text-white cursor-not-allowed"
                          : "bg-green-500 text-white hover:bg-green-600 hover:scale-105 active:scale-95"
                        }`}
                    >
                      {confirming === order.id ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Confirming...
                        </>
                      ) : (
                        <>✅ Confirm Payment</>
                      )}
                    </button>
                  )}

                  {/* ===== MARK AS DELIVERED BUTTON ===== */}
                  {order.status === "Paid" && (
                    <button
                      onClick={() => updateStatus(order.id, "Delivered")}
                      disabled={confirming === order.id}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 shadow-md
                        ${confirming === order.id
                          ? "bg-indigo-300 text-white cursor-not-allowed"
                          : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95"
                        }`}
                    >
                      {confirming === order.id ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>🚚 Mark as Delivered</>
                      )}
                    </button>
                  )}

                  {/* Delivered badge */}
                  {order.status === "Delivered" && (
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-purple-600 bg-purple-50 px-4 py-2 rounded-full">
                      🎉 Delivered
                    </span>
                  )}

                  {/* Details toggle */}
                  <button
                    onClick={() =>
                      setExpandedOrder(expandedOrder === order.id ? null : order.id)
                    }
                    className="text-sm bg-gray-100 text-gray-600 px-4 py-2 rounded-full font-semibold hover:bg-gray-200 transition-all duration-200"
                  >
                    {expandedOrder === order.id ? "Hide" : "Details"}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              <div className={`overflow-hidden transition-all duration-500 ${expandedOrder === order.id ? "max-h-96" : "max-h-0"}`}>
                <div className="border-t border-gray-100 p-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 text-sm">Items Ordered</h3>
                    <div className="flex flex-col gap-2">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-700">{item.name}</p>
                            <p className="text-xs text-gray-400">x{item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold text-indigo-600">
                            ₦{((item.price * item.quantity) / 100).toLocaleString()}
                          </p>
                        </div>
                      ))}
                      <div className="flex justify-between pt-2 border-t border-gray-100">
                        <span className="font-bold text-gray-700 text-sm">Total</span>
                        <span className="font-extrabold text-indigo-600 text-sm">
                          ₦{(order.total / 100).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-800 mb-3 text-sm">Delivery Info</h3>
                    <div className="flex flex-col gap-2 text-sm">
                      {[
                        { label: "Name", value: order.delivery.name },
                        { label: "Email", value: order.delivery.email },
                        { label: "Phone", value: order.delivery.phone },
                        { label: "Address", value: `${order.delivery.address}, ${order.delivery.city}` },
                        { label: "Payment", value: order.paymentMethod },
                      ].map((d) => (
                        <div key={d.label} className="flex gap-2">
                          <span className="text-gray-400 font-medium w-16 shrink-0">{d.label}:</span>
                          <span className="text-gray-700 font-semibold">{d.value}</span>
                        </div>
                      ))}
                    </div>

                    {/* Action reminder for Pay on Delivery */}
                    {order.paymentMethod === "Pay on Delivery" && order.status === "Processing" && (
                      <div className="mt-4 bg-yellow-50 rounded-xl p-3 text-xs text-yellow-700 font-medium">
                        💡 This is a Pay on Delivery order. Click <strong>Confirm Payment</strong> once you have received cash from the customer.
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
