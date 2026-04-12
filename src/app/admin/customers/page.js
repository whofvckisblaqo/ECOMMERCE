"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedUser, setExpandedUser] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [resetModal, setResetModal] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [usersRes, ordersRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/orders"),
      ]);
      const usersData = await usersRes.json();
      const ordersData = await ordersRes.json();
      setUsers(usersData.users || []);
      setOrders(ordersData.orders || []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }

  function getUserStats(email) {
    const userOrders = orders.filter(
      (o) => o.delivery?.email?.toLowerCase() === email?.toLowerCase()
    );
    const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);
    return {
      orderCount: userOrders.length,
      totalSpent,
      orders: userOrders,
      lastOrder:
        userOrders.length > 0
          ? userOrders.sort(
              (a, b) => new Date(b.date) - new Date(a.date)
            )[0].date
          : null,
    };
  }

  function formatDate(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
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

  function togglePassword(userId) {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) return;
    setResetting(true);

    try {
      const res = await fetch(`/api/users/${resetModal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(`Failed to reset password: ${data.error || "Unknown error"}`);
        setResetting(false);
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === resetModal.id
            ? { ...u, plain_password: newPassword }
            : u
        )
      );

      setResetSuccess(true);
      setTimeout(() => {
        setResetModal(null);
        setNewPassword("");
        setResetSuccess(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to reset password:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setResetting(false);
    }
  }

  async function handleDeleteUser(id) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(`Failed to delete user: ${data.error || "Unknown error"}`);
        setDeleting(false);
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Delete exception:", error.message);
      alert(`Error: ${error.message}`);
    } finally {
      setDeleting(false);
    }
  }

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.city?.toLowerCase().includes(search.toLowerCase()) ||
      u.country?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = users.reduce(
    (sum, u) => sum + getUserStats(u.email).totalSpent,
    0
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-8">
        <div>
          <div className="h-8 w-40 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-4 w-32 bg-gray-100 rounded-full animate-pulse mt-2" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse"
            >
              <div className="w-10 h-10 bg-gray-200 rounded-xl mb-4" />
              <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-2" />
              <div className="h-6 bg-gray-100 rounded-full w-1/3" />
            </div>
          ))}
        </div>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse flex gap-4"
          >
            <div className="w-12 h-12 bg-gray-200 rounded-full shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 bg-gray-200 rounded-full w-1/4" />
              <div className="h-3 bg-gray-100 rounded-full w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">

      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Customers</h1>
          <p className="text-gray-400 mt-1">
            {users.length} registered customer{users.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="text-sm text-gray-400 hover:text-indigo-600 flex items-center gap-1 transition-colors duration-200"
          >
            🔄 Refresh
          </button>
          <Link
            href="/admin/customers/create"
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md text-sm flex items-center gap-2"
          >
            ➕ Add Customer
          </Link>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: "👥",
            label: "Total Customers",
            value: users.length,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            icon: "💰",
            label: "Total Revenue",
            value: `₦${(totalRevenue / 100).toLocaleString()}`,
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            icon: "🧾",
            label: "Total Orders",
            value: orders.length,
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div
              className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center text-2xl mb-4`}
            >
              {stat.icon}
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
            <p className={`text-2xl font-extrabold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* ===== SEARCH ===== */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          🔍
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, city or country..."
          className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-indigo-300 transition-all duration-200 shadow-sm"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* ===== CUSTOMERS LIST ===== */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
          <div className="text-5xl mb-4">{search ? "🔍" : "👥"}</div>
          <p className="text-gray-500 font-medium">
            {search ? `No customers match "${search}"` : "No customers yet"}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {search
              ? "Try a different search term"
              : "Customers will appear here after they sign up"}
          </p>
          {!search && (
            <Link
              href="/admin/customers/create"
              className="inline-block mt-4 bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all duration-200"
            >
              ➕ Add First Customer
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((user) => {
            const stats = getUserStats(user.email);
            const isExpanded = expandedUser === user.id;
            const showPass = visiblePasswords[user.id];

            return (
              <div
                key={user.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300"
              >
                {/* Customer Row */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg shrink-0">
                      {user.name ? user.name[0].toUpperCase() : "?"}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{user.name || "—"}</p>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        {user.city && (
                          <span className="text-xs text-gray-400">
                            📍 {user.city}
                            {user.country ? `, ${user.country}` : ""}
                          </span>
                        )}
                        {user.phone && (
                          <span className="text-xs text-gray-400">
                            📞 {user.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full
                        ${stats.orderCount > 0
                          ? "bg-indigo-50 text-indigo-600"
                          : "bg-gray-100 text-gray-400"
                        }`}
                    >
                      {stats.orderCount} order{stats.orderCount !== 1 ? "s" : ""}
                    </span>
                    <span
                      className={`font-bold text-sm ${
                        stats.totalSpent > 0 ? "text-green-600" : "text-gray-400"
                      }`}
                    >
                      ₦{(stats.totalSpent / 100).toLocaleString()}
                    </span>
                    <button
                      onClick={() =>
                        setExpandedUser(isExpanded ? null : user.id)
                      }
                      className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
                    >
                      {isExpanded ? "Hide" : "Details"}
                    </button>
                    <button
                      onClick={() => {
                        setResetModal(user);
                        setNewPassword("");
                        setResetSuccess(false);
                      }}
                      className="text-sm bg-yellow-50 text-yellow-600 px-3 py-1.5 rounded-full font-semibold hover:bg-yellow-500 hover:text-white transition-all duration-200"
                    >
                      🔑 Reset
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(user)}
                      className="text-sm bg-red-50 text-red-400 px-3 py-1.5 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all duration-200"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                <div
                  className={`overflow-hidden transition-all duration-500 ${
                    isExpanded ? "max-h-[1000px]" : "max-h-0"
                  }`}
                >
                  <div className="border-t border-gray-100 p-6 flex flex-col gap-8">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                      {/* Account Info */}
                      <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm">
                          Account Info
                        </h3>
                        <div className="flex flex-col gap-3">
                          {[
                            { label: "Full Name", value: user.name || "—" },
                            { label: "Email", value: user.email },
                            { label: "Phone", value: user.phone || "—" },
                            {
                              label: "Date of Birth",
                              value: user.date_of_birth
                                ? formatDate(user.date_of_birth)
                                : "—",
                            },
                            {
                              label: "Joined",
                              value: formatDate(user.created_at),
                            },
                          ].map((item) => (
                            <div key={item.label}>
                              <p className="text-xs text-gray-400 font-medium">
                                {item.label}
                              </p>
                              <p className="text-sm font-semibold text-gray-700">
                                {item.value}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Address */}
                      <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm">
                          Address
                        </h3>
                        <div className="flex flex-col gap-3">
                          {[
                            {
                              label: "Street Address",
                              value: user.address || "—",
                            },
                            { label: "City", value: user.city || "—" },
                            { label: "Country", value: user.country || "—" },
                          ].map((item) => (
                            <div key={item.label}>
                              <p className="text-xs text-gray-400 font-medium">
                                {item.label}
                              </p>
                              <p className="text-sm font-semibold text-gray-700">
                                {item.value}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Security */}
                      <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm">
                          Security
                        </h3>
                        <div className="flex flex-col gap-4">

                          {/* Plain Password */}
                          <div>
                            <p className="text-xs text-gray-400 font-medium mb-1">
                              Password
                            </p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                                <p className="text-sm font-mono text-gray-700 break-all">
                                  {showPass
                                    ? user.plain_password || "Not available"
                                    : "••••••••••••"}
                                </p>
                              </div>
                              <button
                                onClick={() => togglePassword(user.id)}
                                className="text-xs bg-gray-100 text-gray-500 px-3 py-2 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 font-medium transition-all duration-200 shrink-0"
                              >
                                {showPass ? "🙈 Hide" : "👁️ Show"}
                              </button>
                            </div>
                          </div>

                          {/* Hashed Password */}
                          <div>
                            <p className="text-xs text-gray-400 font-medium mb-1">
                              Encrypted Hash
                            </p>
                            <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                              <p className="text-xs font-mono text-gray-400 break-all line-clamp-2">
                                {user.password}
                              </p>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">
                              🔒 bcrypt encrypted
                            </p>
                          </div>

                          {/* Order Stats */}
                          <div>
                            <p className="text-xs text-gray-400 font-medium">
                              Order Stats
                            </p>
                            <p className="text-sm font-semibold text-gray-700">
                              {stats.orderCount} order
                              {stats.orderCount !== 1 ? "s" : ""} · ₦
                              {(stats.totalSpent / 100).toLocaleString()} spent
                            </p>
                            {stats.lastOrder && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                Last order: {formatDate(stats.lastOrder)}
                              </p>
                            )}
                          </div>

                        </div>
                      </div>

                    </div>

                    {/* ===== ORDER HISTORY ===== */}
                    {stats.orders.length > 0 && (
                      <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm">
                          Order History ({stats.orders.length})
                        </h3>
                        <div className="flex flex-col gap-3">
                          {stats.orders.map((order) => (
                            <div
                              key={order.id}
                              className="bg-gray-50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-indigo-50 transition-colors duration-200"
                            >
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-gray-700 text-sm">
                                    #{order.id.slice(-8)}
                                  </span>
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${getStatusColor(order.status)}`}
                                  >
                                    {order.status}
                                  </span>
                                  <span className="text-xs text-gray-400 bg-white px-2 py-0.5 rounded-full">
                                    {order.paymentMethod}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-400">
                                  {formatDateTime(order.date)}
                                </p>
                              </div>

                              <div className="flex items-center gap-3">
                                {/* Item thumbnails */}
                                <div className="flex -space-x-2">
                                  {order.items.slice(0, 3).map((item, i) => (
                                    <img
                                      key={i}
                                      src={item.image}
                                      alt={item.name}
                                      className="w-8 h-8 rounded-lg object-cover border-2 border-white"
                                    />
                                  ))}
                                  {order.items.length > 3 && (
                                    <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center border-2 border-white">
                                      +{order.items.length - 3}
                                    </div>
                                  )}
                                </div>
                                <span className="font-bold text-indigo-600 text-sm">
                                  ₦{(order.total / 100).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      {filtered.length > 0 && (
        <div className="text-xs text-gray-400 text-center">
          Showing {filtered.length} of {users.length} customers · Live from
          Railway MySQL ✅
        </div>
      )}

      {/* ===== RESET PASSWORD MODAL ===== */}
      {resetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl">
            {resetSuccess ? (
              <div className="text-center">
                <div className="text-5xl mb-4 animate-bounce">✅</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Password Reset!
                </h3>
                <p className="text-gray-400 text-sm">
                  Password for{" "}
                  <span className="font-semibold text-indigo-600">
                    {resetModal.name}
                  </span>{" "}
                  has been updated.
                </p>
              </div>
            ) : (
              <>
                <div className="text-4xl text-center mb-4">🔑</div>
                <h3 className="text-xl font-bold text-gray-800 text-center mb-1">
                  Reset Password
                </h3>
                <p className="text-gray-400 text-sm text-center mb-6">
                  For:{" "}
                  <span className="font-semibold text-indigo-600">
                    {resetModal.name}
                  </span>
                  <br />
                  <span className="text-xs">{resetModal.email}</span>
                </p>

                {/* Current Password */}
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <p className="text-xs text-gray-400 font-medium mb-1">
                    Current Password
                  </p>
                  <p className="text-sm font-mono font-semibold text-gray-700">
                    {resetModal.plain_password || "Not available"}
                  </p>
                </div>

                <form
                  onSubmit={handleResetPassword}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-700">
                      New Password
                    </label>
                    <input
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      required
                      minLength={6}
                      className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                    />
                    {newPassword && newPassword.length < 6 && (
                      <p className="text-xs text-red-400">
                        Must be at least 6 characters
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={resetting || newPassword.length < 6}
                      className={`flex-1 py-3 rounded-full font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2
                        ${resetting || newPassword.length < 6
                          ? "bg-indigo-300 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                        }`}
                    >
                      {resetting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Resetting...
                        </>
                      ) : (
                        "Reset Password"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetModal(null);
                        setNewPassword("");
                      }}
                      className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== DELETE USER MODAL ===== */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl">
            <div className="text-5xl text-center mb-4">🗑️</div>
            <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
              Delete Customer?
            </h3>

            {/* Customer Preview */}
            <div className="bg-gray-50 rounded-xl p-3 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold shrink-0">
                {deleteConfirm.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">
                  {deleteConfirm.name}
                </p>
                <p className="text-gray-400 text-xs">{deleteConfirm.email}</p>
              </div>
            </div>

            <p className="text-gray-400 text-sm text-center mb-6">
              This will permanently delete this customer and all their data.
              This cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteUser(deleteConfirm.id)}
                disabled={deleting}
                className={`flex-1 py-3 rounded-full font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2
                  ${deleting
                    ? "bg-red-300 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600 hover:scale-105 active:scale-95"
                  }`}
              >
                {deleting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}