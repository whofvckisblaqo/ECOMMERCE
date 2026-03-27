"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setFeaturedProducts((data.products || []).slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch products:", error);
      }
    }
    fetchProducts();
  }, []);

  return (
    <div className="flex flex-col gap-24">

      {/* ===== HERO SECTION ===== */}
      <section className="flex flex-col-reverse lg:flex-row items-center gap-12 py-10">
        {/* Text */}
        <div className="flex-1 text-center lg:text-left">
          <span className="inline-block bg-indigo-50 text-indigo-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            🇳🇬 Delivering across Nigeria
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-800 leading-tight mb-6">
            Premium Tech <br />
            <span className="text-indigo-600">Accessories</span> for <br />
            Every Setup
          </h1>
          <p className="text-gray-500 text-lg mb-8 max-w-lg mx-auto lg:mx-0">
            Shop the best keyboards, headphones, hubs and more — all delivered
            fast to your door anywhere in Nigeria.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link
              href="/products"
              className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md text-center"
            >
              Shop Now →
            </Link>
            <Link
              href="#featured"
              className="border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-full font-semibold hover:bg-indigo-50 hover:scale-105 active:scale-95 transition-all duration-200 text-center"
            >
              See Featured
            </Link>
          </div>
        </div>

        {/* Hero Image */}
        <div className="flex-1 w-full">
          <div className="relative w-full h-72 sm:h-96 rounded-3xl overflow-hidden shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800"
              alt="Tech setup"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/30 to-transparent" />
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { number: "500+", label: "Products Sold" },
          { number: "200+", label: "Happy Customers" },
          { number: "36", label: "States Covered" },
          { number: "4.9★", label: "Average Rating" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <p className="text-3xl font-extrabold text-indigo-600 mb-1">
              {stat.number}
            </p>
            <p className="text-gray-500 text-sm">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section id="featured">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-800">
              Featured Products
            </h2>
            <p className="text-gray-400 mt-1">Handpicked just for you</p>
          </div>
          <Link
            href="/products"
            className="text-indigo-600 font-semibold hover:underline transition-all duration-200 hidden sm:block"
          >
            View All →
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
              >
                <div className="h-52 bg-gray-200" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                  <div className="h-3 bg-gray-200 rounded-full w-full" />
                  <div className="h-3 bg-gray-200 rounded-full w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="block"
              >
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="overflow-hidden h-52 bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors duration-200">
                      {product.name}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-indigo-600 font-bold text-lg">
                        ₦{(product.price / 100).toLocaleString()}
                      </span>
                      <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-medium group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200">
                        View →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Mobile View All */}
        <div className="text-center mt-8 sm:hidden">
          <Link
            href="/products"
            className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition-all duration-200"
          >
            View All Products →
          </Link>
        </div>
      </section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-800">
            Why Choose Blaqo?
          </h2>
          <p className="text-gray-400 mt-2">
            We're built for Nigerian tech lovers
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: "🚀",
              title: "Fast Delivery",
              desc: "Same-day delivery in Enugu, 2-3 days nationwide.",
            },
            {
              icon: "✅",
              title: "Genuine Products",
              desc: "Every product is 100% original and quality tested.",
            },
            {
              icon: "💳",
              title: "Secure Payments",
              desc: "Pay safely with Paystack — cards, transfer & USSD.",
            },
            {
              icon: "🔄",
              title: "Easy Returns",
              desc: "Not satisfied? Return within 7 days, no questions asked.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300"
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {item.icon}
              </div>
              <h3 className="font-bold text-gray-800 mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CATEGORIES SECTION ===== */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-800">
            Shop by Category
          </h2>
          <p className="text-gray-400 mt-2">
            Find exactly what you're looking for
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: "🎧",
              label: "Audio",
              image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
            },
            {
              icon: "⌨️",
              label: "Keyboards",
              image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400",
            },
            {
              icon: "🖥️",
              label: "Accessories",
              image: "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400",
            },
            {
              icon: "📷",
              label: "Cameras",
              image: "https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=400",
            },
          ].map((cat) => (
            <Link key={cat.label} href="/products" className="block">
              <div className="relative rounded-2xl overflow-hidden h-36 sm:h-48 group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <span className="text-xl">{cat.icon}</span>
                  <p className="font-bold text-sm mt-0.5">{cat.label}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-800">
            What Customers Say
          </h2>
          <p className="text-gray-400 mt-2">Real reviews from real Nigerians</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              name: "Chukwuemeka O.",
              location: "Enugu",
              review:
                "Got my mechanical keyboard in less than 24 hours. Quality is top notch, exactly as described!",
              rating: 5,
            },
            {
              name: "Fatima A.",
              location: "Abuja",
              review:
                "Paystack payment was so smooth. My headphones arrived well packaged. Will definitely order again.",
              rating: 5,
            },
            {
              name: "Tunde B.",
              location: "Lagos",
              review:
                "Best tech store in Nigeria hands down. Prices are fair and customer service is amazing.",
              rating: 5,
            },
          ].map((review) => (
            <div
              key={review.name}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <span key={i} className="text-yellow-400 text-lg">
                    ★
                  </span>
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                "{review.review}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                  {review.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">
                    {review.name}
                  </p>
                  <p className="text-gray-400 text-xs">{review.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="bg-indigo-600 rounded-3xl p-10 sm:p-16 text-center text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white,transparent)]" />
        <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 relative z-10">
          Ready to upgrade your setup?
        </h2>
        <p className="text-indigo-100 text-lg mb-8 relative z-10">
          Shop now and get free delivery on your first order.
        </p>
        <Link
          href="/products"
          className="inline-block bg-white text-indigo-600 px-10 py-3 rounded-full font-bold hover:bg-indigo-50 hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg relative z-10"
        >
          Start Shopping →
        </Link>
      </section>

    </div>
  );
}