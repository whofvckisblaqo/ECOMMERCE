"use client";

import { useContext, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CartContext } from "@/lib/CartContext";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        const allProducts = data.products || [];
        const found = allProducts.find((p) => p.id === id);
        setProduct(found || null);
        setRelated(allProducts.filter((p) => p.id !== id).slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-700 mb-4">Product not found</h2>
        <Link href="/products" className="text-indigo-600 hover:underline font-medium">
          ← Back to Products
        </Link>
      </div>
    );
  }

  function handleAddToCart() {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div>
      {/* Back Button */}
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors duration-200 mb-8 group"
      >
        <span className="group-hover:-translate-x-1 transition-transform duration-200">←</span>
        Back to Products
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex flex-col md:flex-row">

          {/* Product Image */}
          <div className="md:w-1/2 h-72 md:h-auto overflow-hidden bg-gray-100">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Product Info */}
          <div className="md:w-1/2 p-8 flex flex-col justify-center">
            <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-medium w-fit mb-4">
              In Stock
            </span>
            <h1 className="text-3xl font-extrabold text-gray-800 mb-3">
              {product.name}
            </h1>
            <p className="text-gray-500 text-base leading-relaxed mb-6">
              {product.description}
            </p>
            <span className="text-3xl font-bold text-indigo-600 mb-8">
              ₦{(product.price / 100).toLocaleString()}
            </span>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3 px-6 rounded-full font-semibold transition-all duration-300 shadow-md
                  ${added
                    ? "bg-green-500 text-white scale-95"
                    : "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95"
                  }`}
              >
                {added ? "✓ Added to Cart!" : "Add to Cart"}
              </button>
              <button
                onClick={() => router.push("/cart")}
                className="flex-1 py-3 px-6 rounded-full font-semibold border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                View Cart
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">You may also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link key={p.id} href={`/products/${p.id}`} className="block">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="overflow-hidden h-44 bg-gray-100">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors duration-200">
                      {p.name}
                    </h3>
                    <p className="text-indigo-600 font-bold mt-1">
                      ₦{(p.price / 100).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}