import Link from "next/link";
import { Suspense } from "react";
import { getCategoriesWithCounts, getProducts, getStoreInfo } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { SpotlightCarousel } from "@/components/SpotlightCarousel";

const SAMPLE_REVIEWS = [
  {
    quote:
      '"Bought my new 5G phone from Mobile Legends Bijni last month. Sealed box, honest pricing, and quick data transfer from my old device."',
    name: "Arjun Boro (Sample)",
    role: "Verified Buyer",
    date: "2 weeks ago",
  },
  {
    quote:
      '"EMI paperwork took less than 20 minutes and the staff patiently explained all camera features before I picked the final model."',
    name: "Sneha Roy (Sample)",
    role: "Verified Buyer",
    date: "1 month ago",
  },
  {
    quote:
      '"Best place in Bijni for original fast chargers, earbuds, and upgrades. Got a fair exchange value on my previous smartphone."',
    name: "Rohan Das (Sample)",
    role: "Verified Buyer",
    date: "2 months ago",
  },
];

function StarRow() {
  return (
    <div className="ref-stars" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

async function HomeDynamicSections() {
  const [categories, allProducts, storeInfo] = await Promise.all([
    getCategoriesWithCounts(),
    getProducts({ sort: "newest" }),
    getStoreInfo(),
  ]);

  const latestProducts = allProducts
    .filter((p) => p.featured || p.badge === "New")
    .slice(0, 5);
  const sweetSpotProducts = allProducts
    .filter((p) => p.badge === "Sweet Spot" || (p.price >= 20000 && p.price <= 75000))
    .slice(0, 4);

  return (
    <>
      {/* Section 2: Shop by Category */}
      <section className="ref-categories">
        <div className="container-1400">
          <div className="ref-cat-head">
            <h2>Shop by Category</h2>
            <Link href="/catalog">View all</Link>
          </div>
          <div className="ref-cat-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog?category=${cat.slug}`}
                className="ref-cat-item"
              >
                <div className="ref-cat-circle">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    width={80}
                    height={80}
                    loading="lazy"
                  />
                </div>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: The latest. */}
      <section className="ref-shelf">
        <div className="ref-shelf-head">
          <h2>
            The latest.{" "}
            <span className="muted-500">
              Take a look at what’s new right now.
            </span>
          </h2>
        </div>
        <div className="ref-rail no-scrollbar">
          {latestProducts.map((p) => (
            <Link
              key={p.id}
              href={`/catalog/${p.slug}`}
              className="ref-latest-card"
            >
              <div className="ref-card-copy">
                <span className="ref-card-eyebrow">{p.badge || "New"}</span>
                <h3>{p.name}</h3>
                <p className="ref-card-sub">{p.shortDescription}</p>
                <p className="ref-card-price">From {formatINR(p.price)}*</p>
              </div>
              <div className="ref-card-media">
                <img
                  src={p.image}
                  alt={p.name}
                  width={368}
                  height={281}
                  loading="lazy"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 4: The sweet spot. */}
      <section className="ref-shelf" style={{ paddingTop: 24 }}>
        <div className="ref-shelf-head">
          <h2>
            The sweet spot.{" "}
            <span className="muted-400">Price meets power.</span>
          </h2>
        </div>
        <div className="ref-rail scrollbar-hide">
          {sweetSpotProducts.map((p) => (
            <Link
              key={p.id}
              href={`/catalog/${p.slug}`}
              className="ref-sweet-card"
            >
              <div className="ref-card-copy">
                <span className="ref-card-eyebrow">{p.brand}</span>
                <h3>{p.name}</h3>
                <p className="ref-card-sub">
                  Incredible performance. Unbeatable value.
                </p>
                <p className="ref-card-price">{formatINR(p.price)}</p>
              </div>
              <div className="ref-card-media">
                <img
                  src={p.image}
                  alt={p.name}
                  width={330}
                  height={220}
                  loading="lazy"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 5: Client Feedback */}
      <section className="ref-feedback">
        <div className="container-1400">
          <div className="ref-feedback-head">
            <h2>Client Feedback</h2>
            <h3>Trusted across Bijni &amp; Chirang.</h3>
          </div>
          <div className="ref-feedback-grid">
            {SAMPLE_REVIEWS.map((review) => (
              <article key={review.name} className="ref-review-card">
                <div>
                  <StarRow />
                  <p className="ref-review-quote">{review.quote}</p>
                </div>
                <div className="ref-review-foot">
                  <div>
                    <h4>{review.name}</h4>
                    <p>{review.role}</p>
                  </div>
                  <span className="ref-review-date">{review.date}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Store Banner */}
      <section className="ref-promo-band">
        <div className="ref-promo-inner">
          <div>
            <h2>Bijni&apos;s #1 Mobile Destination</h2>
            <p>
              Sealed smartphones, hands-on demos, zero-stress EMI, and instant
              exchange at {storeInfo.address}, {storeInfo.city}.
            </p>
          </div>
          <div className="ref-promo-actions">
            <Link href="/contact" className="btn btn-blue">
              Visit Store
            </Link>
            <a
              href={`https://wa.me/${storeInfo.whatsapp}?text=${encodeURIComponent(
                "Hi Mobile Legends Bijni, please share today's offers and EMI plans."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-white"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* Section 7: Finance Partners */}
      <section className="ref-finance">
        <div className="ref-finance-watermark" aria-hidden="true">
          mlb
        </div>
        <div className="ref-finance-inner">
          <h3>Finance Partners</h3>
          <div className="ref-finance-logos">
            <span className="finance-wordmark">
              <span className="dot-blue">●</span> Bajaj Finserv
            </span>
            <span className="finance-wordmark">
              <span className="dot-red">■</span> HDFC Bank
            </span>
            <span className="finance-wordmark">
              <span className="dot-red">▲</span> Axis Bank
            </span>
            <span className="finance-wordmark">
              <span className="dot-blue">◆</span> TVS Credit
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Section 0: Hero */}
      <section className="ref-hero">
        <img
          src="/images/ref/hero-bg.webp"
          alt="Leading Mobile Retail"
          className="ref-hero-img"
          width={1920}
          height={811}
          fetchPriority="high"
        />
        <div className="ref-hero-scrim" aria-hidden="true" />
        <div className="ref-hero-inner">
          <div className="ref-hero-content">
            <h1>
              Leading Mobile Retail <br /> Across Bijni &amp; Assam
            </h1>
            <p>
              Discover the latest smartphones, premium accessories, and
              unbeatable deals — all in one place.
            </p>
            <div className="ref-hero-cta">
              <Link href="/catalog" className="btn btn-blue btn-hero">
                SHOP NOW
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Flagship Spotlight Carousel */}
      <SpotlightCarousel />

      <Suspense
        fallback={
          <div style={{ padding: "80px 24px", textAlign: "center", color: "var(--zinc-500)" }}>
            Loading catalog…
          </div>
        }
      >
        <HomeDynamicSections />
      </Suspense>
    </>
  );
}
