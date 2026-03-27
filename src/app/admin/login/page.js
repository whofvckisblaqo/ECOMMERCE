"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/lib/AdminAuthContext";

export default function AdminLoginPage() {
  const { adminLogin } = useAdmin();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      const success = adminLogin(username, password);
      if (success) {
        router.push("/admin");
      } else {
        setError("Invalid admin credentials. Please try again.");
      }
      setLoading(false);
    }, 800);
  }

  return (
    <div className="flex items-center justify-center py-16">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-gray-100 p-8">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-md">
            🔐
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800">Admin Login</h1>
          <p className="text-gray-400 mt-2">Blaqo Techstore Admin Panel</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-500 text-sm px-4 py-3 rounded-xl mb-6 text-center animate-pulse">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
              className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md
              ${loading
                ? "bg-indigo-300 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
              }`}
          >
            {loading ? "Signing in..." : "Sign In to Admin →"}
          </button>
        </form>

        {/* Test Credentials */}
        <div className="mt-6 bg-indigo-50 rounded-xl p-4 text-sm text-indigo-600 text-center">
          <p className="font-semibold mb-1">Test Credentials</p>
          <p>Username: admin</p>
          <p>Password: blaqoadmin2024</p>
        </div>

      </div>
    </div>
  );
}