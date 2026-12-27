"use client";

import { useRef, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { Category } from "@/lib/types";
import { getStorageAssetUrl } from "@/lib/supabase/env";

interface AdminCategoriesBrandsTabProps {
  categories: Array<Category & { count: number }>;
  onCategoriesChange: (next: Array<Category & { count: number }>) => void;
  brands: string[];
  onBrandsChange: (next: string[]) => void;
  brandCounts: Map<string, number>;
  onFeedback: (msg: string) => void;
}

interface CatFormState {
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: string;
}

const EMPTY_CAT: CatFormState = {
  name: "",
  slug: "",
  description: "",
  image: getStorageAssetUrl("ref/cat-smartphones.webp"),
  sortOrder: "0",
};

export function AdminCategoriesBrandsTab({
  categories,
  onCategoriesChange,
  brands,
  onBrandsChange,
  brandCounts,
  onFeedback,
}: AdminCategoriesBrandsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<CatFormState>(EMPTY_CAT);
  const [savingCat, setSavingCat] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [catError, setCatError] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [addingBrand, setAddingBrand] = useState(false);
  const [brandError, setBrandError] = useState("");

  const modalRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditingId(null);
    setCatForm({ ...EMPTY_CAT, sortOrder: String(categories.length) });
    setCatError("");
    modalRef.current?.showModal();
  };

  const openEdit = (cat: Category & { count: number }) => {
    setEditingId(cat.id);
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      sortOrder: String(cat.sortOrder ?? 0),
    });
    setCatError("");
    modalRef.current?.showModal();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setCatError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setCatError(data.error || "Image upload failed.");
        return;
      }
      setCatForm((prev) => ({ ...prev, image: data.url }));
      onFeedback("Category image uploaded to mobiles bucket.");
    } catch {
      setCatError("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setCatError("");
    try {
      const payload = {
        name: catForm.name.trim(),
        slug: catForm.slug.trim() || undefined,
        description: catForm.description.trim(),
        image: catForm.image.trim(),
        sortOrder: Number(catForm.sortOrder || 0),
      };
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setCatError(data.error || "Could not save category.");
        return;
      }

      if (editingId) {
        onCategoriesChange(
          categories
            .map((c) =>
              c.id === editingId ? { ...data.category, count: c.count } : c
            )
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        );
        onFeedback(`Updated category "${data.category.name}".`);
      } else {
        onCategoriesChange(
          [...categories, data.category].sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
          )
        );
        onFeedback(`Created category "${data.category.name}".`);
      }
      modalRef.current?.close();
    } catch {
      setCatError("Network error while saving category.");
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: Category & { count: number }) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        onFeedback(data.error || "Unable to delete category.");
        return;
      }
      onCategoriesChange(categories.filter((c) => c.id !== cat.id));
      onFeedback(`Deleted category "${cat.name}".`);
    } catch {
      onFeedback("Network error while deleting category.");
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBrand.trim();
    if (!clean) return;
    setAddingBrand(true);
    setBrandError("");
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBrandError(data.error || "Could not add brand.");
        return;
      }
      if (!brands.some((b) => b.toLowerCase() === data.brand.toLowerCase())) {
        onBrandsChange([...brands, data.brand].sort((a, b) => a.localeCompare(b)));
      }
      setNewBrand("");
      onFeedback(`Added brand "${data.brand}".`);
    } catch {
      setBrandError("Network error while adding brand.");
    } finally {
      setAddingBrand(false);
    }
  };

  const handleDeleteBrand = async (brand: string) => {
    if (!window.confirm(`Remove brand "${brand}" from the brands list?`)) return;
    try {
      const res = await fetch(`/api/brands/${encodeURIComponent(brand)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onFeedback(`Could not remove "${brand}".`);
        return;
      }
      onBrandsChange(brands.filter((b) => b !== brand));
      onFeedback(`Removed brand "${brand}".`);
    } catch {
      onFeedback("Network error while removing brand.");
    }
  };

  return (
    <div style={{ display: "grid", gap: 28 }}>
      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0 }}>
              Categories ({categories.length})
            </h2>
            <p style={{ fontSize: "0.86rem", color: "var(--zinc-500)" }}>
              Displayed on the homepage circle strip and catalog filters.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
            <Plus size={16} /> Add Category
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Slug</th>
                <th>Description</th>
                <th>Order</th>
                <th>Products</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div className="table-product">
                      <img src={cat.image} alt="" width={42} height={42} />
                      <strong>{cat.name}</strong>
                    </div>
                  </td>
                  <td>
                    <code style={{ fontSize: "0.8rem" }}>{cat.slug}</code>
                  </td>
                  <td style={{ maxWidth: 280 }}>{cat.description}</td>
                  <td>{cat.sortOrder ?? 0}</td>
                  <td>{cat.count}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => openEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleDeleteCategory(cat)}
                        aria-label={`Delete ${cat.name}`}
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
      </section>

      <section className="kpi-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: 4 }}>
          Brands ({brands.length})
        </h2>
        <p style={{ fontSize: "0.86rem", color: "var(--zinc-500)", marginBottom: 16 }}>
          Used in the footer shop links and product editor suggestions.
        </p>

        <form
          onSubmit={handleAddBrand}
          style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}
        >
          <input
            aria-label="New brand name"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            placeholder="Add brand (e.g. Motorola)"
            style={{
              flex: "1 1 220px",
              maxWidth: 320,
              padding: "9px 12px",
              borderRadius: 10,
              border: "1px solid var(--zinc-200)",
            }}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={addingBrand || !newBrand.trim()}
          >
            <Plus size={15} /> {addingBrand ? "Adding…" : "Add Brand"}
          </button>
        </form>
        {brandError ? (
          <div className="alert-banner alert-danger" role="alert" style={{ marginBottom: 14 }}>
            {brandError}
          </div>
        ) : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {brands.map((brand) => {
            const count = brandCounts.get(brand.toLowerCase()) ?? 0;
            return (
              <span
                key={brand}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 12px",
                  borderRadius: 9999,
                  background: "var(--surface-zinc-100)",
                  border: "1px solid var(--zinc-200)",
                  fontSize: "0.86rem",
                  fontWeight: 500,
                }}
              >
                <span>{brand}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--zinc-500)" }}>
                  ({count})
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteBrand(brand)}
                  aria-label={`Remove ${brand}`}
                  style={{
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    color: "var(--zinc-500)",
                    padding: 0,
                    display: "inline-flex",
                  }}
                >
                  <X size={14} />
                </button>
              </span>
            );
          })}
        </div>
      </section>

      <dialog
        ref={modalRef}
        className="app-modal"
        aria-labelledby="cat-modal-title"
        onClick={(e) => {
          if (e.target === modalRef.current) modalRef.current?.close();
        }}
      >
        <div className="modal-header">
          <h2 id="cat-modal-title">
            {editingId ? "Edit Category" : "Add Category"}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={() => modalRef.current?.close()}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <form id="category-editor-form" className="form-grid" onSubmit={handleSaveCategory}>
            {catError ? (
              <div className="alert-banner alert-danger" role="alert">
                {catError}
              </div>
            ) : null}

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="cat-name">Category Name</label>
                <input
                  id="cat-name"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g. Gaming Phones"
                />
              </div>
              <div className="field">
                <label htmlFor="cat-slug">Slug (optional)</label>
                <input
                  id="cat-slug"
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                  placeholder="auto-generated if blank"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="cat-desc">Short Description</label>
              <input
                id="cat-desc"
                required
                value={catForm.description}
                onChange={(e) =>
                  setCatForm({ ...catForm, description: e.target.value })
                }
                placeholder="Shown as category summary"
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="cat-order">Display Order</label>
                <input
                  id="cat-order"
                  type="number"
                  min={0}
                  max={999}
                  value={catForm.sortOrder}
                  onChange={(e) =>
                    setCatForm({ ...catForm, sortOrder: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="cat-image">Image URL</label>
                <input
                  id="cat-image"
                  required
                  value={catForm.image}
                  onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {catForm.image ? (
                <img
                  src={catForm.image}
                  alt="Category preview"
                  width={44}
                  height={44}
                  style={{ borderRadius: 8, objectFit: "cover", border: "1px solid var(--zinc-200)" }}
                />
              ) : null}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleUpload}
                hidden
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Upload size={15} /> {uploading ? "Uploading…" : "Upload Image"}
              </button>
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => modalRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="category-editor-form"
            className="btn btn-primary"
            disabled={savingCat || uploading}
          >
            {savingCat ? "Saving…" : editingId ? "Save Changes" : "Add Category"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
