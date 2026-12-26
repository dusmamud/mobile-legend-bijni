"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please verify your details and try again.");
        return;
      }
      setSuccess(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Network error while submitting form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={onSubmit} noValidate={false}>
      {success ? (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Message saved! You can view and manage this inquiry inside the{" "}
            <strong>Admin Panel</strong>.
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="alert-banner alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      <div className="form-row-2">
        <div className="field">
          <label htmlFor="contact-name">Your Name</label>
          <input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            autoComplete="name"
          />
        </div>
        <div className="field">
          <label htmlFor="contact-phone">Phone / WhatsApp</label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-email">Email (optional)</label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />
      </div>

      <div className="field">
        <label htmlFor="contact-message">How can we help?</label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about smartphone stock, exchange valuation, EMI options, or store directions…"
        />
      </div>

      <div>
        <button type="submit" className="btn btn-black" disabled={submitting}>
          <Send size={17} /> {submitting ? "Sending…" : "Send Inquiry"}
        </button>
      </div>
    </form>
  );
}
