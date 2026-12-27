"use client";

import { useRef, useState } from "react";
import { Pencil, Plus, Star, Trash2, Upload, X } from "lucide-react";
import type { Review, SpotlightSlide } from "@/lib/types";
import { getStorageAssetUrl } from "@/lib/supabase/env";

interface AdminContentTabProps {
  slides: SpotlightSlide[];
  onSlidesChange: (next: SpotlightSlide[]) => void;
  reviews: Review[];
  onReviewsChange: (next: Review[]) => void;
  onFeedback: (msg: string) => void;
}

const EMPTY_SLIDE = {
  title: "",
  subtitle: "",
  image: getStorageAssetUrl("ref/spotlight-iphone.webp"),
  alt: "",
  learnHref: "/catalog",
  buyHref: "/catalog",
  sortOrder: "0",
  active: true,
};

const EMPTY_REVIEW = {
  authorName: "",
  role: "Verified Buyer",
  quote: "",
  rating: "5",
  displayDate: "Just now",
  sortOrder: "0",
  published: true,
};

export function AdminContentTab({
  slides,
  onSlidesChange,
  reviews,
  onReviewsChange,
  onFeedback,
}: AdminContentTabProps) {
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState(EMPTY_SLIDE);
  const [slideError, setSlideError] = useState("");
  const [savingSlide, setSavingSlide] = useState(false);
  const [uploadingSlideImg, setUploadingSlideImg] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW);
  const [reviewError, setReviewError] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const slideModalRef = useRef<HTMLDialogElement>(null);
  const reviewModalRef = useRef<HTMLDialogElement>(null);
  const slideFileRef = useRef<HTMLInputElement>(null);

  const openAddSlide = () => {
    setEditingSlideId(null);
    setSlideForm({ ...EMPTY_SLIDE, sortOrder: String(slides.length) });
    setSlideError("");
    slideModalRef.current?.showModal();
  };

  const openEditSlide = (slide: SpotlightSlide) => {
    setEditingSlideId(slide.id);
    setSlideForm({
      title: slide.title,
      subtitle: slide.subtitle,
      image: slide.image,
      alt: slide.alt,
      learnHref: slide.learnHref,
      buyHref: slide.buyHref,
      sortOrder: String(slide.sortOrder),
      active: slide.active,
    });
    setSlideError("");
    slideModalRef.current?.showModal();
  };

  const handleSlideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlideImg(true);
    setSlideError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setSlideError(data.error || "Upload failed.");
        return;
      }
      setSlideForm((prev) => ({ ...prev, image: data.url }));
      onFeedback("Spotlight banner uploaded to mobiles bucket.");
    } catch {
      setSlideError("Network error during upload.");
    } finally {
      setUploadingSlideImg(false);
      if (slideFileRef.current) slideFileRef.current.value = "";
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSlide(true);
    setSlideError("");
    try {
      const payload = {
        ...slideForm,
        sortOrder: Number(slideForm.sortOrder || 0),
      };
      const url = editingSlideId
        ? `/api/spotlight/${editingSlideId}`
        : "/api/spotlight";
      const method = editingSlideId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setSlideError(data.error || "Could not save slide.");
        return;
      }
      if (editingSlideId) {
        onSlidesChange(
          slides
            .map((s) => (s.id === editingSlideId ? data.slide : s))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        onFeedback(`Updated spotlight slide "${data.slide.title}".`);
      } else {
        onSlidesChange(
          [...slides, data.slide].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        onFeedback(`Added spotlight slide "${data.slide.title}".`);
      }
      slideModalRef.current?.close();
    } catch {
      setSlideError("Network error while saving slide.");
    } finally {
      setSavingSlide(false);
    }
  };

  const toggleSlideActive = async (slide: SpotlightSlide) => {
    try {
      const res = await fetch(`/api/spotlight/${slide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !slide.active }),
      });
      if (!res.ok) return;
      const data = await res.json();
      onSlidesChange(slides.map((s) => (s.id === slide.id ? data.slide : s)));
      onFeedback(
        data.slide.active ? "Slide enabled on homepage." : "Slide hidden."
      );
    } catch {
      onFeedback("Could not toggle slide.");
    }
  };

  const deleteSlide = async (slide: SpotlightSlide) => {
    if (!window.confirm(`Delete spotlight slide "${slide.title}"?`)) return;
    try {
      const res = await fetch(`/api/spotlight/${slide.id}`, { method: "DELETE" });
      if (!res.ok) return;
      onSlidesChange(slides.filter((s) => s.id !== slide.id));
      onFeedback(`Deleted slide "${slide.title}".`);
    } catch {
      onFeedback("Could not delete slide.");
    }
  };

  const openAddReview = () => {
    setEditingReviewId(null);
    setReviewForm({ ...EMPTY_REVIEW, sortOrder: String(reviews.length) });
    setReviewError("");
    reviewModalRef.current?.showModal();
  };

  const openEditReview = (r: Review) => {
    setEditingReviewId(r.id);
    setReviewForm({
      authorName: r.authorName,
      role: r.role,
      quote: r.quote,
      rating: String(r.rating),
      displayDate: r.displayDate,
      sortOrder: String(r.sortOrder),
      published: r.published,
    });
    setReviewError("");
    reviewModalRef.current?.showModal();
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReview(true);
    setReviewError("");
    try {
      const payload = {
        ...reviewForm,
        rating: Number(reviewForm.rating),
        sortOrder: Number(reviewForm.sortOrder || 0),
      };
      const url = editingReviewId
        ? `/api/reviews/${editingReviewId}`
        : "/api/reviews";
      const method = editingReviewId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Could not save review.");
        return;
      }
      if (editingReviewId) {
        onReviewsChange(
          reviews
            .map((r) => (r.id === editingReviewId ? data.review : r))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        onFeedback(`Updated review by ${data.review.authorName}.`);
      } else {
        onReviewsChange(
          [...reviews, data.review].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        onFeedback(`Added review by ${data.review.authorName}.`);
      }
      reviewModalRef.current?.close();
    } catch {
      setReviewError("Network error while saving review.");
    } finally {
      setSavingReview(false);
    }
  };

  const toggleReviewPublished = async (review: Review) => {
    try {
      const res = await fetch(`/api/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !review.published }),
      });
      if (!res.ok) return;
      const data = await res.json();
      onReviewsChange(
        reviews.map((r) => (r.id === review.id ? data.review : r))
      );
      onFeedback(
        data.review.published ? "Review published on homepage." : "Review hidden."
      );
    } catch {
      onFeedback("Could not toggle review.");
    }
  };

  const deleteReview = async (review: Review) => {
    if (!window.confirm(`Delete review by "${review.authorName}"?`)) return;
    try {
      const res = await fetch(`/api/reviews/${review.id}`, { method: "DELETE" });
      if (!res.ok) return;
      onReviewsChange(reviews.filter((r) => r.id !== review.id));
      onFeedback("Review deleted.");
    } catch {
      onFeedback("Could not delete review.");
    }
  };

  return (
    <div style={{ display: "grid", gap: 28 }}>
      {/* Spotlight Slides */}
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
              Homepage Spotlight Carousel ({slides.length})
            </h2>
            <p style={{ fontSize: "0.86rem", color: "var(--zinc-500)" }}>
              Manage flagship hero banners shown right under the main hero.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={openAddSlide}
          >
            <Plus size={16} /> Add Slide
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Slide</th>
                <th>Links</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slides.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="table-product">
                      <img
                        src={s.image}
                        alt=""
                        width={68}
                        height={42}
                        style={{ objectFit: "cover", borderRadius: 6 }}
                      />
                      <div>
                        <strong style={{ display: "block" }}>{s.title}</strong>
                        <span style={{ fontSize: "0.8rem", color: "var(--zinc-500)" }}>
                          {s.subtitle}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: "0.82rem" }}>
                    <div>Learn: <code>{s.learnHref}</code></div>
                    <div>Buy: <code>{s.buyHref}</code></div>
                  </td>
                  <td>{s.sortOrder}</td>
                  <td>
                    <button
                      type="button"
                      className={`stock-chip ${s.active ? "stock-in" : "stock-out"}`}
                      style={{ cursor: "pointer", border: 0 }}
                      onClick={() => toggleSlideActive(s)}
                    >
                      {s.active ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => openEditSlide(s)}
                        aria-label={`Edit ${s.title}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => deleteSlide(s)}
                        aria-label={`Delete ${s.title}`}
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

      {/* Customer Reviews */}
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
              Customer Reviews ({reviews.length})
            </h2>
            <p style={{ fontSize: "0.86rem", color: "var(--zinc-500)" }}>
              Published testimonials displayed on the homepage Client Feedback section.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={openAddReview}
          >
            <Plus size={16} /> Add Review
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Rating</th>
                <th>Quote</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong style={{ display: "block" }}>{r.authorName}</strong>
                    <span style={{ fontSize: "0.8rem", color: "var(--zinc-500)" }}>
                      {r.role}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      {r.rating}/5
                    </span>
                  </td>
                  <td style={{ maxWidth: 320 }}>{r.quote}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{r.displayDate}</td>
                  <td>
                    <button
                      type="button"
                      className={`stock-chip ${r.published ? "stock-in" : "stock-out"}`}
                      style={{ cursor: "pointer", border: 0 }}
                      onClick={() => toggleReviewPublished(r)}
                    >
                      {r.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => openEditReview(r)}
                        aria-label={`Edit review by ${r.authorName}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => deleteReview(r)}
                        aria-label={`Delete review by ${r.authorName}`}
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

      {/* Slide Modal */}
      <dialog
        ref={slideModalRef}
        className="app-modal is-wide"
        aria-labelledby="slide-modal-title"
        onClick={(e) => {
          if (e.target === slideModalRef.current) slideModalRef.current?.close();
        }}
      >
        <div className="modal-header">
          <h2 id="slide-modal-title">
            {editingSlideId ? "Edit Spotlight Slide" : "Add Spotlight Slide"}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={() => slideModalRef.current?.close()}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">
          <form id="slide-form" className="form-grid" onSubmit={handleSaveSlide}>
            {slideError ? (
              <div className="alert-banner alert-danger" role="alert">
                {slideError}
              </div>
            ) : null}
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="slide-title">Title</label>
                <input
                  id="slide-title"
                  required
                  value={slideForm.title}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, title: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="slide-subtitle">Subtitle</label>
                <input
                  id="slide-subtitle"
                  required
                  value={slideForm.subtitle}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, subtitle: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="slide-alt">Image Alt Text</label>
                <input
                  id="slide-alt"
                  required
                  value={slideForm.alt}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, alt: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="slide-order">Sort Order</label>
                <input
                  id="slide-order"
                  type="number"
                  min={0}
                  value={slideForm.sortOrder}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, sortOrder: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="slide-learn">Learn More URL</label>
                <input
                  id="slide-learn"
                  required
                  value={slideForm.learnHref}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, learnHref: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="slide-buy">Buy Button URL</label>
                <input
                  id="slide-buy"
                  required
                  value={slideForm.buyHref}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, buyHref: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="slide-img">Banner Image URL</label>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <input
                  id="slide-img"
                  required
                  value={slideForm.image}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, image: e.target.value })
                  }
                  style={{ flex: "1 1 240px" }}
                />
                <input
                  ref={slideFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleSlideUpload}
                  hidden
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={uploadingSlideImg}
                  onClick={() => slideFileRef.current?.click()}
                >
                  <Upload size={15} /> {uploadingSlideImg ? "Uploading…" : "Upload Banner"}
                </button>
              </div>
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={slideForm.active}
                onChange={(e) =>
                  setSlideForm({ ...slideForm, active: e.target.checked })
                }
              />
              <span>Show this slide on the homepage</span>
            </label>
          </form>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => slideModalRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="slide-form"
            className="btn btn-primary"
            disabled={savingSlide || uploadingSlideImg}
          >
            {savingSlide ? "Saving…" : editingSlideId ? "Save Changes" : "Add Slide"}
          </button>
        </div>
      </dialog>

      {/* Review Modal */}
      <dialog
        ref={reviewModalRef}
        className="app-modal"
        aria-labelledby="review-modal-title"
        onClick={(e) => {
          if (e.target === reviewModalRef.current) reviewModalRef.current?.close();
        }}
      >
        <div className="modal-header">
          <h2 id="review-modal-title">
            {editingReviewId ? "Edit Review" : "Add Customer Review"}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={() => reviewModalRef.current?.close()}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">
          <form id="review-form" className="form-grid" onSubmit={handleSaveReview}>
            {reviewError ? (
              <div className="alert-banner alert-danger" role="alert">
                {reviewError}
              </div>
            ) : null}
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="rev-author">Customer Name</label>
                <input
                  id="rev-author"
                  required
                  value={reviewForm.authorName}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, authorName: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="rev-role">Role / Label</label>
                <input
                  id="rev-role"
                  required
                  value={reviewForm.role}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, role: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="rev-rating">Star Rating (1–5)</label>
                <select
                  id="rev-rating"
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, rating: e.target.value })
                  }
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="rev-date">Display Date</label>
                <input
                  id="rev-date"
                  required
                  value={reviewForm.displayDate}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, displayDate: e.target.value })
                  }
                  placeholder="e.g. 2 weeks ago"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="rev-quote">Testimonial Quote</label>
              <textarea
                id="rev-quote"
                rows={3}
                required
                value={reviewForm.quote}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, quote: e.target.value })
                }
              />
            </div>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="rev-order">Sort Order</label>
                <input
                  id="rev-order"
                  type="number"
                  min={0}
                  value={reviewForm.sortOrder}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, sortOrder: e.target.value })
                  }
                />
              </div>
              <div className="field" style={{ justifyContent: "flex-end" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={reviewForm.published}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, published: e.target.checked })
                    }
                  />
                  <span>Publish on homepage</span>
                </label>
              </div>
            </div>
          </form>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => reviewModalRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="review-form"
            className="btn btn-primary"
            disabled={savingReview}
          >
            {savingReview ? "Saving…" : editingReviewId ? "Save Changes" : "Add Review"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
