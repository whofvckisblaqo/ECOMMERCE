"use client";

import { useState, useEffect } from "react";
import { useAdmin } from "@/lib/AdminAuthContext";
import { useRouter } from "next/navigation";

export default function AdminSettingsPage() {
  const { adminLogout } = useAdmin();
  const router = useRouter();
  const [pageLoading, setPageLoading] = useState(true);

  // Password
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // Store Info
  const [storeForm, setStoreForm] = useState({
    storeName: "Blaqo Techstore",
    storeEmail: "hello@blaqo.com",
    storePhone: "+234 801 234 5678",
    storeAddress: "Enugu, Nigeria",
    currency: "NGN",
    deliveryFee: "0",
    adminUsername: "admin",
    adminPassword: "blaqoadmin2024",
  });
  const [storeLoading, setStoreLoading] = useState(false);
  const [storeSuccess, setStoreSuccess] = useState(false);
  const [storeError, setStoreError] = useState("");

  // Notifications
  const [notifications, setNotifications] = useState({
    emailOnOrder: true,
    emailOnPayment: true,
    emailOnSignup: false,
  });
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifSuccess, setNotifSuccess] = useState(false);

  // Load settings from MongoDB on mount
  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.settings) {
        const s = data.settings;
        setStoreForm({
          storeName: s.storeName || "Blaqo Techstore",
          storeEmail: s.storeEmail || "hello@blaqo.com",
          storePhone: s.storePhone || "+234 801 234 5678",
          storeAddress: s.storeAddress || "Enugu, Nigeria",
          currency: s.currency || "NGN",
          deliveryFee: s.deliveryFee || "0",
          adminUsername: s.adminUsername || "admin",
          adminPassword: s.adminPassword || "blaqoadmin2024",
        });
        if (s.notifications) setNotifications(s.notifications);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setPageLoading(false);
    }
  }

  async function saveSettings(updates) {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error("Failed to save settings");
    return true;
  }

  function handlePasswordChange(e) {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    setPasswordError("");
  }

  function handleStoreChange(e) {
    setStoreForm({ ...storeForm, [e.target.name]: e.target.value });
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");

    // Check current password against stored value
    if (passwordForm.currentPassword !== storeForm.adminPassword) {
      setPasswordError("Current password is incorrect.");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      await saveSettings({
        ...storeForm,
        notifications,
        adminPassword: passwordForm.newPassword,
      });

      // Update local state
      setStoreForm((prev) => ({
        ...prev,
        adminPassword: passwordForm.newPassword,
      }));

      setPasswordSuccess(true);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (error) {
      setPasswordError("Failed to update password. Try again.");
    } finally {
      setPasswordLoading(false);
    }
  }

  async function handleStoreSubmit(e) {
    e.preventDefault();
    setStoreLoading(true);
    setStoreError("");

    try {
      await saveSettings({ ...storeForm, notifications });
      setStoreSuccess(true);
      setTimeout(() => setStoreSuccess(false), 3000);
    } catch (error) {
      setStoreError("Failed to save settings. Try again.");
    } finally {
      setStoreLoading(false);
    }
  }

  async function handleNotifToggle(key) {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    setNotifLoading(true);

    try {
      await saveSettings({ ...storeForm, notifications: updated });
      setNotifSuccess(true);
      setTimeout(() => setNotifSuccess(false), 2000);
    } catch {
      // Revert on failure
      setNotifications(notifications);
    } finally {
      setNotifLoading(false);
    }
  }

  function handleLogout() {
    adminLogout();
    router.push("/admin/login");
  }

  if (pageLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-32 bg-gray-200 rounded-full animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 rounded-full mb-4" />
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="h-12 bg-gray-100 rounded-xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          Settings
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          All changes are saved to MongoDB and take effect immediately
        </p>
      </div>

      {/* ===== ADMIN ACCOUNT ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4">
          <h2 className="text-lg font-bold text-white">🔐 Admin Account</h2>
          <p className="text-indigo-200 text-sm mt-0.5">
            Your admin login credentials
          </p>
        </div>

        <div className="p-6">
          {/* Current Admin Info */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
              A
            </div>
            <div>
              <p className="font-bold text-gray-800">Administrator</p>
              <p className="text-gray-400 text-sm">
                Username:{" "}
                <span className="font-semibold text-gray-600">
                  {storeForm.adminUsername}
                </span>
              </p>
              <p className="text-gray-400 text-sm">
                Password:{" "}
                <span className="font-semibold text-gray-600">
                  {"•".repeat(storeForm.adminPassword?.length || 8)}
                </span>
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 mt-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Active Session
              </span>
            </div>
          </div>

          {/* Change Password */}
          <h3 className="font-bold text-gray-800 mb-4">🔑 Change Password</h3>

          {passwordError && (
            <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
              <span>⚠️</span> {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
              <span>✅</span> Password updated successfully! Use your new password next time you login.
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Min. 6 characters"
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Re-enter new password"
                  required
                  className={`border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200
                    ${passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword
                      ? "border-red-300 bg-red-50"
                      : passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword
                      ? "border-green-300 bg-green-50"
                      : "border-gray-200 hover:border-indigo-300"
                    }`}
                />
                {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                  <p className="text-xs text-red-400">⚠️ Passwords do not match</p>
                )}
                {passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword && (
                  <p className="text-xs text-green-500">✅ Passwords match</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={() => setShowPasswords(!showPasswords)}
                  className="rounded"
                />
                Show passwords
              </label>
            </div>

            <div>
              <button
                type="submit"
                disabled={passwordLoading}
                className={`px-6 py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md flex items-center gap-2
                  ${passwordLoading
                    ? "bg-indigo-300 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                  }`}
              >
                {passwordLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  "🔑 Update Password"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ===== STORE SETTINGS ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4">
          <h2 className="text-lg font-bold text-white">🏪 Store Settings</h2>
          <p className="text-indigo-200 text-sm mt-0.5">
            Manage your store information
          </p>
        </div>

        <div className="p-6">
          {storeSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
              <span>✅</span> Store settings saved to database!
            </div>
          )}
          {storeError && (
            <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
              <span>⚠️</span> {storeError}
            </div>
          )}

          <form onSubmit={handleStoreSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Store Name</label>
                <input
                  type="text"
                  name="storeName"
                  value={storeForm.storeName}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Store Email</label>
                <input
                  type="email"
                  name="storeEmail"
                  value={storeForm.storeEmail}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Store Phone</label>
                <input
                  type="tel"
                  name="storePhone"
                  value={storeForm.storePhone}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Store Address</label>
                <input
                  type="text"
                  name="storeAddress"
                  value={storeForm.storeAddress}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Currency</label>
                <select
                  name="currency"
                  value={storeForm.currency}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer"
                >
                  <option value="NGN">NGN — Nigerian Naira (₦)</option>
                  <option value="USD">USD — US Dollar ($)</option>
                  <option value="GBP">GBP — British Pound (£)</option>
                  <option value="EUR">EUR — Euro (€)</option>
                  <option value="GHS">GHS — Ghanaian Cedi (₵)</option>
                  <option value="KES">KES — Kenyan Shilling (KSh)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Delivery Fee (₦)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₦</span>
                  <input
                    type="number"
                    name="deliveryFee"
                    value={storeForm.deliveryFee}
                    onChange={handleStoreChange}
                    min="0"
                    placeholder="0 = free delivery"
                    className="border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 w-full"
                  />
                </div>
                {storeForm.deliveryFee === "0" && (
                  <p className="text-xs text-green-500 font-medium">✅ Free delivery enabled</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Admin Username</label>
                <input
                  type="text"
                  name="adminUsername"
                  value={storeForm.adminUsername}
                  onChange={handleStoreChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
                <p className="text-xs text-gray-400">
                  This is the username used to log into admin panel
                </p>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={storeLoading}
                className={`px-6 py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md flex items-center gap-2
                  ${storeLoading
                    ? "bg-indigo-300 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                  }`}
              >
                {storeLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  "💾 Save Store Settings"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ===== NOTIFICATION SETTINGS ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4">
          <h2 className="text-lg font-bold text-white">🔔 Notification Settings</h2>
          <p className="text-indigo-200 text-sm mt-0.5">
            Control what emails you receive — saved to database instantly
          </p>
        </div>

        <div className="p-6 flex flex-col gap-4">
          {notifSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
              <span>✅</span> Notification preference saved!
            </div>
          )}

          {[
            {
              key: "emailOnOrder",
              icon: "🛒",
              label: "New Order Email",
              desc: "Get notified when a customer places an order",
            },
            {
              key: "emailOnPayment",
              icon: "💳",
              label: "Payment Confirmed Email",
              desc: "Get notified when Paystack confirms a payment",
            },
            {
              key: "emailOnSignup",
              icon: "👤",
              label: "New Customer Email",
              desc: "Get notified when a new customer signs up",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{item.label}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{item.desc}</p>
                </div>
              </div>

              <button
                onClick={() => handleNotifToggle(item.key)}
                disabled={notifLoading}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 shrink-0 ${
                  notifications[item.key] ? "bg-indigo-600" : "bg-gray-200"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                    notifications[item.key] ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ===== SECURITY ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4">
          <h2 className="text-lg font-bold text-white">🛡️ Security</h2>
          <p className="text-indigo-200 text-sm mt-0.5">Manage your admin session</p>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-xl">🔓</div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">Current Session</p>
                <p className="text-gray-400 text-xs mt-0.5">Logged in as Admin</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Active
            </span>
          </div>

          <div className="border border-red-100 rounded-2xl p-4">
            <h3 className="font-bold text-red-500 mb-3 text-sm">⚠️ Danger Zone</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-200 hover:scale-105 active:scale-95"
              >
                🚪 Logout from Admin
              </button>
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to clear all admin session data?")) {
                    localStorage.removeItem("blaqo_admin");
                    handleLogout();
                  }
                }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-red-50 text-red-500 hover:bg-red-600 hover:text-white transition-all duration-200 hover:scale-105 active:scale-95"
              >
                🗑️ Clear Session & Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== SYSTEM INFO ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">ℹ️ System Info</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[
            { label: "Store", value: storeForm.storeName },
            { label: "Framework", value: "Next.js 16" },
            { label: "Database", value: "MongoDB Atlas" },
            { label: "Auth", value: "NextAuth.js" },
            { label: "Payments", value: "Paystack" },
            { label: "Images", value: "Cloudinary" },
            { label: "Email", value: "Resend" },
            { label: "Version", value: "v1.0.0" },
          ].map((item) => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-medium">{item.label}</p>
              <p className="text-sm font-semibold text-gray-700 mt-0.5 truncate">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}