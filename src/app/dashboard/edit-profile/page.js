"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function EditProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    bio: "",
  });

  const [avatar, setAvatar] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarHovered, setAvatarHovered] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Load profile from MySQL first, fallback to localStorage
  useEffect(() => {
    if (!session?.user?.email) return;

    async function loadProfile() {
      try {
        const res = await fetch(
          `/api/profile?email=${encodeURIComponent(session.user.email)}`
        );
        const data = await res.json();

        if (data.profile) {
          const p = data.profile;
          setForm({
            name: p.name || session.user.name || "",
            email: p.email || session.user.email || "",
            phone: p.phone || "",
            address: p.address || "",
            city: p.city || "",
            bio: p.bio || "",
          });
          if (p.avatar) setAvatar(p.avatar);

          // Update localStorage cache
          const key = `blaqo_profile_${session.user.email}`;
          localStorage.setItem(key, JSON.stringify(p));
        } else {
          // Fall back to localStorage
          const key = `blaqo_profile_${session.user.email}`;
          const saved = localStorage.getItem(key);
          if (saved) {
            const parsed = JSON.parse(saved);
            setForm({
              name: parsed.name || session.user.name || "",
              email: parsed.email || session.user.email || "",
              phone: parsed.phone || "",
              address: parsed.address || "",
              city: parsed.city || "",
              bio: parsed.bio || "",
            });
            if (parsed.avatar) setAvatar(parsed.avatar);
          } else {
            setForm((prev) => ({
              ...prev,
              name: session.user.name || "",
              email: session.user.email || "",
            }));
          }
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        setForm((prev) => ({
          ...prev,
          name: session.user.name || "",
          email: session.user.email || "",
        }));
      } finally {
        setPageLoading(false);
      }
    }

    loadProfile();
  }, [session?.user?.email]);

  if (status === "loading" || pageLoading) {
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
          You need to be signed in to edit your profile.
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

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    setAvatar(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      // Save to MySQL
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: session.user.email,
          name: form.name,
          phone: form.phone,
          address: form.address,
          city: form.city,
          bio: form.bio,
          avatar: avatar || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to save profile");
        setLoading(false);
        return;
      }

      // Also update localStorage cache
      const key = `blaqo_profile_${session.user.email}`;
      localStorage.setItem(
        key,
        JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          bio: form.bio,
          avatar: avatar || null,
        })
      );

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save profile:", error);
      alert("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const initials = form.name
    ? form.name.split(" ").map((n) => n[0]).join("").toUpperCase()
    : session?.user?.email?.[0]?.toUpperCase() || "?";

  return (
    <div className="flex flex-col gap-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">
            Edit Profile
          </h1>
          <p className="text-gray-400 mt-1">Update your personal information</p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors duration-200 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">
            ←
          </span>
          Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* ===== LEFT — Avatar Card ===== */}
        <div className="lg:w-72 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center">

            {/* Avatar Upload Area */}
            <div
              className="relative mb-4 cursor-pointer"
              onMouseEnter={() => setAvatarHovered(true)}
              onMouseLeave={() => setAvatarHovered(false)}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-indigo-50 bg-indigo-100 flex items-center justify-center text-4xl font-extrabold text-indigo-600">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div
                className={`absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center transition-all duration-200 ${
                  avatarHovered ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="text-white text-xl">📷</span>
                <span className="text-white text-xs font-semibold mt-1">
                  Change
                </span>
              </div>

              <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />

            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
              >
                Upload Photo
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  className="text-xs bg-red-50 text-red-400 px-3 py-1.5 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all duration-200"
                >
                  Remove
                </button>
              )}
            </div>

            <p className="text-gray-400 text-xs mb-4">
              JPG, PNG or GIF · Max 2MB
            </p>

            <h2 className="font-bold text-gray-800 text-lg">
              {form.name || "Your Name"}
            </h2>
            <p className="text-gray-400 text-sm mt-1">{form.email}</p>
            {form.city && (
              <p className="text-gray-400 text-sm mt-1">📍 {form.city}</p>
            )}
            {form.bio && (
              <p className="text-gray-500 text-sm mt-3 leading-relaxed italic">
                "{form.bio}"
              </p>
            )}
            <div className="mt-4 w-full border-t border-gray-100 pt-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-600">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Active Account
              </span>
            </div>
          </div>

          {/* Tips Card */}
          <div className="bg-indigo-50 rounded-2xl p-5">
            <h3 className="font-bold text-indigo-700 mb-3 text-sm">
              💡 Profile Tips
            </h3>
            <ul className="flex flex-col gap-2 text-indigo-600 text-xs leading-relaxed">
              <li>✅ Upload a clear photo for your profile</li>
              <li>✅ Add your phone for faster delivery</li>
              <li>✅ Save your address to speed up checkout</li>
              <li>✅ Add a bio to personalize your account</li>
            </ul>
          </div>
        </div>

        {/* ===== RIGHT — Edit Form ===== */}
        <div className="flex-1">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col gap-6"
          >

            {/* Personal Info */}
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
                Personal Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08012345678"
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Lagos"
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
                Delivery Address
              </h2>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Street Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="123 Herbert Macaulay Way"
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>
            </div>

            {/* Bio */}
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">
                About You
              </h2>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Bio{" "}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell us a little about yourself..."
                  rows={3}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 resize-none"
                />
              </div>
            </div>

            {/* Success Message */}
            {saved && (
              <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl text-center font-medium flex items-center justify-center gap-2">
                <span>✅</span>
                Profile saved to database successfully!
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2
                  ${loading
                    ? "bg-indigo-300 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                  }`}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
              <Link
                href="/dashboard"
                className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 hover:scale-105 active:scale-95 transition-all duration-200 text-center"
              >
                Cancel
              </Link>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}