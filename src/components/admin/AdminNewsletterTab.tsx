"use client";

import { useMemo, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import type { NewsletterSubscriber } from "@/lib/types";
import { formatShortDate } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";

interface AdminNewsletterTabProps {
  subscribers: NewsletterSubscriber[];
  onSubscribersChange: (next: NewsletterSubscriber[]) => void;
  onFeedback: (msg: string) => void;
}

export function AdminNewsletterTab({
  subscribers,
  onSubscribersChange,
  onFeedback,
}: AdminNewsletterTabProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(term));
  }, [subscribers, search]);

  const handleDelete = async (sub: NewsletterSubscriber) => {
    if (!window.confirm(`Remove "${sub.email}" from newsletter list?`)) return;
    try {
      const res = await fetch(`/api/newsletter/${sub.id}`, { method: "DELETE" });
      if (!res.ok) return;
      onSubscribersChange(subscribers.filter((s) => s.id !== sub.id));
      onFeedback(`Removed ${sub.email}.`);
    } catch {
      onFeedback("Could not remove subscriber.");
    }
  };

  const handleExport = () => {
    downloadCsv(
      "newsletter-subscribers.csv",
      ["Email", "Subscribed At"],
      filtered.map((s) => [s.email, s.createdAt])
    );
  };

  return (
    <div>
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
        <div className="search-box" style={{ flex: "1 1 240px", maxWidth: 340 }}>
          <Search size={16} aria-hidden="true" />
          <label htmlFor="newsletter-search" className="sr-only">
            Filter subscribers
          </label>
          <input
            id="newsletter-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email…"
          />
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleExport}
          disabled={filtered.length === 0}
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Subscribed On</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  style={{ textAlign: "center", padding: 36, color: "var(--zinc-500)" }}
                >
                  No newsletter subscribers yet.
                </td>
              </tr>
            ) : (
              filtered.map((sub) => (
                <tr key={sub.id}>
                  <td>
                    <a
                      href={`mailto:${sub.email}`}
                      style={{ fontWeight: 500, color: "var(--blue-600)" }}
                    >
                      {sub.email}
                    </a>
                  </td>
                  <td>{formatShortDate(sub.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => handleDelete(sub)}
                      aria-label={`Remove ${sub.email}`}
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
    </div>
  );
}
