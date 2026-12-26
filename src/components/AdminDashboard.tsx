"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Category, Inquiry, InquiryStatus, Product } from "@/lib/types";
import { formatINR, formatShortDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

interface AdminAuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userId: string | null;
  userEmail: string | null;
}

interface AdminDashboardProps {
  initialProducts: Product[];
  categories: Array<Category & { count: number }>;
  initialInquiries: Inquiry[];
  authState: AdminAuthState;
}

const IMAGE_PRESETS = [
  { label: "iPhone 17 Pro", value: "/images/ref/prod-iphone-17-pro.webp" },
  { label: "Galaxy S26 Ultra", value: "/images/ref/prod-galaxy-s26-ultra.webp" },
  { label: "iPhone 16", value: "/images/ref/prod-iphone-16.webp" },
  { label: "iPhone 15", value: "/images/ref/prod-iphone-15.webp" },
  { label: "OnePlus 15", value: "/images/ref/prod-oneplus-15.webp" },
  { label: "Galaxy A54 5G", value: "/images/ref/prod-galaxy-a54.webp" },
  { label: "Apple Watch SE 3", value: "/images/ref/prod-watch-se3.webp" },
  { label: "Titanium Phone", value: "/images/phone-titanium.jpg" },
  { label: "Obsidian Black Phone", value: "/images/phone-obsidian.jpg" },
  { label: "Emerald Sage Phone", value: "/images/phone-emerald.jpg" },
  { label: "Deep Burgundy Phone", value: "/images/phone-burgundy.jpg" },
  { label: "ANC Earbuds (SVG)", value: "/images/audio-earbuds.svg" },
  { label: "Tablet Pro (SVG)", value: "/images/tablet-pro.svg" },
  { label: "65W GaN Charger (SVG)", value: "/images/fast-charger.svg" },
];

interface ProductFormState {
  name: string;
  brand: string;
  categoryId: string;
  price: string;
  mrp: string;
  stock: string;
  badge: string;
  image: string;
  featured: boolean;
  shortDescription: string;
  description: string;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  brand: "",
  categoryId: "cat-smartphones",
  price: "",
  mrp: "",
  stock: "5",
  badge: "",
  image: "/images/phone-titanium.jpg",
  featured: false,
  shortDescription: "",
  description: "",
};

function AdminLoginCard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-wrap">
      <div
        className="kpi-card"
        style={{ maxWidth: 460, margin: "24px auto", padding: 32 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 8,
          }}
        >
          <ShieldCheck size={22} aria-hidden="true" />
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700, margin: 0 }}>
            Admin Sign In
          </h2>
        </div>
        <p style={{ color: "var(--zinc-500)", fontSize: "0.9rem", marginBottom: 22 }}>
          Sign in with your Supabase Auth admin account to manage inventory,
          upload product photos, and view customer inquiries.
        </p>

        <form className="form-grid" onSubmit={handleLogin}>
          {error ? (
            <div className="alert-banner alert-danger" role="alert">
              {error}
            </div>
          ) : null}

          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mobilelegendsbijni.in"
            />
          </div>

          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", justifyContent: "center" }}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboard(props: AdminDashboardProps) {
  const { authState } = props;
  if (!authState.isAuthenticated) {
    return <AdminLoginCard />;
  }
  if (!authState.isAdmin) {
    return <AdminUnauthorizedCard authState={authState} />;
  }
  return <AdminDashboardWorkspace {...props} />;
}

function AdminUnauthorizedCard({ authState }: { authState: AdminAuthState }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="admin-wrap">
      <div
        className="kpi-card"
        style={{ maxWidth: 560, margin: "24px auto", padding: 32 }}
      >
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 8 }}>
          Admin Access Required
        </h2>
        <p style={{ color: "var(--zinc-500)", fontSize: "0.92rem", marginBottom: 16 }}>
          Signed in as <strong>{authState.userEmail ?? "Unknown user"}</strong>,
          but this account is not listed in <code>public.admin_users</code>.
        </p>
        {authState.userId ? (
          <div
            className="alert-banner alert-warning"
            style={{ marginBottom: 20, flexDirection: "column", gap: 8 }}
          >
            <span style={{ fontSize: "0.85rem" }}>
              Run this SQL in Supabase SQL Editor to grant admin access:
            </span>
            <code
              style={{
                fontSize: "0.78rem",
                wordBreak: "break-all",
                display: "block",
              }}
            >
              {`insert into public.admin_users (user_id, email) values ('${authState.userId}', '${authState.userEmail ?? ""}');`}
            </code>
          </div>
        ) : null}
        <button
          type="button"
          className="btn btn-outline"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut size={16} /> {signingOut ? "Signing out…" : "Sign Out"}
        </button>
      </div>
    </div>
  );
}

function AdminDashboardWorkspace({
  initialProducts,
  categories,
  initialInquiries,
  authState,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"products" | "inquiries">("products");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");

  const productModalRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to upload image.");
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url }));
      setFeedback("Image uploaded to Supabase Storage (mobiles).");
    } catch {
      setFormError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term)
    );
  }, [products, search]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 3).length,
    [products]
  );
  const openInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === "new").length,
    [inquiries]
  );

  const categoryMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, c.name);
    return m;
  }, [categories]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ?? "cat-smartphones",
    });
    setFormError("");
    productModalRef.current?.showModal();
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: p.brand,
      categoryId: p.categoryId,
      price: String(p.price),
      mrp: String(p.mrp),
      stock: String(p.stock),
      badge: p.badge ?? "",
      image: p.image,
      featured: p.featured,
      shortDescription: p.shortDescription,
      description: p.description,
    });
    setFormError("");
    productModalRef.current?.showModal();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      categoryId: form.categoryId,
      price: Number(form.price),
      mrp: Number(form.mrp || form.price),
      stock: Number(form.stock),
      badge: form.badge.trim() || undefined,
      image: form.image.trim(),
      featured: form.featured,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
    };

    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Please check all fields and try again.");
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product : p))
        );
        setFeedback(`Updated "${data.product.name}".`);
      } else {
        setProducts((prev) => [data.product, ...prev]);
        setFeedback(`Added "${data.product.name}" to catalog.`);
      }
      productModalRef.current?.close();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setFeedback(`Deleted "${product.name}".`);
    } catch {
      setFeedback("Unable to delete product right now.");
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? data.inquiry : i))
      );
      setFeedback("Inquiry status updated.");
    } catch {
      setFeedback("Could not update inquiry status.");
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm("Remove this inquiry record?")) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      setFeedback("Inquiry deleted.");
    } catch {
      setFeedback("Could not delete inquiry.");
    }
  };

  return (
    <div className="admin-wrap">
      <div
        className="alert-banner alert-success"
        style={{
          marginBottom: 22,
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>
            <strong>Supabase Connected:</strong> Signed in as{" "}
            <strong>{authState.userEmail}</strong> (Postgres + Storage{" "}
            <code>mobiles</code>).
          </span>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleSignOut}
          disabled={signingOut}
          style={{ background: "#ffffff" }}
        >
          <LogOut size={15} /> {signingOut ? "Signing out…" : "Sign Out"}
        </button>
      </div>

      {feedback ? (
        <div
          className="alert-banner alert-success"
          role="status"
          style={{ marginBottom: 20, justifyContent: "space-between", alignItems: "center" }}
        >
          <span>{feedback}</span>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setFeedback("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      <div className="kpi-grid">
        <div className="kpi-card">
          <p className="kpi-label">Total Products</p>
          <p className="kpi-value">{products.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Low / Out Stock</p>
          <p className="kpi-value">{lowStockCount}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Categories</p>
          <p className="kpi-value">{categories.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">New Inquiries</p>
          <p className="kpi-value">{openInquiriesCount}</p>
        </div>
      </div>

      <div className="tab-bar">
        <div className="tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "products"}
            className={`tab-btn ${tab === "products" ? "is-active" : ""}`}
            onClick={() => setTab("products")}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "inquiries"}
            className={`tab-btn ${tab === "inquiries" ? "is-active" : ""}`}
            onClick={() => setTab("inquiries")}
          >
            Inquiries ({inquiries.length})
          </button>
        </div>

        {tab === "products" ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", width: "100%", maxWidth: 400 }}>
            <div className="search-box" style={{ flex: "1 1 180px", minWidth: 0 }}>
              <Search size={16} aria-hidden="true" />
              <label htmlFor="admin-search" className="sr-only">
                Search inventory
              </label>
              <input
                id="admin-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter inventory…"
              />
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
              <Plus size={16} /> Add Product
            </button>
          </div>
        ) : null}
      </div>

      {tab === "products" ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-product">
                      <img src={p.image} alt="" width={46} height={46} />
                      <div>
                        <strong style={{ display: "block" }}>{p.name}</strong>
                        <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                          {p.brand}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>{categoryMap.get(p.categoryId) ?? p.categoryId}</td>
                  <td>
                    <strong>{formatINR(p.price)}</strong>
                    {p.mrp > p.price ? (
                      <span
                        className="price-mrp"
                        style={{ display: "block", fontSize: "0.78rem" }}
                      >
                        {formatINR(p.mrp)}
                      </span>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className={`stock-chip ${
                        p.stock === 0
                          ? "stock-out"
                          : p.stock <= 3
                            ? "stock-low"
                            : "stock-in"
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td>{p.featured ? "Yes" : "No"}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => openEditModal(p)}
                        aria-label={`Edit ${p.name}`}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleDeleteProduct(p)}
                        aria-label={`Delete ${p.name}`}
                        title="Delete"
                        style={{ color: "var(--danger)" }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product / Topic</th>
                <th>Message</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 36, color: "var(--zinc-500)" }}>
                    No customer inquiries yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <strong style={{ display: "block" }}>{inq.name}</strong>
                      <span style={{ fontSize: "0.82rem", color: "var(--zinc-500)" }}>
                        {inq.phone}
                      </span>
                    </td>
                    <td>
                      {inq.productName ? (
                        <>
                          <strong style={{ display: "block" }}>{inq.productName}</strong>
                          {inq.variantLabel ? (
                            <span style={{ fontSize: "0.8rem", color: "var(--zinc-500)" }}>
                              {inq.variantLabel}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <span style={{ color: "var(--zinc-500)" }}>General Store Inquiry</span>
                      )}
                    </td>
                    <td style={{ maxWidth: 280 }}>{inq.message}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{formatShortDate(inq.createdAt)}</td>
                    <td>
                      <select
                        id={`status-${inq.id}`}
                        aria-label={`Inquiry status for ${inq.name}`}
                        className="select-input"
                        value={inq.status}
                        onChange={(e) =>
                          handleStatusChange(inq.id, e.target.value as InquiryStatus)
                        }
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                        style={{ color: "var(--danger)" }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <dialog
        ref={productModalRef}
        className="app-modal is-wide"
        aria-labelledby="product-modal-title"
        onClick={(e) => {
          if (e.target === productModalRef.current) {
            productModalRef.current?.close();
          }
        }}
      >
        <div className="modal-header">
          <h2 id="product-modal-title">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={() => productModalRef.current?.close()}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <form id="product-editor-form" className="form-grid" onSubmit={handleSaveProduct}>
            {formError ? (
              <div className="alert-banner alert-danger" role="alert">
                {formError}
              </div>
            ) : null}

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="prod-name">Product Name</label>
                <input
                  id="prod-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Samsung Galaxy A56 5G"
                />
              </div>
              <div className="field">
                <label htmlFor="prod-brand">Brand</label>
                <input
                  id="prod-brand"
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Samsung"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="prod-category">Category</label>
                <select
                  id="prod-category"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="prod-image-preset">Product Image Preset</label>
                <select
                  id="prod-image-preset"
                  value={
                    IMAGE_PRESETS.some((p) => p.value === form.image)
                      ? form.image
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setForm({ ...form, image: e.target.value });
                    }
                  }}
                >
                  <option value="">Custom / Uploaded URL</option>
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="prod-image-url">
                Image URL or Upload to Storage (<code>mobiles</code> bucket)
              </label>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                {form.image ? (
                  <img
                    src={form.image}
                    alt="Product preview"
                    width={48}
                    height={48}
                    style={{
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid var(--zinc-200)",
                      flexShrink: 0,
                    }}
                  />
                ) : null}
                <input
                  id="prod-image-url"
                  required
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://... or /images/..."
                  style={{ flex: "1 1 200px", minWidth: 0 }}
                />
                <input
                  ref={fileInputRef}
                  id="prod-image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleImageUpload}
                  hidden
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />{" "}
                  {uploadingImage ? "Uploading…" : "Upload Photo"}
                </button>
              </div>
              <span style={{ fontSize: "0.78rem", color: "var(--zinc-500)" }}>
                Accepts JPEG, PNG, WebP, GIF, or AVIF up to 5 MB.
              </span>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="prod-price">Selling Price (₹)</label>
                <input
                  id="prod-price"
                  type="number"
                  min={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="prod-mrp">MRP (₹)</label>
                <input
                  id="prod-mrp"
                  type="number"
                  min={1}
                  required
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="prod-stock">Stock Count</label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="prod-badge">Highlight Badge (optional)</label>
                <input
                  id="prod-badge"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g. New Arrival"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="prod-short">Short Summary</label>
              <input
                id="prod-short"
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm({ ...form, shortDescription: e.target.value })
                }
                placeholder="One-line highlight shown on product cards"
              />
            </div>

            <div className="field">
              <label htmlFor="prod-desc">Full Description</label>
              <textarea
                id="prod-desc"
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Detailed warranty, offer, and product notes"
              />
            </div>

            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                Feature this product on the homepage
              </span>
            </label>
          </form>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => productModalRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-editor-form"
            className="btn btn-primary"
            disabled={saving || uploadingImage}
          >
            {saving ? "Saving…" : editingId ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
