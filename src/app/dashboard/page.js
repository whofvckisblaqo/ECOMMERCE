"use client";

import { useSession, signOut } from "next-auth/react";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CartContext } from "@/lib/CartContext";
import products from "@/lib/products";

export default function DashboardPage() {
  const { data: session, status, update } = useSession({ required: false });
  const { cart } = useContext(CartContext);
  const router = useRouter();
  const [profile, setProfile] = useState(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Force session refresh when dashboard loads
  useEffect(() => {
    update();
  }, []);

  // Load profile — keyed to current logged in user's email
  useEffect(() => {
    if (!session?.user?.email) return;

    async function loadProfile() {
      try {
        // Try MySQL first
        const res = await fetch(
          `/api/profile?email=${encodeURIComponent(session.user.email)}`
        );
        const data = await res.json();

        if (data.profile) {
          setProfile(data.profile);
          // Update localStorage cache
          const key = `blaqo_profile_${session.user.email}`;
          localStorage.setItem(key, JSON.stringify(data.profile));
        } else {
          // Fall back to localStorage
          const key = `blaqo_profile_${session.user.email}`;
          const saved = localStorage.getItem(key);
          if (saved) {
            setProfile(JSON.parse(saved));
          } else {
            setProfile(null);
          }
        }
      } catch (error) {
        // Fall back to localStorage if API fails
        const key = `blaqo_profile_${session.user.email}`;
        const saved = localStorage.getItem(key);
        if (saved) setProfile(JSON.parse(saved));
        else setProfile(null);
      }
    }

    loadProfile();
  }, [session?.user?.email]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Access Denied</h2>
        <p className="text-gray-400 mb-8">
          You need to be signed in to view your dashboard.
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

  const displayName = profile?.name || session?.user?.name || "User";
  const displayEmail = profile?.email || session?.user?.email;

  const initials = displayName
    ? displayName.split(" ").map((n) => n[0]).join("").toUpperCase()
    : displayEmail?.[0]?.toUpperCase() || "?";

  function handleSignOut() {
    window.location.href = "/api/auth/signout?callbackUrl=/login";
  }

  return (
    <div className="flex flex-col gap-8">

      {/* ===== WELCOME BANNER ===== */}
      <div className="bg-indigo-600 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white,transparent)]" />
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6">

          {/* Avatar */}
          <div className="w-20 h-20 rounded-full border-4 border-white/30 overflow-hidden bg-white/20 flex items-center justify-center text-3xl font-extrabold text-white shrink-0">
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          {/* Info */}
          <div className="text-center sm:text-left flex-1">
            <p className="text-indigo-200 text-sm font-medium mb-1">
              Welcome back 👋
            </p>
            <h1 className="text-3xl font-extrabold mb-1">{displayName}</h1>
            <p className="text-indigo-200 text-sm">{displayEmail}</p>
            {profile?.city && (
              <p className="text-indigo-200 text-sm mt-1">
                📍 {profile.city}
              </p>
            )}
            {profile?.bio && (
              <p className="text-indigo-100 text-sm mt-2 italic">
                "{profile.bio}"
              </p>
            )}
          </div>

          {/* Sign Out */}
          <button
            onClick={handleSignOut}
            className="shrink-0 bg-white/20 hover:bg-white/30 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: "🛒",
            label: "Items in Cart",
            value: totalItems,
            sub: "Ready to checkout",
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            icon: "💰",
            label: "Cart Value",
            value: `₦${(totalValue / 100).toLocaleString()}`,
            sub: "Current total",
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            icon: "📦",
            label: "Total Products",
            value: products.length,
            sub: "Available in store",
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
          {
            icon: "⭐",
            label: "Member Status",
            value: "Active",
            sub: "Verified account",
            color: "text-purple-600",
            bg: "bg-purple-50",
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
            <p className="text-gray-400 text-xs mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ===== CART SUMMARY ===== */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Your Cart</h2>
            <Link
              href="/cart"
              className="text-sm text-indigo-600 hover:underline font-medium transition-all duration-200"
            >
              View Full Cart →
            </Link>
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-5xl mb-4">🛒</div>
              <p className="text-gray-400 mb-4">Your cart is empty</p>
              <Link
                href="/products"
                className="bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 hover:scale-105 transition-all duration-200"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-all duration-200"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover"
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
                    ₦{((item.price * item.quantity) / 100).toLocaleString()}
                  </p>
                </div>
              ))}

              {/* Total */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                <span className="font-bold text-gray-800">Total</span>
                <span className="font-extrabold text-indigo-600 text-lg">
                  ₦{(totalValue / 100).toLocaleString()}
                </span>
              </div>

              <Link
                href="/checkout"
                className="w-full bg-indigo-600 text-white py-3 rounded-full font-semibold text-center hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
              >
                Proceed to Checkout →
              </Link>
            </div>
          )}
        </div>

        {/* ===== QUICK LINKS + ACCOUNT INFO ===== */}
        <div className="flex flex-col gap-6">

          {/* Quick Links */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Quick Links
            </h2>
            <div className="flex flex-col gap-2">
              {[
                { icon: "📦", label: "My Orders", href: "/orders" },
                { icon: "✏️", label: "Edit Profile", href: "/dashboard/edit-profile" },
                { icon: "🛍️", label: "Browse Products", href: "/products" },
                { icon: "🛒", label: "View Cart", href: "/cart" },
                { icon: "💳", label: "Checkout", href: "/checkout" },
                { icon: "🏠", label: "Home", href: "/" },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 transition-all duration-200 group"
                >
                  <span className="text-xl group-hover:scale-110 transition-transform duration-200">
                    {link.icon}
                  </span>
                  <span className="font-medium text-sm">{link.label}</span>
                  <span className="ml-auto text-gray-300 group-hover:text-indigo-400 transition-colors duration-200">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Account Info */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Account Info</h2>
              <Link
                href="/dashboard/edit-profile"
                className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
              >
                Edit ✏️
              </Link>
            </div>
            <div className="flex flex-col gap-3">

              {/* Mini Avatar */}
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center text-lg font-extrabold text-indigo-600 shrink-0">
                  {profile?.avatar ? (
                    <img
                      src={profile.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">
                    {displayName}
                  </p>
                  <p className="text-gray-400 text-xs">{displayEmail}</p>
                </div>
              </div>

              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-400 font-medium">Phone</p>
                <p className="text-sm font-semibold text-gray-700">
                  {profile?.phone || "—"}
                </p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-400 font-medium">Address</p>
                <p className="text-sm font-semibold text-gray-700">
                  {profile?.address
                    ? `${profile.address}${
                        profile.city ? ", " + profile.city : ""
                      }`
                    : "—"}
                </p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs text-gray-400 font-medium">
                  Account Status
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-600">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  Active
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ===== RECOMMENDED PRODUCTS ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            Recommended For You
          </h2>
          <Link
            href="/products"
            className="text-sm text-indigo-600 hover:underline font-medium"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.slice(3, 6).map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="block"
            >
              <div className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 hover:-translate-y-0.5 transition-all duration-200 group">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-14 h-14 rounded-xl object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm group-hover:text-indigo-600 transition-colors duration-200 truncate">
                    {product.name}
                  </p>
                  <p className="text-indigo-600 font-bold text-sm mt-0.5">
                    ₦{(product.price / 100).toLocaleString()}
                  </p>
                </div>
                <span className="text-gray-300 group-hover:text-indigo-400 transition-colors duration-200">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}