"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SpotlightSlide } from "@/lib/types";

interface SpotlightCarouselProps {
  slides: SpotlightSlide[];
}

export function SpotlightCarousel({ slides }: SpotlightCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (slides.length === 0) return null;

  const goTo = (index: number) => {
    const wrapped = (index + slides.length) % slides.length;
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
    if (idx !== active && idx >= 0 && idx < slides.length) {
      setActive(idx);
    }
  };

  return (
    <section className="ref-spotlight-wrap" aria-label="Featured flagships">
      {slides.length > 1 ? (
        <button
          type="button"
          className="spotlight-arrow prev"
          aria-label="Previous spotlight"
          onClick={() => goTo(active - 1)}
        >
          <ChevronLeft size={22} />
        </button>
      ) : null}

      <div
        ref={trackRef}
        className="ref-spotlight-track no-scrollbar"
        onScroll={handleScroll}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="ref-spotlight-slide">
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

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            className="spotlight-arrow next"
            aria-label="Next spotlight"
            onClick={() => goTo(active + 1)}
          >
            <ChevronRight size={22} />
          </button>

          <div className="spotlight-dots" aria-label="Slide selector">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`spotlight-dot ${idx === active ? "is-active" : ""}`}
                aria-label={`Show ${slide.title}`}
                aria-current={idx === active ? "true" : "false"}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
