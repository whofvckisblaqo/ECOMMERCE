"use client";

import { useContext, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CartContext } from "@/lib/CartContext";
import { saveOrder } from "@/lib/orders";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const { cart, clearCart } = useContext(CartContext);
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    phone: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("paystack");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Loading session
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in
  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Login Required</h2>
        <p className="text-gray-400 mb-8">
          You need to be signed in to proceed to checkout.
        </p>
        <button
          onClick={() => router.push("/login")}
          className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
        >
          Sign In to Continue →
        </button>
      </div>
    );
  }

  // Order success screen
  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6 animate-bounce">🎉</div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
          Order Placed!
        </h2>
        <p className="text-gray-400 mb-2">
          Thank you,{" "}
          <span className="text-indigo-600 font-semibold">{form.name}</span>!
        </p>
        <p className="text-gray-400 mb-2">
          Your order will be delivered to {form.address}, {form.city}.
        </p>
        <p className="text-gray-400 text-sm mb-8">
          📧 A confirmation email has been sent to{" "}
          <span className="font-medium text-indigo-500">{form.email}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => router.push("/orders")}
            className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
          >
            View My Orders →
          </button>
          <button
            onClick={() => router.push("/products")}
            className="border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-full font-semibold hover:bg-indigo-50 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Send confirmation email
  async function sendConfirmationEmail(order) {
    try {
      await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order }),
      });
      console.log("✅ Confirmation email sent to:", order.delivery.email);
    } catch (error) {
      console.error("Failed to send email:", error);
    }
  }

  // Paystack payment handler
  function handlePaystackPayment() {
    const PaystackPop = window.PaystackPop;

    if (!PaystackPop) {
      alert("Paystack failed to load. Please refresh and try again.");
      setLoading(false);
      return;
    }

    const handler = PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: form.email,
      amount: total,
      currency: "NGN",
      ref: `BLAQO-${Date.now()}`,
      metadata: {
        name: form.name,
        phone: form.phone,
        address: `${form.address}, ${form.city}`,
      },
      onSuccess: async (transaction) => {
        const order = {
          id: transaction.reference,
          date: new Date().toISOString(),
          items: cart,
          total,
          paymentMethod: "Paystack",
          status: "Paid",
          delivery: {
            name: form.name,
            email: form.email,
            phone: form.phone,
            address: form.address,
            city: form.city,
          },
        };
        await saveOrder(order);
        await sendConfirmationEmail(order);
        clearCart();
        setSubmitted(true);
      },
      onCancel: () => {
        setLoading(false);
        alert("Payment was cancelled.");
      },
    });

    handler.openIframe();
  }

  async function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);

  if (paymentMethod === "paystack") {
    handlePaystackPayment();
  } else {
    const order = {
      id: `BLAQO-${Date.now()}`,
      date: new Date().toISOString(),
      items: cart,
      total,
      paymentMethod: "Pay on Delivery",
      status: "Processing",
      delivery: {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
      },
    };

    console.log("Saving order:", order);

    const saved = await saveOrder(order);
    console.log("Order saved result:", saved);

    if (!saved) {
      alert("Failed to save order. Please try again.");
      setLoading(false);
      return;
    }

    await sendConfirmationEmail(order);
    clearCart();
    setLoading(false);
    setSubmitted(true);
  }
}

  return (
    <div>
      {/* Paystack inline script */}
      <script src="https://js.paystack.co/v1/inline.js" async />

      <h1 className="text-3xl font-bold text-gray-800 mb-2">Checkout</h1>
      <p className="text-gray-500 mb-8">
        Signed in as{" "}
        <span className="text-indigo-600 font-medium">{session.user.email}</span>
      </p>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* Checkout Form */}
        <div className="flex-1">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col gap-5"
          >
            {/* Delivery Details */}
            <h2 className="text-xl font-bold text-gray-800">
              Delivery Details
            </h2>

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
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Email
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
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="08012345678"
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Delivery Address
              </label>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="123 Herbert Macaulay Way"
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">City</label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Lagos"
                required
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
              />
            </div>

            {/* Payment Method */}
            <div className="flex flex-col gap-3 mt-2">
              <h2 className="text-xl font-bold text-gray-800">
                Payment Method
              </h2>

              {/* Paystack Option */}
              <div
                onClick={() => setPaymentMethod("paystack")}
                className={`flex items-center gap-4 border-2 rounded-xl p-4 cursor-pointer transition-all duration-200
                  ${paymentMethod === "paystack"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 hover:border-indigo-300"
                  }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200
                    ${paymentMethod === "paystack"
                      ? "border-indigo-600"
                      : "border-gray-300"
                    }`}
                >
                  {paymentMethod === "paystack" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-sm">
                    Pay with Paystack
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    Card, Bank Transfer, USSD & more
                  </p>
                </div>
                <div className="bg-[#00C3F7] text-white text-xs font-bold px-3 py-1 rounded-full">
                  Paystack
                </div>
              </div>

              {/* Pay on Delivery Option */}
              <div
                onClick={() => setPaymentMethod("delivery")}
                className={`flex items-center gap-4 border-2 rounded-xl p-4 cursor-pointer transition-all duration-200
                  ${paymentMethod === "delivery"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 hover:border-indigo-300"
                  }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200
                    ${paymentMethod === "delivery"
                      ? "border-indigo-600"
                      : "border-gray-300"
                    }`}
                >
                  {paymentMethod === "delivery" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-sm">
                    Pay on Delivery
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    Pay cash when your order arrives
                  </p>
                </div>
                <span className="text-2xl">🚚</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || cart.length === 0}
              className={`w-full py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md mt-2
                ${loading || cart.length === 0
                  ? "bg-indigo-300 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                }`}
            >
              {loading
                ? "Processing..."
                : paymentMethod === "paystack"
                ? `Pay ₦${(total / 100).toLocaleString()} with Paystack →`
                : "Place Order (Pay on Delivery) →"}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:w-80">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-800 mb-6">
              Order Summary
            </h2>

            <div className="flex flex-col gap-3 mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 font-medium">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-700">
                    ₦{((item.price * item.quantity) / 100).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 flex flex-col gap-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₦{(total / 100).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Delivery</span>
                <span className="text-green-500 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-bold text-gray-800 text-lg mt-2">
                <span>Total</span>
                <span className="text-indigo-600">
                  ₦{(total / 100).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}