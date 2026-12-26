"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";
import type { StoreInfo } from "@/lib/types";

interface SiteFooterProps {
  storeInfo: StoreInfo;
  brands: string[];
}

export function SiteFooter({ storeInfo, brands }: SiteFooterProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not subscribe right now.");
        return;
      }
      setStatusMsg(data.message || "Subscribed! Thanks for joining.");
      setEmail("");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const telHref = `tel:${storeInfo.phone.replace(/[^\d+]/g, "")}`;
  const displayBrands = brands.slice(0, 8);

  return (
    <footer className="ref-footer">
      <div className="ref-footer-grid">
        <div>
          <h4>{storeInfo.name}</h4>
          <div className="ref-footer-text">
            <p>
              Visit our Store at {storeInfo.address},
              <br />
              {storeInfo.city}, {storeInfo.state} {storeInfo.pincode}
            </p>
            <p>
              Phone: <a href={telHref}>{storeInfo.phone}</a>
            </p>
            <p>
              Email: <a href={`mailto:${storeInfo.email}`}>{storeInfo.email}</a>
            </p>
          </div>
        </div>

        <div>
          <h4>Working hours</h4>
          <div className="ref-footer-text">
            <p>
              <strong>{storeInfo.hoursWeekday}</strong>
            </p>
            <p>{storeInfo.hoursSunday}</p>
          </div>
        </div>

        <div>
          <h4>Trends</h4>
          <ul>
            <li>
              <Link href="/catalog">Best sellers</Link>
            </li>
            <li>
              <Link href="/catalog?sort=newest">Newest Arrival</Link>
            </li>
            <li>
              <Link href="/catalog">Shop by Category</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            {displayBrands.map((brand) => (
              <li key={brand}>
                <Link href={`/catalog?brand=${encodeURIComponent(brand)}`}>
                  {brand}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Sign up for exclusive offers and the latest news!</h4>
          <form className="footer-newsletter" onSubmit={onSubscribe}>
            <div className="footer-newsletter-input">
              <Mail size={16} aria-hidden="true" />
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email..."
                disabled={submitting}
              />
            </div>
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Submit"}
            </button>
          </form>
          {statusMsg ? (
            <p
              style={{
                marginTop: 10,
                fontSize: "0.82rem",
                color: "var(--success)",
                fontWeight: 500,
              }}
              role="status"
            >
              {statusMsg}
            </p>
          ) : null}
          {errorMsg ? (
            <p
              style={{
                marginTop: 10,
                fontSize: "0.82rem",
                color: "var(--danger)",
                fontWeight: 500,
              }}
              role="alert"
            >
              {errorMsg}
            </p>
          ) : null}
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {storeInfo.name}. All rights reserved.
        </span>
        <span>
          {storeInfo.isMockData
            ? "Sample contact details & pricing — editable in Admin Settings"
            : `${storeInfo.city}, ${storeInfo.state} — Official Store`}
        </span>
      </div>
    </footer>
  );
}
