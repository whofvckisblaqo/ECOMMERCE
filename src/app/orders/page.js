"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user?.email) return;
    fetchOrders();
  }, [session?.user?.email, status]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const email = session.user.email;
      console.log("Fetching orders for email:", email);

      const res = await fetch(
        `/api/orders?email=${encodeURIComponent(email)}`
      );

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Orders data:", data);

      setDebugInfo(`Fetched for: ${email} — Found: ${data.orders?.length || 0} orders`);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setDebugInfo(`Error: ${error.message}`);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <div className="h-8 w-40 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-4 w-32 bg-gray-100 rounded-full animate-pulse mt-2" />
        </div>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse"
          >
            <div className="flex justify-between items-center">
              <div className="flex flex-col gap-2">
                <div className="h-4 bg-gray-200 rounded-full w-32" />
                <div className="h-3 bg-gray-100 rounded-full w-24" />
              </div>
              <div className="h-8 bg-gray-200 rounded-full w-28" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Access Denied</h2>
        <p className="text-gray-400 mb-8">
          You need to be signed in to view your orders.
        </p>
        <button
          onClick={() => router.push("/login")}
          className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
        >
          Sign In →
        </button>
      </div>
    );
  }

  function formatDate(isoString) {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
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

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6">📦</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">No Orders Yet</h2>
        <p className="text-gray-400 mb-2">
          You haven't placed any orders yet. Start shopping!
        </p>
        <p className="text-gray-300 text-xs mb-8">{debugInfo}</p>
        <Link
          href="/products"
          className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
        >
          Browse Products →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">
            Order History
          </h1>
          <p className="text-gray-400 mt-1">
            {orders.length} order{orders.length > 1 ? "s" : ""} placed
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchOrders}
            className="text-sm text-gray-400 hover:text-indigo-600 flex items-center gap-1 transition-colors duration-200"
          >
            🔄 Refresh
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors duration-200 group"
          >
            <span className="group-hover:-translate-x-1 transition-transform duration-200">←</span>
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Orders List */}
      {orders.map((order) => (
        <div
          key={order.id}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300"
        >
          {/* Order Header */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-gray-800 text-sm">
                  #{order.id ? order.id.slice(-10) : "—"}
                </span>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}
                >
                  {order.status}
                </span>
                <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">
                  {order.paymentMethod}
                </span>
              </div>
              <p className="text-gray-400 text-sm">
                {formatDate(order.date)}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-indigo-600 font-extrabold text-lg">
                ₦{((order.total || 0) / 100).toLocaleString()}
              </span>
              <button
                onClick={() =>
                  setExpandedOrder(
                    expandedOrder === order.id ? null : order.id
                  )
                }
                className="text-sm bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
              >
                {expandedOrder === order.id ? "Hide Details" : "View Details"}
              </button>
            </div>
          </div>

          {/* Items Preview */}
          {order.items && order.items.length > 0 && (
            <div className="px-6 pb-4 flex items-center gap-3 overflow-x-auto">
              {order.items.map((item, index) => (
                <div key={index} className="relative shrink-0 group">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover border border-gray-100 group-hover:scale-105 transition-transform duration-200"
                  />
                  {item.quantity > 1 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {item.quantity}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Expanded Details */}
          <div
            className={`overflow-hidden transition-all duration-500 ${
              expandedOrder === order.id ? "max-h-[600px]" : "max-h-0"
            }`}
          >
            <div className="border-t border-gray-100 p-6 flex flex-col lg:flex-row gap-8">

              {/* Items Breakdown */}
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 mb-4">Items Ordered</h3>
                <div className="flex flex-col gap-3">
                  {order.items && order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 transition-colors duration-200"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 text-sm">
                          {item.name}
                        </p>
                        <p className="text-gray-400 text-xs mt-0.5">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold text-indigo-600 text-sm">
                        ₦{(((item.price || 0) * item.quantity) / 100).toLocaleString()}
                      </p>
                    </div>
                  ))}

                  <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                    <span className="font-bold text-gray-700">Total</span>
                    <span className="font-extrabold text-indigo-600 text-lg">
                      ₦{((order.total || 0) / 100).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="lg:w-64">
                <h3 className="font-bold text-gray-800 mb-4">
                  Delivery Details
                </h3>
                <div className="bg-gray-50 rounded-2xl p-4 flex flex-col gap-3">
                  {[
                    { label: "Name", value: order.delivery?.name },
                    { label: "Email", value: order.delivery?.email },
                    { label: "Phone", value: order.delivery?.phone },
                    { label: "Address", value: order.delivery?.address },
                    { label: "City", value: order.delivery?.city },
                    { label: "Payment", value: order.paymentMethod },
                  ].map((detail) => (
                    <div key={detail.label}>
                      <p className="text-xs text-gray-400 font-medium">
                        {detail.label}
                      </p>
                      <p className="text-sm font-semibold text-gray-700 mt-0.5">
                        {detail.value || "—"}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <div
                    className={`rounded-xl p-3 text-center text-sm font-semibold ${getStatusColor(order.status)}`}
                  >
                    {order.status === "Delivered"
                      ? "🎉 Your order has been delivered!"
                      : order.status === "Paid"
                      ? "✅ Payment confirmed — preparing your order"
                      : "⏳ Order received — awaiting confirmation"}
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      ))}

      <div className="text-xs text-gray-400 text-center pb-4">
        Showing {orders.length} order{orders.length !== 1 ? "s" : ""} for{" "}
        {session?.user?.email}
      </div>

    </div>
  );
}