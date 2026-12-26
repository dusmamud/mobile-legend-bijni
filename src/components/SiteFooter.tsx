"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";

const BRAND_LINKS = [
  "Apple",
  "Samsung",
  "Xiaomi",
  "Vivo",
  "Oppo",
  "Realme",
  "Nothing",
  "iQOO",
];

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const onSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail("");
  };

  return (
    <footer className="ref-footer">
      <div className="ref-footer-grid">
        <div>
          <h4>Mobile Legends Bijni</h4>
          <div className="ref-footer-text">
            <p>
              Visit our Store in Main Road, Near Bijni Daily Market,
              <br />
              Ward No. 4, Bijni, Assam 783390
            </p>
            <p>
              Phone: <a href="tel:+919876543210">(+91) 98765 43210</a>
            </p>
            <p>
              Email:{" "}
              <a href="mailto:hello@mobilelegendsbijni.in">
                hello@mobilelegendsbijni.in
              </a>
            </p>
          </div>
        </div>

        <div>
          <h4>Working hours</h4>
          <div className="ref-footer-text">
            <p>
              <strong>
                Monday to Saturday: 9:30 AM
                <br />- 8:30 PM
              </strong>
            </p>
            <p>Sunday: Closed</p>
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
            {BRAND_LINKS.map((brand) => (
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
              />
            </div>
            <button type="submit">Submit</button>
          </form>
          {joined ? (
            <p
              style={{
                marginTop: 10,
                fontSize: "0.82rem",
                color: "var(--success)",
                fontWeight: 500,
              }}
              role="status"
            >
              Thanks — demo signup recorded!
            </p>
          ) : null}
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Mobile Legends Bijni. All rights reserved.</span>
        <span>Mock contact details &amp; pricing — editable in Admin</span>
      </div>
    </footer>
  );
}
