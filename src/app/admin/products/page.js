"use client";

import { useState, useEffect, useRef } from "react";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    price: "",
    image: "",
    description: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditProduct(null);
    setForm({ name: "", price: "", image: "", description: "" });
    setImagePreview(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openEdit(product) {
    setEditProduct(product);
    setForm({
      name: product.name,
      price: (product.price / 100).toString(),
      image: product.image,
      description: product.description,
    });
    setImagePreview(product.image);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Upload image to Cloudinary
  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      return;
    }

    setUploading(true);

    try {
      // Show local preview immediately
      const localUrl = URL.createObjectURL(file);
      setImagePreview(localUrl);

      // Upload to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
      );
      formData.append("folder", "blaqo_products");

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (data.secure_url) {
        setForm((prev) => ({ ...prev, image: data.secure_url }));
        setImagePreview(data.secure_url);
        console.log("✅ Image uploaded:", data.secure_url);
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      alert("Image upload failed. Please try again.");
      setImagePreview(null);
    } finally {
      setUploading(false);
    }
  }

  function removeImage() {
    setForm((prev) => ({ ...prev, image: "" }));
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.image) {
      alert("Please upload a product image.");
      return;
    }

    setSaving(true);

    const productData = {
      name: form.name,
      price: Math.round(parseFloat(form.price) * 100),
      image: form.image,
      description: form.description,
    };

    try {
      if (editProduct) {
        await fetch(`/api/products/${editProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        });
      } else {
        await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        });
      }

      await fetchProducts();
      setShowForm(false);
      setEditProduct(null);
      setImagePreview(null);
      setForm({ name: "", price: "", image: "", description: "" });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save product:", error);
      alert("Failed to save product. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeleting(true);
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      await fetchProducts();
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete product:", error);
    } finally {
      setDeleting(false);
    }
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 w-32 bg-gray-200 rounded-full animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded-full animate-pulse mt-2" />
          </div>
          <div className="h-10 w-32 bg-gray-200 rounded-full animate-pulse" />
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-6 py-4 border-b border-gray-50"
            >
              <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-4 bg-gray-200 rounded-full w-1/3 animate-pulse" />
                <div className="h-3 bg-gray-100 rounded-full w-2/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">

      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Products</h1>
          <p className="text-gray-400 mt-1">
            {products.length} product{products.length !== 1 ? "s" : ""} in store
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-md text-sm flex items-center gap-2"
        >
          ➕ Add New Product
        </button>
      </div>

      {/* ===== SUCCESS MESSAGE ===== */}
      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl text-center font-medium">
          ✅ Product saved successfully!
        </div>
      )}

      {/* ===== ADD / EDIT FORM ===== */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Form Header */}
          <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              {editProduct ? "✏️ Edit Product" : "➕ Add New Product"}
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                setImagePreview(null);
              }}
              className="text-white/70 hover:text-white text-xl"
            >
              ✕
            </button>
          </div>

          <div className="p-6">
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5"
            >
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Product Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Wireless Mouse"
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              {/* Price */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Price in ₦ <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                    ₦
                  </span>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="e.g. 15000"
                    required
                    min="1"
                    className="border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 w-full"
                  />
                </div>
                {form.price && (
                  <p className="text-xs text-indigo-500 font-medium">
                    = ₦{parseFloat(form.price || 0).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Image Upload */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Product Image <span className="text-red-400">*</span>
                </label>

                {/* Upload Area */}
                <div
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200
                    ${uploading
                      ? "border-indigo-300 bg-indigo-50 cursor-wait"
                      : imagePreview
                      ? "border-green-300 bg-green-50"
                      : "border-gray-200 hover:border-indigo-400 hover:bg-indigo-50"
                    }`}
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      <p className="text-indigo-600 font-medium text-sm">
                        Uploading image...
                      </p>
                    </div>
                  ) : imagePreview ? (
                    <div className="flex flex-col items-center gap-3">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-32 h-32 rounded-xl object-cover border border-gray-200 shadow-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
                        >
                          Change Photo
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage();
                          }}
                          className="text-xs bg-red-50 text-red-400 px-3 py-1.5 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all duration-200"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="text-green-600 text-xs font-medium">
                        ✅ Image uploaded successfully
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl">
                        📷
                      </div>
                      <div>
                        <p className="font-semibold text-gray-700 text-sm">
                          Click to upload product photo
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          JPG, PNG, WEBP · Max 5MB
                        </p>
                      </div>
                      <div className="bg-indigo-600 text-white text-xs px-4 py-2 rounded-full font-semibold hover:bg-indigo-700 transition-colors duration-200">
                        Browse Gallery 📁
                      </div>
                    </div>
                  )}
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {/* Also allow URL as fallback */}
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-gray-400 text-xs">or paste URL</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, image: e.target.value }));
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Description <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the product features, specs and benefits..."
                  rows={3}
                  required
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 hover:border-indigo-300 resize-none"
                />
                <p className="text-xs text-gray-400">
                  {form.description.length} characters
                </p>
              </div>

              {/* Buttons */}
              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className={`flex-1 py-3 rounded-full font-semibold text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2
                    ${saving || uploading
                      ? "bg-indigo-300 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95"
                    }`}
                >
                  {saving ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editProduct ? "💾 Save Changes" : "➕ Add Product"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditProduct(null);
                    setImagePreview(null);
                  }}
                  className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== SEARCH ===== */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          🔍
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-indigo-300 transition-all duration-200 shadow-sm"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* ===== STATS ROW ===== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            icon: "📦",
            label: "Total Products",
            value: products.length,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
          },
          {
            icon: "💰",
            label: "Avg Price",
            value: products.length > 0
              ? `₦${Math.round(
                  products.reduce((s, p) => s + p.price, 0) /
                    products.length /
                    100
                ).toLocaleString()}`
              : "₦0",
            color: "text-green-600",
            bg: "bg-green-50",
          },
          {
            icon: "📈",
            label: "Most Expensive",
            value: products.length > 0
              ? `₦${Math.max(...products.map((p) => p.price / 100)).toLocaleString()}`
              : "₦0",
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
          {
            icon: "📉",
            label: "Cheapest",
            value: products.length > 0
              ? `₦${Math.min(...products.map((p) => p.price / 100)).toLocaleString()}`
              : "₦0",
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div
              className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center text-xl mb-3`}
            >
              {stat.icon}
            </div>
            <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
            <p className={`text-lg font-extrabold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* ===== PRODUCTS TABLE ===== */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800">
            {search
              ? `${filteredProducts.length} result${filteredProducts.length !== 1 ? "s" : ""} for "${search}"`
              : "All Products"}
          </h2>
          <button
            onClick={fetchProducts}
            className="text-xs text-gray-400 hover:text-indigo-600 flex items-center gap-1 transition-colors duration-200"
          >
            🔄 Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Product
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide hidden md:table-cell">
                  Description
                </th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-16">
                    <div className="text-5xl mb-4">
                      {search ? "🔍" : "📦"}
                    </div>
                    <p className="text-gray-500 font-medium">
                      {search
                        ? `No products match "${search}"`
                        : "No products yet"}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {search
                        ? "Try a different search term"
                        : "Click Add New Product to get started"}
                    </p>
                    {!search && (
                      <button
                        onClick={openAdd}
                        className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all duration-200"
                      >
                        ➕ Add First Product
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-gray-50 hover:bg-indigo-50/30 transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-14 h-14 rounded-xl object-cover border border-gray-100"
                        />
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">
                            {product.name}
                          </p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            ID: {String(product.id).slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-indigo-600">
                        ₦{(product.price / 100).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <p className="text-gray-400 text-sm line-clamp-2 max-w-xs">
                        {product.description}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-200"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="text-xs bg-red-50 text-red-400 px-3 py-1.5 rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all duration-200"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredProducts.length > 0 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 flex items-center justify-between">
            <span>
              Showing {filteredProducts.length} of {products.length} products
            </span>
            <span>Saved to MongoDB Atlas ✅</span>
          </div>
        )}
      </div>

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl">
            {(() => {
              const product = products.find((p) => p.id === deleteConfirm);
              return product ? (
                <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 mb-6">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">
                      {product.name}
                    </p>
                    <p className="text-indigo-600 font-bold text-xs">
                      ₦{(product.price / 100).toLocaleString()}
                    </p>
                  </div>
                </div>
              ) : null;
            })()}

            <div className="text-5xl text-center mb-4">🗑️</div>
            <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
              Delete Product?
            </h3>
            <p className="text-gray-400 text-sm text-center mb-6">
              This will permanently remove the product from your store.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
                className={`flex-1 py-3 rounded-full font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2
                  ${deleting
                    ? "bg-red-300 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600 hover:scale-105 active:scale-95"
                  }`}
              >
                {deleting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 rounded-full font-semibold border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}