"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { StoreInfo } from "@/lib/types";

interface AdminStoreSettingsTabProps {
  storeInfo: StoreInfo;
  onStoreInfoChange: (next: StoreInfo) => void;
  onFeedback: (msg: string) => void;
}

export function AdminStoreSettingsTab({
  storeInfo,
  onStoreInfoChange,
  onFeedback,
}: AdminStoreSettingsTabProps) {
  const router = useRouter();
  const [form, setForm] = useState<StoreInfo>(storeInfo);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/store-info", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save store settings.");
        return;
      }
      onStoreInfoChange(data.storeInfo);
      setForm(data.storeInfo);
      onFeedback("Store settings saved! Footer, contact page, and WhatsApp links are updated.");
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kpi-card" style={{ padding: 28, maxWidth: 820 }}>
      <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 4 }}>
        Store Information &amp; Settings
      </h2>
      <p style={{ fontSize: "0.88rem", color: "var(--zinc-500)", marginBottom: 22 }}>
        Changes here update the Homepage banner, Footer, Contact page, and all
        WhatsApp/Call links across the website.
      </p>

      <form className="form-grid" onSubmit={handleSubmit}>
        {error ? (
          <div className="alert-banner alert-danger" role="alert">
            {error}
          </div>
        ) : null}

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="store-name">Store Name</label>
            <input
              id="store-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="store-tagline">Tagline</label>
            <input
              id="store-tagline"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="store-address">Street Address</label>
          <input
            id="store-address"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="store-city">City</label>
            <input
              id="store-city"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="store-state">State</label>
            <input
              id="store-state"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="store-pincode">Pincode</label>
            <input
              id="store-pincode"
              required
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="store-email">Email Address</label>
            <input
              id="store-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="store-phone">Display Phone Number</label>
            <input
              id="store-phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="store-whatsapp">WhatsApp Number (digits only)</label>
            <input
              id="store-whatsapp"
              required
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="919876543210"
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="store-hours-weekday">Weekday Hours</label>
            <input
              id="store-hours-weekday"
              required
              value={form.hoursWeekday}
              onChange={(e) => setForm({ ...form, hoursWeekday: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="store-hours-sunday">Sunday Hours</label>
            <input
              id="store-hours-sunday"
              required
              value={form.hoursSunday}
              onChange={(e) => setForm({ ...form, hoursSunday: e.target.value })}
            />
          </div>
        </div>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={form.isMockData}
            onChange={(e) => setForm({ ...form, isMockData: e.target.checked })}
          />
          <span style={{ fontSize: "0.9rem" }}>
            Display &ldquo;Sample / Mock data&rdquo; notice on Contact &amp; Footer
          </span>
        </label>

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? "Saving…" : "Save Store Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
