"use client";

import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { CartContext } from "@/lib/CartContext";
import { useSession } from "next-auth/react";

export default function Navbar() {
  const { cart } = useContext(CartContext);
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Load profile from localStorage — keyed to current user email
  useEffect(() => {
    if (!session?.user?.email) {
      setProfile(null);
      return;
    }
    const key = `blaqo_profile_${session.user.email}`;
    const saved = localStorage.getItem(key);
    if (saved) setProfile(JSON.parse(saved));
    else setProfile(null);
  }, [session?.user?.email]);

  const initials = session?.user?.name
    ? session.user.name[0].toUpperCase()
    : session?.user?.email?.[0]?.toUpperCase() || "?";

  function handleSignOut() {
    window.location.href = "/api/auth/signout?callbackUrl=/login";
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold text-indigo-600 hover:text-indigo-800 transition-colors duration-200"
        >
          Blaqo Techstore 🛒
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200 relative group"
          >
            Home
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full" />
          </Link>

          <Link
            href="/products"
            className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200 relative group"
          >
            Products
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full" />
          </Link>

          <Link
            href="/cart"
            className="relative text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            Cart
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-4 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Auth Section */}
          {session ? (
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs ring-2 ring-indigo-100 hover:ring-indigo-400 transition-all duration-200">
                  {profile?.avatar ? (
                    <img
                      src={profile.avatar}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <span>
                  {profile?.name || session.user.name || "Dashboard"}
                </span>
              </Link>
              <button
                onClick={handleSignOut}
                className="text-sm text-red-400 hover:text-red-600 hover:bg-red-50 px-4 py-1.5 rounded-full transition-all duration-200 font-medium"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-full hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span
            className={`block w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              menuOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              menuOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-gray-700 transition-all duration-300 ${
              menuOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? "max-h-72 mt-4" : "max-h-0"
        }`}
      >
        <div className="flex flex-col gap-4 pb-4">

          {/* Mobile Avatar */}
          {session && (
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                {profile?.avatar ? (
                  <img
                    src={profile.avatar}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">
                  {profile?.name || session.user.name || "User"}
                </p>
                <p className="text-gray-400 text-xs">{session.user.email}</p>
              </div>
            </div>
          )}

          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            Home
          </Link>
          <Link
            href="/products"
            onClick={() => setMenuOpen(false)}
            className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            Products
          </Link>
          <Link
            href="/cart"
            onClick={() => setMenuOpen(false)}
            className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            Cart {totalItems > 0 && `(${totalItems})`}
          </Link>

          {session ? (
            <>
              <Link
                href="/orders"
                onClick={() => setMenuOpen(false)}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                My Orders
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/edit-profile"
                onClick={() => setMenuOpen(false)}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                Edit Profile
              </Link>
              <button
                onClick={handleSignOut}
                className="text-left text-sm text-red-400 hover:text-red-600 transition-colors duration-200 font-medium"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => setMenuOpen(false)}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors duration-200"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}