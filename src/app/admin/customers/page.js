"use client";

import { useEffect, useState } from "react";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedUser, setExpandedUser] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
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
      lastOrder:
        userOrders.length > 0
          ? userOrders.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date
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

  function togglePassword(userId) {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  }

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.city?.toLowerCase().includes(search.toLowerCase()) ||
      u.country?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = users.reduce((sum, u) => {
    return sum + getUserStats(u.email).totalSpent;
  }, 0);

  if (loading) {
    return (
      <div className="flex flex-col gap-8">
        <div>
          <div className="h-8 w-40 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-4 w-32 bg-gray-100 rounded-full animate-pulse mt-2" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-xl mb-4" />
              <div className="h-4 bg-gray-200 rounded-full w-1/2 mb-2" />
              <div className="h-6 bg-gray-100 rounded-full w-1/3" />
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-gray-50 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-4 bg-gray-200 rounded-full w-1/4" />
                <div className="h-3 bg-gray-100 rounded-full w-1/3" />
              </div>
            </div>
          ))}
        </div>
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
        <button
          onClick={fetchData}
          className="text-sm text-gray-400 hover:text-indigo-600 flex items-center gap-1 transition-colors duration-200"
        >
          🔄 Refresh
        </button>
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
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center text-2xl mb-4`}>
              {stat.icon}
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
            <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ===== SEARCH ===== */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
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
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg shrink-0">
                      {user.name ? user.name[0].toUpperCase() : "?"}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{user.name || "—"}</p>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {user.city && (
                          <span className="text-xs text-gray-400">
                            📍 {user.city}{user.country ? `, ${user.country}` : ""}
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

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full
                      ${stats.orderCount > 0
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-gray-100 text-gray-400"
                      }`}>
                      {stats.orderCount} order{stats.orderCount !== 1 ? "s" : ""}
                    </span>
                    <span className={`font-bold text-sm ${stats.totalSpent > 0 ? "text-green-600" : "text-gray-400"}`}>
                      ₦{(stats.totalSpent / 100).toLocaleString()}
                    </span>
                    <button
                      onClick={() => setExpandedUser(isExpanded ? null : user.id)}
                      className="text-sm bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
                    >
                      {isExpanded ? "Hide" : "Details"}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                <div className={`overflow-hidden transition-all duration-500 ${isExpanded ? "max-h-[500px]" : "max-h-0"}`}>
                  <div className="border-t border-gray-100 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {/* Account Info */}
                    <div>
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">
                        Account Info
                      </h3>
                      <div className="flex flex-col gap-2">
                        {[
                          { label: "Full Name", value: user.name || "—" },
                          { label: "Email", value: user.email },
                          { label: "Phone", value: user.phone || "—" },
                          { label: "Date of Birth", value: user.date_of_birth ? formatDate(user.date_of_birth) : "—" },
                          { label: "Joined", value: formatDate(user.created_at) },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-xs text-gray-400 font-medium">{item.label}</p>
                            <p className="text-sm font-semibold text-gray-700">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Address Info */}
                    <div>
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">
                        Address
                      </h3>
                      <div className="flex flex-col gap-2">
                        {[
                          { label: "Street Address", value: user.address || "—" },
                          { label: "City", value: user.city || "—" },
                          { label: "Country", value: user.country || "—" },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-xs text-gray-400 font-medium">{item.label}</p>
                            <p className="text-sm font-semibold text-gray-700">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Security + Orders */}
                    <div>
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">
                        Security
                      </h3>
                      <div className="flex flex-col gap-3">
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1">
                            Password Hash
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-mono text-gray-600 bg-gray-50 px-2 py-1 rounded-lg break-all flex-1">
                              {showPass
                                ? user.password
                                : "••••••••••••••••••••••••••••••"}
                            </p>
                            <button
                              onClick={() => togglePassword(user.id)}
                              className="text-xs text-indigo-500 hover:text-indigo-700 font-medium shrink-0 transition-colors duration-200"
                            >
                              {showPass ? "Hide" : "Show"}
                            </button>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            🔒 Encrypted with bcrypt
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400 font-medium">Order Stats</p>
                          <p className="text-sm font-semibold text-gray-700">
                            {stats.orderCount} order{stats.orderCount !== 1 ? "s" : ""} · ₦{(stats.totalSpent / 100).toLocaleString()} spent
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
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      {filtered.length > 0 && (
        <div className="text-xs text-gray-400 text-center">
          Showing {filtered.length} of {users.length} customers · Live from Railway MySQL ✅
        </div>
      )}

    </div>
  );
}