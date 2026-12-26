"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    title: "iPhone 17 Pro",
    subtitle: "Hello, Apple Intelligence.",
    image: "/images/ref/spotlight-iphone.webp",
    alt: "iPhone 17 Pro macro camera module",
    learnHref: "/catalog/apple-iphone-17-pro",
    buyHref: "/catalog?brand=Apple",
  },
  {
    title: "Galaxy S26 Ultra",
    subtitle: "Galaxy AI",
    image: "/images/ref/spotlight-galaxy.webp",
    alt: "Samsung Galaxy S26 Ultra camera and stylus",
    learnHref: "/catalog/samsung-galaxy-s26-ultra-5g",
    buyHref: "/catalog?brand=Samsung",
  },
];

export function SpotlightCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    const wrapped = (index + SLIDES.length) % SLIDES.length;
    setActive(wrapped);
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: wrapped * track.clientWidth,
      behavior: "smooth",
    });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== active && idx >= 0 && idx < SLIDES.length) {
      setActive(idx);
    }
  };

  return (
    <section className="ref-spotlight-wrap" aria-label="Featured flagships">
      <button
        type="button"
        className="spotlight-arrow prev"
        aria-label="Previous spotlight"
        onClick={() => goTo(active - 1)}
      >
        <ChevronLeft size={22} />
      </button>

      <div
        ref={trackRef}
        className="ref-spotlight-track no-scrollbar"
        onScroll={handleScroll}
      >
        {SLIDES.map((slide) => (
          <div key={slide.title} className="ref-spotlight-slide">
            <img
              src={slide.image}
              alt={slide.alt}
              className="ref-spotlight-img"
              width={1920}
              height={960}
              loading="lazy"
            />
            <div className="ref-spotlight-overlay">
              <h2>{slide.title}</h2>
              <p>{slide.subtitle}</p>
              <div className="ref-spotlight-actions">
                <Link href={slide.learnHref} className="btn btn-white btn-spot">
                  Learn more
                </Link>
                <Link
                  href={slide.buyHref}
                  className="btn btn-outline-white btn-spot"
                >
                  Buy
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="spotlight-arrow next"
        aria-label="Next spotlight"
        onClick={() => goTo(active + 1)}
      >
        <ChevronRight size={22} />
      </button>

      <div className="spotlight-dots" aria-label="Slide selector">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.title}
            type="button"
            className={`spotlight-dot ${idx === active ? "is-active" : ""}`}
            aria-label={`Show ${slide.title}`}
            aria-current={idx === active ? "true" : "false"}
            onClick={() => goTo(idx)}
          />
        ))}
      </div>
    </section>
  );
}
