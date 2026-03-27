"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";

const categories = ["All", "Audio", "Keyboards", "Accessories", "Cameras"];

const priceRanges = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ₦10,000", min: 0, max: 1000000 },
  { label: "₦10,000 - ₦25,000", min: 1000000, max: 2500000 },
  { label: "₦25,000 - ₦40,000", min: 2500000, max: 4000000 },
  { label: "Above ₦40,000", min: 4000000, max: Infinity },
];

const sortOptions = [
  { label: "Default", value: "default" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Name: A - Z", value: "name_asc" },
  { label: "Name: Z - A", value: "name_desc" },
];

export default function ProductsPage() {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [selectedSort, setSelectedSort] = useState("default");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setAllProducts(data.products || []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    let result = [...allProducts];

    if (search.trim()) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    const range = priceRanges[selectedPrice];
    result = result.filter(
      (p) => p.price >= range.min && p.price <= range.max
    );

    switch (selectedSort) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name_asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }

    return result;
  }, [allProducts, search, selectedCategory, selectedPrice, selectedSort]);

  function clearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setSelectedPrice(0);
    setSelectedSort("default");
  }

  const hasActiveFilters =
    search.trim() ||
    selectedCategory !== "All" ||
    selectedPrice !== 0 ||
    selectedSort !== "default";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">

      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Our Products</h1>
          <p className="text-gray-400 mt-1">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="sm:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-full text-sm font-medium hover:border-indigo-400 hover:text-indigo-600 transition-all duration-200"
        >
          <span>🔧</span>
          {filtersOpen ? "Hide Filters" : "Show Filters"}
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-indigo-600" />
          )}
        </button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
          🔍
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or description..."
          className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-12 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-indigo-300 transition-all duration-200 shadow-sm"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 text-lg"
          >
            ✕
          </button>
        )}
      </div>

      {/* ===== FILTERS ROW ===== */}
      <div className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:flex-wrap ${filtersOpen || "hidden sm:flex"}`}>
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95
                ${selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-400 hover:text-indigo-600"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="hidden sm:block w-px h-6 bg-gray-200" />

        <select
          value={selectedPrice}
          onChange={(e) => setSelectedPrice(Number(e.target.value))}
          className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-indigo-300 transition-all duration-200 cursor-pointer"
        >
          {priceRanges.map((range, index) => (
            <option key={range.label} value={index}>
              {range.label}
            </option>
          ))}
        </select>

        <select
          value={selectedSort}
          onChange={(e) => setSelectedSort(e.target.value)}
          className="bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-indigo-300 transition-all duration-200 cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-600 hover:bg-red-50 px-4 py-2 rounded-full transition-all duration-200 font-medium"
          >
            ✕ Clear Filters
          </button>
        )}
      </div>

      {/* ===== ACTIVE FILTER TAGS ===== */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-400 font-medium">Active:</span>
          {search && (
            <span className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs px-3 py-1.5 rounded-full font-medium">
              🔍 "{search}"
              <button onClick={() => setSearch("")} className="hover:text-indigo-800">✕</button>
            </span>
          )}
          {selectedCategory !== "All" && (
            <span className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs px-3 py-1.5 rounded-full font-medium">
              📂 {selectedCategory}
              <button onClick={() => setSelectedCategory("All")} className="hover:text-indigo-800">✕</button>
            </span>
          )}
          {selectedPrice !== 0 && (
            <span className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs px-3 py-1.5 rounded-full font-medium">
              💰 {priceRanges[selectedPrice].label}
              <button onClick={() => setSelectedPrice(0)} className="hover:text-indigo-800">✕</button>
            </span>
          )}
          {selectedSort !== "default" && (
            <span className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 text-xs px-3 py-1.5 rounded-full font-medium">
              ↕️ {sortOptions.find((o) => o.value === selectedSort)?.label}
              <button onClick={() => setSelectedSort("default")} className="hover:text-indigo-800">✕</button>
            </span>
          )}
        </div>
      )}

      {/* ===== PRODUCT GRID ===== */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-7xl mb-6">🔍</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-3">No Products Found</h2>
          <p className="text-gray-400 mb-8">
            Try adjusting your search or filters.
          </p>
          <button
            onClick={clearFilters}
            className="bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <Link key={product.id} href={`/products/${product.id}`} className="block">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
                <div className="overflow-hidden h-52 bg-gray-100 relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {search && product.name.toLowerCase().includes(search.toLowerCase()) && (
                    <span className="absolute top-3 left-3 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      Match
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="text-lg font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors duration-200">
                    {product.name}
                  </h2>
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

    </div>
  );
}