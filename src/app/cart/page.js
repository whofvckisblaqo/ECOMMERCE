"use client";

import { useContext } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CartContext } from "@/lib/CartContext";

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useContext(CartContext);
  const router = useRouter();

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-3">Your cart is empty</h2>
        <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
        <Link
          href="/products"
          className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Cart</h1>
      <p className="text-gray-500 mb-8">{cart.length} item{cart.length > 1 ? "s" : ""} in your cart</p>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* Cart Items */}
        <div className="flex-1 flex flex-col gap-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row items-center gap-5 hover:shadow-md transition-shadow duration-300"
            >
              {/* Image */}
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Info */}
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-semibold text-gray-800 text-lg">{item.name}</h3>
                <p className="text-indigo-600 font-bold mt-1">
                  ₦{(item.price / 100).toLocaleString()}
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Quantity: {item.quantity}
                </p>
              </div>

              {/* Subtotal + Remove */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-gray-700 font-bold text-lg">
                  ₦{((item.price * item.quantity) / 100).toLocaleString()}
                </span>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-sm text-red-400 hover:text-red-600 hover:bg-red-50 px-3 py-1 rounded-full transition-all duration-200"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          {/* Clear Cart */}
          <button
            onClick={clearCart}
            className="self-start text-sm text-gray-400 hover:text-red-500 hover:bg-red-50 px-4 py-2 rounded-full transition-all duration-200 mt-2"
          >
            🗑 Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="lg:w-80">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>

            <div className="flex flex-col gap-3 mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm text-gray-500">
                  <span>{item.name} x{item.quantity}</span>
                  <span>₦{((item.price * item.quantity) / 100).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between font-bold text-gray-800 text-lg">
                <span>Total</span>
                <span className="text-indigo-600">₦{(total / 100).toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => router.push("/checkout")}
              className="w-full bg-indigo-600 text-white py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
            >
              Proceed to Checkout →
            </button>

            <Link
              href="/products"
              className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors duration-200 mt-4"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
