import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getStoreInfo } from "@/lib/db";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Visit Our Store",
  description:
    "Visit Mobile Legends Bijni in Assam for hands-on demos, expert consultations, and genuine accessories.",
};

async function ContactContent() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="ref-contact">
      <section className="ref-contact-head">
        <h1>Visit Our Store</h1>
        <p>Experience the latest technology in person</p>
      </section>

      <section className="ref-contact-grid">
        <div className="ref-info-panel">
          <h2>Store Information</h2>
          <div className="ref-info-list">
            <div className="ref-info-row">
              <span className="ref-info-icon" aria-hidden="true">
                <MapPin size={20} />
              </span>
              <div>
                <strong>Location</strong>
                <p>
                  {storeInfo.city}, {storeInfo.state}
                </p>
                <p style={{ fontSize: "0.875rem", color: "var(--zinc-400)" }}>
                  {storeInfo.address}
                  {storeInfo.isMockData ? " (Sample)" : ""}
                </p>
              </div>
            </div>

            <div className="ref-info-row">
              <span className="ref-info-icon" aria-hidden="true">
                <Clock size={20} />
              </span>
              <div>
                <strong>Store Hours</strong>
                <p>{storeInfo.hoursWeekday}</p>
                <p style={{ fontSize: "0.875rem", fontStyle: "italic", color: "var(--zinc-400)" }}>
                  {storeInfo.hoursSunday}
                </p>
              </div>
            </div>

            <div className="ref-info-row">
              <span className="ref-info-icon" aria-hidden="true">
                <Phone size={20} />
              </span>
              <div>
                <strong>Phone</strong>
                <p style={{ fontStyle: "italic", color: "var(--zinc-500)" }}>
                  <a href={`tel:${storeInfo.phone.replace(/[^\d+]/g, "")}`}>
                    {storeInfo.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="ref-info-row">
              <span className="ref-info-icon" aria-hidden="true">
                <Mail size={20} />
              </span>
              <div>
                <strong>Email</strong>
                <p style={{ fontStyle: "italic", color: "var(--zinc-500)" }}>
                  <a href={`mailto:${storeInfo.email}`}>{storeInfo.email}</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="ref-form-panel">
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>
            Send an Inquiry
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--zinc-500)", marginBottom: 24 }}>
            Check stock, EMI plans, or exchange pricing — saved live to Admin.
          </p>
          <ContactForm />
        </div>
      </section>

      <section className="container-7xl" style={{ marginTop: 64 }}>
        <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--zinc-900)" }}>
          Why Visit Us?
        </h3>
        <div className="ref-why-grid" style={{ marginTop: 20 }}>
          <div className="ref-why-card">
            <h4>Hands-on experience with latest devices</h4>
            <p>Hold and compare displays, cameras, and colors before you decide.</p>
          </div>
          <div className="ref-why-card">
            <h4>Expert upgrade &amp; EMI consultations</h4>
            <p>Quick exchange valuation and transparent monthly payment options.</p>
          </div>
          <div className="ref-why-card">
            <h4>Genuine accessories and parts</h4>
            <p>Official GST-billed chargers, audio gear, cases, and setup help.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "80px 24px", textAlign: "center", color: "var(--zinc-500)" }}>
          Loading store info…
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
