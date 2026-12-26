"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import type { Product, StoreInfo } from "@/lib/types";
import { formatINR } from "@/lib/format";

interface ProductDetailClientProps {
  product: Product;
  categoryName?: string;
  categorySlug?: string;
  storeInfo: StoreInfo;
}

export function ProductDetailClient({
  product,
  storeInfo,
}: ProductDetailClientProps) {
  const gallery = useMemo(() => {
    const list: string[] = [];
    if (product.gallery && product.gallery.length > 0) {
      for (const src of product.gallery) {
        if (src && !list.includes(src)) list.push(src);
      }
    } else if (product.image) {
      list.push(product.image);
    }
    for (const v of product.variants) {
      if (v.image && !list.includes(v.image)) list.push(v.image);
    }
    return list;
  }, [product]);

  const [activeImage, setActiveImage] = useState(gallery[0] ?? product.image);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const variant = product.variants[selectedIdx];
  const displayPrice = variant ? variant.price : product.price;
  const variantText = variant ? ` (${variant.label})` : "";

  const waHref = `https://wa.me/${storeInfo.whatsapp}?text=${encodeURIComponent(
    `Hi ${storeInfo.name}, I'm interested in the ${product.name}${variantText} priced at ${formatINR(
      displayPrice
    )}. Is it available?`
  )}`;
  const telHref = `tel:${storeInfo.phone.replace(/[^\d+]/g, "")}`;

  const specs = useMemo(() => {
    const base: Array<{ label: string; value: string }> = [];
    const hasBrand = product.specs.some((s) => s.label.toLowerCase() === "brand");
    const hasModel = product.specs.some((s) => s.label.toLowerCase() === "model");
    if (!hasBrand) base.push({ label: "Brand", value: product.brand });
    if (!hasModel) base.push({ label: "Model", value: product.name });
    return [...base, ...product.specs];
  }, [product]);

  const handleSelectVariant = (idx: number) => {
    setSelectedIdx(idx);
    const vImg = product.variants[idx]?.image;
    if (vImg) setActiveImage(vImg);
  };

  return (
    <div className="pdp-page">
      <div className="pdp-container">
        <Link href="/catalog" className="pdp-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Catalog</span>
        </Link>

        <div className="pdp-grid">
          {/* Left: Gallery */}
          <section className="pdp-gallery-col" aria-label="Product images">
            <div className="pdp-main-img-card">
              <img
                src={activeImage}
                alt={`${product.name} preview`}
                width={800}
                height={600}
              />
            </div>

            {gallery.length > 1 ? (
              <div className="pdp-thumb-strip no-scrollbar">
                {gallery.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    aria-label={`View image ${idx + 1}`}
                    aria-pressed={activeImage === src}
                    className={`pdp-thumb ${activeImage === src ? "is-active" : ""}`}
                    onClick={() => setActiveImage(src)}
                  >
                    <img
                      src={src}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      width={80}
                      height={80}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          {/* Right: Info & Specifications Cards */}
          <div className="pdp-right-col">
            <section className="pdp-card">
              <span className="pdp-badge">Product</span>
              <h1 className="pdp-title">{product.name}</h1>
              <div className="pdp-price-wrap">
                <span className="pdp-price">{formatINR(displayPrice)}</span>
              </div>

              {product.variants.length > 0 ? (
                <div className="pdp-config">
                  <h2>Select Configuration</h2>
                  <div className="pdp-config-list">
                    {product.variants.map((v, idx) => (
                      <button
                        key={v.label}
                        type="button"
                        className={`pdp-config-btn ${
                          idx === selectedIdx ? "is-active" : ""
                        }`}
                        onClick={() => handleSelectVariant(idx)}
                        aria-pressed={idx === selectedIdx}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="pdp-cta-desktop">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdp-btn-whatsapp"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a href={telHref} className="pdp-btn-call">
                  <Phone size={16} aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </section>

            {/* Mobile Sticky Bottom Action Bar */}
            <div className="pdp-mobile-bar">
              <div className="pdp-mobile-bar-inner">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdp-btn-whatsapp"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a href={telHref} className="pdp-btn-call">
                  <Phone size={16} aria-hidden="true" />
                  <span>Call</span>
                </a>
              </div>
            </div>

            <section className="pdp-card">
              <h2 className="pdp-specs-heading">Specifications</h2>
              <dl className="pdp-specs-box">
                {specs.map((spec) => (
                  <div key={spec.label} className="pdp-specs-row">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
