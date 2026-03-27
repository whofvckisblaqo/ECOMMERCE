"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const countries = [
  "Nigeria", "Ghana", "Kenya", "South Africa", "United Kingdom",
  "United States", "Canada", "Australia", "Other"
];

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    city: "",
    country: "Nigeria",
    dateOfBirth: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1); // Step 1: Account, Step 2: Personal

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  function handleNextStep(e) {
    e.preventDefault();

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Please enter your full name");
      return;
    }
    if (!form.email) {
      setError("Please enter your email address");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError("");
    setStep(2);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          address: form.address,
          city: form.city,
          country: form.country,
          dateOfBirth: form.dateOfBirth,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login?registered=true");
      }, 2500);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  function getPasswordStrength(password) {
    if (!password) return null;
    if (password.length < 6) return { label: "Too short", color: "bg-red-400", width: "w-1/4" };
    if (password.length < 8) return { label: "Weak", color: "bg-orange-400", width: "w-2/4" };
    if (password.match(/[A-Z]/) && password.match(/[0-9]/)) return { label: "Strong", color: "bg-green-500", width: "w-full" };
    return { label: "Medium", color: "bg-yellow-400", width: "w-3/4" };
  }

  const strength = getPasswordStrength(form.password);

  // Success screen
  if (success) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Account Created!
          </h2>
          <p className="text-gray-400 mb-1">
            Welcome to Blaqo Techstore,{" "}
            <span className="text-indigo-600 font-semibold">{form.name}</span>!
          </p>
          <p className="text-gray-400 text-sm mb-6">
            Redirecting you to login...
          </p>
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div className="bg-indigo-600 h-1.5 rounded-full animate-pulse w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-16">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-sm border border-gray-100 p-8">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-md">
            👤
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800">
            Create Account
          </h1>
          <p className="text-gray-400 mt-1">Join Blaqo Techstore today</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex-1 flex flex-col items-center gap-1`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
              ${step >= 1 ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              1
            </div>
            <span className={`text-xs font-medium ${step >= 1 ? "text-indigo-600" : "text-gray-400"}`}>
              Account
            </span>
          </div>
          <div className={`flex-1 h-0.5 transition-all duration-300 ${step >= 2 ? "bg-indigo-600" : "bg-gray-200"}`} />
          <div className={`flex-1 flex flex-col items-center gap-1`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
              ${step >= 2 ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              2
            </div>
            <span className={`text-xs font-medium ${step >= 2 ? "text-indigo-600" : "text-gray-400"}`}>
              Personal
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-xl mb-6 text-center flex items-center justify-center gap-2">
            <span>⚠️</span>
            {error}
          </div>
        )}

        {/* ===== STEP 1 — Account Info ===== */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 w-full"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-medium transition-colors duration-200"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {strength && (
                <div className="flex flex-col gap-1">
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div className={`${strength.color} ${strength.width} h-1.5 rounded-full transition-all duration-300`} />
                  </div>
                  <p className={`text-xs font-medium ${
                    strength.label === "Strong" ? "text-green-500" :
                    strength.label === "Medium" ? "text-yellow-500" :
                    "text-red-400"}`}>
                    {strength.label} password
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                required
                className={`border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200
                  ${form.confirmPassword && form.password !== form.confirmPassword
                    ? "border-red-300 bg-red-50"
                    : form.confirmPassword && form.password === form.confirmPassword
                    ? "border-green-300 bg-green-50"
                    : "border-gray-200 hover:border-indigo-300"
                  }`}
              />
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-xs text-red-400 font-medium">⚠️ Passwords do not match</p>
              )}
              {form.confirmPassword && form.password === form.confirmPassword && (
                <p className="text-xs text-green-500 font-medium">✅ Passwords match</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full font-semibold text-white bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
            >
              Continue → Personal Details
            </button>
          </form>
        )}

        {/* ===== STEP 2 — Personal Info ===== */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Country
                </label>
                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer"
                >
                  {countries.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Info box */}
            <div className="bg-indigo-50 rounded-xl p-4 text-sm text-indigo-600">
              <p className="font-semibold mb-1">💡 Why we need this?</p>
              <p className="text-indigo-500 text-xs leading-relaxed">
                Your address and location details help us deliver your orders faster. All fields on this step are optional.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-all duration-200"
              >
                ← Back
              </button>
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
                    Creating Account...
                  </>
                ) : (
                  "Create Account 🎉"
                )}
              </button>
            </div>
          </form>
        )}

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-gray-400 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-indigo-600 font-semibold hover:underline transition-all duration-200"
          >
            Sign in →
          </Link>
        </p>

      </div>
    </div>
  );
}