"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  MessageCircle,
  Minus,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Category,
  Inquiry,
  InquiryStatus,
  NewsletterSubscriber,
  Product,
  ProductSpec,
  ProductVariant,
  Review,
  SpotlightSlide,
  StoreInfo,
} from "@/lib/types";
import { formatINR, formatShortDate } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";
import { createClient } from "@/lib/supabase/client";
import { getStorageAssetUrl } from "@/lib/supabase/env";
import { AdminCategoriesBrandsTab } from "./admin/AdminCategoriesBrandsTab";
import { AdminContentTab } from "./admin/AdminContentTab";
import { AdminStoreSettingsTab } from "./admin/AdminStoreSettingsTab";
import { AdminNewsletterTab } from "./admin/AdminNewsletterTab";

interface AdminAuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userId: string | null;
  userEmail: string | null;
}

interface AdminDashboardProps {
  initialProducts: Product[];
  initialCategories: Array<Category & { count: number }>;
  initialBrands: string[];
  initialInquiries: Inquiry[];
  initialSubscribers: NewsletterSubscriber[];
  initialReviews: Review[];
  initialSlides: SpotlightSlide[];
  initialStoreInfo: StoreInfo;
  authState: AdminAuthState;
}

type AdminTab =
  | "products"
  | "inquiries"
  | "categories"
  | "content"
  | "newsletter"
  | "settings";

const IMAGE_PRESETS = [
  { label: "iPhone 17 Pro", value: getStorageAssetUrl("ref/prod-iphone-17-pro.webp") },
  { label: "Galaxy S26 Ultra", value: getStorageAssetUrl("ref/prod-galaxy-s26-ultra.webp") },
  { label: "iPhone 16", value: getStorageAssetUrl("ref/prod-iphone-16.webp") },
  { label: "iPhone 15", value: getStorageAssetUrl("ref/prod-iphone-15.webp") },
  { label: "OnePlus 15", value: getStorageAssetUrl("ref/prod-oneplus-15.webp") },
  { label: "Galaxy A54 5G", value: getStorageAssetUrl("ref/prod-galaxy-a54.webp") },
  { label: "Apple Watch SE 3", value: getStorageAssetUrl("ref/prod-watch-se3.webp") },
  { label: "Titanium Phone", value: getStorageAssetUrl("phone-titanium.jpg") },
  { label: "Obsidian Black Phone", value: getStorageAssetUrl("phone-obsidian.jpg") },
  { label: "Emerald Sage Phone", value: getStorageAssetUrl("phone-emerald.jpg") },
  { label: "Deep Burgundy Phone", value: getStorageAssetUrl("phone-burgundy.jpg") },
  { label: "ANC Earbuds (WebP)", value: getStorageAssetUrl("audio-earbuds.webp") },
  { label: "Tablet Pro (WebP)", value: getStorageAssetUrl("tablet-pro.webp") },
  { label: "65W GaN Charger (WebP)", value: getStorageAssetUrl("fast-charger.webp") },
  { label: "Smartwatch (WebP)", value: getStorageAssetUrl("smartwatch.webp") },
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
  gallery: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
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
  image: getStorageAssetUrl("phone-titanium.jpg"),
  gallery: [],
  variants: [],
  specs: [],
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
          Sign in with your Supabase Auth admin account to manage the store.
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

function AdminDashboardWorkspace({
  initialProducts,
  initialCategories,
  initialBrands,
  initialInquiries,
  initialSubscribers,
  initialReviews,
  initialSlides,
  initialStoreInfo,
  authState,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("products");

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [brands, setBrands] = useState<string[]>(initialBrands);
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [subscribers, setSubscribers] =
    useState<NewsletterSubscriber[]>(initialSubscribers);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [slides, setSlides] = useState<SpotlightSlide[]>(initialSlides);
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(initialStoreInfo);

  // Product filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">("all");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "stock-asc">("newest");

  // Inquiry filters
  const [inqSearch, setInqSearch] = useState("");
  const [inqStatusFilter, setInqStatusFilter] = useState<"all" | InquiryStatus>("all");

  // Product editor modal state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");

  const productModalRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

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

  const uploadToMobilesBucket = async (file: File): Promise<string | null> => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || "Failed to upload image.");
      return null;
    }
    return data.url as string;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError("");
    try {
      const url = await uploadToMobilesBucket(file);
      if (url) {
        setForm((prev) => ({ ...prev, image: url }));
        setFeedback("Primary image uploaded to mobiles bucket.");
      }
    } catch {
      setFormError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    setFormError("");
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, 6)) {
        const url = await uploadToMobilesBucket(file);
        if (url) uploaded.push(url);
      }
      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          gallery: [...prev.gallery, ...uploaded].slice(0, 12),
        }));
        setFeedback(`Uploaded ${uploaded.length} gallery image(s).`);
      }
    } catch {
      setFormError("Network error while uploading gallery images.");
    } finally {
      setUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = "";
    }
  };

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) {
        return false;
      }
      if (stockFilter === "out" && p.stock !== 0) return false;
      if (stockFilter === "low" && (p.stock === 0 || p.stock > 3)) return false;
      if (stockFilter === "in" && p.stock <= 3) return false;
      if (
        term &&
        !p.name.toLowerCase().includes(term) &&
        !p.brand.toLowerCase().includes(term) &&
        !p.shortDescription.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "stock-asc":
        sorted.sort((a, b) => a.stock - b.stock);
        break;
      default:
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }
    return sorted;
  }, [products, search, categoryFilter, stockFilter, sortBy]);

  const filteredInquiries = useMemo(() => {
    const term = inqSearch.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (inqStatusFilter !== "all" && i.status !== inqStatusFilter) return false;
      if (
        term &&
        !i.name.toLowerCase().includes(term) &&
        !i.phone.toLowerCase().includes(term) &&
        !(i.productName ?? "").toLowerCase().includes(term) &&
        !i.message.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [inquiries, inqSearch, inqStatusFilter]);

  const categoriesWithLiveCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    }
    return categories.map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }));
  }, [categories, products]);

  const brandCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const k = p.brand.toLowerCase();
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const categoryMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, c.name);
    return m;
  }, [categories]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 3).length,
    [products]
  );
  const inventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.price * p.stock, 0),
    [products]
  );
  const openInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === "new").length,
    [inquiries]
  );
  const publishedReviewsCount = useMemo(
    () => reviews.filter((r) => r.published).length,
    [reviews]
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ?? "cat-smartphones",
    });
    setNewGalleryUrl("");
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
      gallery: p.gallery ? [...p.gallery] : [],
      variants: p.variants ? p.variants.map((v) => ({ ...v })) : [],
      specs: p.specs ? p.specs.map((s) => ({ ...s })) : [],
      featured: p.featured,
      shortDescription: p.shortDescription,
      description: p.description,
    });
    setNewGalleryUrl("");
    setFormError("");
    productModalRef.current?.showModal();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    const cleanVariants = form.variants
      .filter((v) => v.label.trim() && v.color.trim())
      .map((v) => ({
        ...v,
        label: v.label.trim(),
        color: v.color.trim(),
        storage: v.storage?.trim() || undefined,
        colorHex: /^#[0-9a-fA-F]{6}$/.test(v.colorHex) ? v.colorHex : "#26282C",
        price: Number(v.price) || Number(form.price),
        mrp: Number(v.mrp) || Number(form.mrp || form.price),
        stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
        image: v.image?.trim() || undefined,
      }));

    const cleanSpecs = form.specs
      .filter((s) => s.label.trim() && s.value.trim())
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      categoryId: form.categoryId,
      price: Number(form.price),
      mrp: Number(form.mrp || form.price),
      stock: Number(form.stock),
      badge: form.badge.trim() || undefined,
      image: form.image.trim(),
      gallery: form.gallery.filter((g) => g.trim().length > 0),
      variants: cleanVariants,
      specs: cleanSpecs,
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
      if (!brands.some((b) => b.toLowerCase() === payload.brand.toLowerCase())) {
        setBrands((prev) => [...prev, payload.brand].sort((a, b) => a.localeCompare(b)));
      }
      productModalRef.current?.close();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatchProduct = async (
    product: Product,
    patch: Partial<Pick<Product, "stock" | "featured">>,
    label: string
  ) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        setFeedback(`Could not update "${product.name}".`);
        return;
      }
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      setFeedback(label);
    } catch {
      setFeedback("Network error while updating product.");
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${product.name} (Copy)`,
          brand: product.brand,
          categoryId: product.categoryId,
          price: product.price,
          mrp: product.mrp,
          stock: product.stock,
          featured: false,
          badge: product.badge,
          shortDescription: product.shortDescription,
          description: product.description,
          image: product.image,
          gallery: product.gallery ?? [],
          variants: product.variants ?? [],
          specs: product.specs ?? [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not duplicate product.");
        return;
      }
      setProducts((prev) => [data.product, ...prev]);
      setFeedback(`Duplicated "${product.name}".`);
    } catch {
      setFeedback("Network error while duplicating product.");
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

  const exportProductsCsv = () => {
    downloadCsv(
      "products-catalog.csv",
      ["Name", "Brand", "Category", "Price (INR)", "MRP (INR)", "Stock", "Featured", "Slug"],
      filteredProducts.map((p) => [
        p.name,
        p.brand,
        categoryMap.get(p.categoryId) ?? p.categoryId,
        p.price,
        p.mrp,
        p.stock,
        p.featured ? "Yes" : "No",
        p.slug,
      ])
    );
  };

  const exportInquiriesCsv = () => {
    downloadCsv(
      "customer-inquiries.csv",
      ["Customer", "Phone", "Email", "Product", "Variant", "Message", "Status", "Created At"],
      filteredInquiries.map((i) => [
        i.name,
        i.phone,
        i.email ?? "",
        i.productName ?? "",
        i.variantLabel ?? "",
        i.message,
        i.status,
        i.createdAt,
      ])
    );
  };

  const addGalleryUrl = () => {
    const clean = newGalleryUrl.trim();
    if (!clean) return;
    if (form.gallery.length >= 12) return;
    setForm((prev) => ({ ...prev, gallery: [...prev.gallery, clean] }));
    setNewGalleryUrl("");
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          label: "",
          storage: "",
          color: "Black",
          colorHex: "#202226",
          price: Number(prev.price) || 0,
          mrp: Number(prev.mrp || prev.price) || 0,
          stock: Number(prev.stock) || 0,
          image: prev.image,
        },
      ],
    }));
  };

  const updateVariantRow = (idx: number, patch: Partial<ProductVariant>) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    }));
  };

  const removeVariantRow = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const addSpecRow = () => {
    setForm((prev) => ({
      ...prev,
      specs: [...prev.specs, { label: "", value: "" }],
    }));
  };

  const updateSpecRow = (idx: number, patch: Partial<ProductSpec>) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const removeSpecRow = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== idx),
    }));
  };

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: "products", label: `Products (${products.length})` },
    { id: "inquiries", label: `Inquiries (${inquiries.length})` },
    { id: "categories", label: `Categories & Brands` },
    { id: "content", label: `Spotlight & Reviews` },
    { id: "newsletter", label: `Newsletter (${subscribers.length})` },
    { id: "settings", label: `Store Settings` },
  ];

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

      <div
        className="kpi-grid"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}
      >
        <div className="kpi-card">
          <p className="kpi-label">Total Products</p>
          <p className="kpi-value">{products.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Inventory Value</p>
          <p className="kpi-value" style={{ fontSize: "1.35rem" }}>
            {formatINR(inventoryValue)}
          </p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Low / Out Stock</p>
          <p className="kpi-value">{lowStockCount}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">New Inquiries</p>
          <p className="kpi-value">{openInquiriesCount}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Subscribers</p>
          <p className="kpi-value">{subscribers.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Live Reviews</p>
          <p className="kpi-value">{publishedReviewsCount}</p>
        </div>
      </div>

      <div className="tab-bar" style={{ flexWrap: "wrap", gap: 12 }}>
        <div
          className="tabs no-scrollbar"
          role="tablist"
          aria-label="Admin sections"
          style={{ overflowX: "auto", maxWidth: "100%" }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`tab-btn ${tab === t.id ? "is-active" : ""}`}
              style={{ whiteSpace: "nowrap" }}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "products" ? (
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: "1 1 320px" }}>
              <div className="search-box" style={{ flex: "1 1 190px", maxWidth: 260 }}>
                <Search size={16} aria-hidden="true" />
                <label htmlFor="admin-search" className="sr-only">
                  Search inventory
                </label>
                <input
                  id="admin-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter name or brand…"
                />
              </div>

              <select
                aria-label="Filter by category"
                className="select-input"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by stock status"
                className="select-input"
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value as "all" | "in" | "low" | "out")
                }
              >
                <option value="all">All Stock</option>
                <option value="in">In Stock (&gt;3)</option>
                <option value="low">Low Stock (1–3)</option>
                <option value="out">Out of Stock (0)</option>
              </select>

              <select
                aria-label="Sort products"
                className="select-input"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "newest"
                      | "price-asc"
                      | "price-desc"
                      | "stock-asc"
                  )
                }
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
                <option value="stock-asc">Stock: Low–High</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={exportProductsCsv}
                disabled={filteredProducts.length === 0}
              >
                <Download size={15} /> CSV
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openAddModal}
              >
                <Plus size={16} /> Add Product
              </button>
            </div>
          </div>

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
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", padding: 36, color: "var(--zinc-500)" }}
                    >
                      No products match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="table-product">
                          <img src={p.image} alt="" width={46} height={46} />
                          <div>
                            <strong style={{ display: "block" }}>{p.name}</strong>
                            <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                              {p.brand}
                              {p.variants.length > 0 ? ` · ${p.variants.length} var` : ""}
                              {p.specs.length > 0 ? ` · ${p.specs.length} specs` : ""}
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
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <button
                            type="button"
                            className="btn-icon"
                            aria-label={`Decrease stock for ${p.name}`}
                            disabled={p.stock <= 0}
                            onClick={() =>
                              handleQuickPatchProduct(
                                p,
                                { stock: Math.max(0, p.stock - 1) },
                                `Stock updated for "${p.name}".`
                              )
                            }
                          >
                            <Minus size={14} />
                          </button>
                          <span
                            className={`stock-chip ${
                              p.stock === 0
                                ? "stock-out"
                                : p.stock <= 3
                                  ? "stock-low"
                                  : "stock-in"
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            className="btn-icon"
                            aria-label={`Increase stock for ${p.name}`}
                            onClick={() =>
                              handleQuickPatchProduct(
                                p,
                                { stock: p.stock + 1 },
                                `Stock updated for "${p.name}".`
                              )
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={
                            p.featured
                              ? `Remove ${p.name} from featured`
                              : `Feature ${p.name}`
                          }
                          title={p.featured ? "Featured on homepage" : "Not featured"}
                          onClick={() =>
                            handleQuickPatchProduct(
                              p,
                              { featured: !p.featured },
                              p.featured
                                ? `Removed "${p.name}" from homepage featured.`
                                : `Featured "${p.name}" on homepage.`
                            )
                          }
                        >
                          <Star
                            size={17}
                            fill={p.featured ? "#f59e0b" : "none"}
                            color={p.featured ? "#f59e0b" : "var(--zinc-400)"}
                          />
                        </button>
                      </td>
                      <td>
                        <div className="table-actions">
                          <a
                            href={`/catalog/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-icon"
                            aria-label={`View ${p.name} live`}
                            title="View live page"
                          >
                            <ExternalLink size={15} />
                          </a>
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => handleDuplicateProduct(p)}
                            aria-label={`Duplicate ${p.name}`}
                            title="Duplicate"
                          >
                            <Copy size={15} />
                          </button>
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "inquiries" ? (
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <div className="search-box" style={{ width: 240 }}>
                <Search size={16} aria-hidden="true" />
                <label htmlFor="inq-search" className="sr-only">
                  Search inquiries
                </label>
                <input
                  id="inq-search"
                  type="search"
                  value={inqSearch}
                  onChange={(e) => setInqSearch(e.target.value)}
                  placeholder="Search customer or phone…"
                />
              </div>
              {(["all", "new", "contacted", "closed"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`cat-pill ${inqStatusFilter === st ? "is-active" : ""}`}
                  style={{ padding: "6px 14px", fontSize: "0.82rem" }}
                  onClick={() => setInqStatusFilter(st)}
                >
                  {st === "all" ? "All" : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={exportInquiriesCsv}
              disabled={filteredInquiries.length === 0}
            >
              <Download size={15} /> Export CSV
            </button>
          </div>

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
                {filteredInquiries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", padding: 36, color: "var(--zinc-500)" }}
                    >
                      No customer inquiries found.
                    </td>
                  </tr>
                ) : (
                  filteredInquiries.map((inq) => {
                    const phoneDigits = inq.phone.replace(/\D/g, "");
                    const waDigits =
                      phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
                    const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                      `Hi ${inq.name}, thanks for reaching out to ${storeInfo.name}!`
                    )}`;
                    return (
                      <tr key={inq.id}>
                        <td>
                          <strong style={{ display: "block" }}>{inq.name}</strong>
                          <span style={{ fontSize: "0.82rem", color: "var(--zinc-500)", display: "block" }}>
                            {inq.phone}
                          </span>
                          {inq.email ? (
                            <span style={{ fontSize: "0.78rem", color: "var(--zinc-500)" }}>
                              {inq.email}
                            </span>
                          ) : null}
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
                            <span style={{ color: "var(--zinc-500)" }}>
                              General Store Inquiry
                            </span>
                          )}
                        </td>
                        <td style={{ maxWidth: 280 }}>{inq.message}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {formatShortDate(inq.createdAt)}
                        </td>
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
                          <div className="table-actions">
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-icon"
                              aria-label={`WhatsApp ${inq.name}`}
                              title="Reply on WhatsApp"
                              style={{ color: "#128c7e" }}
                            >
                              <MessageCircle size={16} />
                            </a>
                            <a
                              href={`tel:${inq.phone.replace(/[^\d+]/g, "")}`}
                              className="btn-icon"
                              aria-label={`Call ${inq.name}`}
                              title="Call customer"
                            >
                              <Phone size={15} />
                            </a>
                            <button
                              type="button"
                              className="btn-icon"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              aria-label={`Delete inquiry from ${inq.name}`}
                              style={{ color: "var(--danger)" }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "categories" ? (
        <AdminCategoriesBrandsTab
          categories={categoriesWithLiveCounts}
          onCategoriesChange={setCategories}
          brands={brands}
          onBrandsChange={setBrands}
          brandCounts={brandCounts}
          onFeedback={setFeedback}
        />
      ) : null}

      {tab === "content" ? (
        <AdminContentTab
          slides={slides}
          onSlidesChange={setSlides}
          reviews={reviews}
          onReviewsChange={setReviews}
          onFeedback={setFeedback}
        />
      ) : null}

      {tab === "newsletter" ? (
        <AdminNewsletterTab
          subscribers={subscribers}
          onSubscribersChange={setSubscribers}
          onFeedback={setFeedback}
        />
      ) : null}

      {tab === "settings" ? (
        <AdminStoreSettingsTab
          storeInfo={storeInfo}
          onStoreInfoChange={setStoreInfo}
          onFeedback={setFeedback}
        />
      ) : null}

      {/* Full Product Editor Modal */}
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
                  list="brand-options"
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Samsung"
                />
                <datalist id="brand-options">
                  {brands.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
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
                Primary Image URL or Upload (<code>mobiles</code> bucket)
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
            </div>

            {/* Gallery Images */}
            <div className="field">
              <label>Gallery Images ({form.gallery.length}/12)</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <input
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="Paste image URL or upload multiple…"
                  style={{ flex: "1 1 200px" }}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={addGalleryUrl}
                  disabled={!newGalleryUrl.trim()}
                >
                  Add URL
                </button>
                <input
                  ref={galleryFileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleGalleryUpload}
                  hidden
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={uploadingGallery}
                  onClick={() => galleryFileInputRef.current?.click()}
                >
                  <Upload size={14} /> {uploadingGallery ? "Uploading…" : "Upload"}
                </button>
              </div>
              {form.gallery.length > 0 ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {form.gallery.map((gUrl, idx) => (
                    <div
                      key={`${gUrl}-${idx}`}
                      style={{
                        position: "relative",
                        width: 56,
                        height: 56,
                        borderRadius: 8,
                        overflow: "hidden",
                        border: "1px solid var(--zinc-200)",
                      }}
                    >
                      <img
                        src={gUrl}
                        alt={`Gallery ${idx + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        aria-label={`Remove gallery image ${idx + 1}`}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.filter((_, i) => i !== idx),
                          }))
                        }
                        style={{
                          position: "absolute",
                          top: 2,
                          right: 2,
                          background: "rgba(0,0,0,0.7)",
                          color: "#fff",
                          border: 0,
                          borderRadius: 999,
                          width: 18,
                          height: 18,
                          display: "grid",
                          placeItems: "center",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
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

            {/* Variants Editor */}
            <div
              style={{
                borderTop: "1px solid var(--zinc-200)",
                paddingTop: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: "0.9rem" }}>
                  Variants ({form.variants.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={addVariantRow}
                >
                  <Plus size={14} /> Add Variant
                </button>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {form.variants.map((v, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.4fr 1fr 42px 90px 90px 70px 32px",
                      gap: 6,
                      alignItems: "center",
                    }}
                  >
                    <input
                      aria-label={`Variant ${idx + 1} label`}
                      placeholder="256GB · Black"
                      value={v.label}
                      onChange={(e) => updateVariantRow(idx, { label: e.target.value })}
                    />
                    <input
                      aria-label={`Variant ${idx + 1} color`}
                      placeholder="Color"
                      value={v.color}
                      onChange={(e) => updateVariantRow(idx, { color: e.target.value })}
                    />
                    <input
                      aria-label={`Variant ${idx + 1} hex color`}
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(v.colorHex) ? v.colorHex : "#202226"}
                      onChange={(e) => updateVariantRow(idx, { colorHex: e.target.value })}
                      style={{ padding: 2, height: 34, width: 42 }}
                    />
                    <input
                      aria-label={`Variant ${idx + 1} price`}
                      type="number"
                      placeholder="Price"
                      value={v.price}
                      onChange={(e) =>
                        updateVariantRow(idx, { price: Number(e.target.value) })
                      }
                    />
                    <input
                      aria-label={`Variant ${idx + 1} MRP`}
                      type="number"
                      placeholder="MRP"
                      value={v.mrp}
                      onChange={(e) =>
                        updateVariantRow(idx, { mrp: Number(e.target.value) })
                      }
                    />
                    <input
                      aria-label={`Variant ${idx + 1} stock`}
                      type="number"
                      placeholder="Qty"
                      value={v.stock}
                      onChange={(e) =>
                        updateVariantRow(idx, { stock: Number(e.target.value) })
                      }
                    />
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Remove variant ${idx + 1}`}
                      onClick={() => removeVariantRow(idx)}
                      style={{ color: "var(--danger)" }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Specs Editor */}
            <div
              style={{
                borderTop: "1px solid var(--zinc-200)",
                paddingTop: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: "0.9rem" }}>
                  Specifications ({form.specs.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={addSpecRow}
                >
                  <Plus size={14} /> Add Spec
                </button>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {form.specs.map((s, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1.6fr 32px",
                      gap: 6,
                      alignItems: "center",
                    }}
                  >
                    <input
                      aria-label={`Spec ${idx + 1} label`}
                      placeholder="e.g. Display"
                      value={s.label}
                      onChange={(e) => updateSpecRow(idx, { label: e.target.value })}
                    />
                    <input
                      aria-label={`Spec ${idx + 1} value`}
                      placeholder='e.g. 6.7" AMOLED 120Hz'
                      value={s.value}
                      onChange={(e) => updateSpecRow(idx, { value: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Remove spec ${idx + 1}`}
                      onClick={() => removeSpecRow(idx)}
                      style={{ color: "var(--danger)" }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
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
            disabled={saving || uploadingImage || uploadingGallery}
          >
            {saving ? "Saving…" : editingId ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
