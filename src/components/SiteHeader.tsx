"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Menu, Search, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/catalog?brand=Apple", label: "iPhone" },
  { href: "/catalog?brand=Samsung", label: "Samsung" },
  { href: "/catalog?brand=Xiaomi", label: "Mi" },
  { href: "/catalog?brand=Nothing", label: "Nothing" },
  { href: "/catalog?category=wearables", label: "Watches" },
  { href: "/catalog?category=audio", label: "AirPods" },
  { href: "/catalog?category=accessories", label: "Accessories" },
  { href: "/contact", label: "Call Us" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const d = drawerRef.current;
    if (!d) return;
    const onClose = () => setDrawerOpen(false);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      // Wait one frame for input mount before focusing
      const id = requestAnimationFrame(() => searchInputRef.current?.focus());
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setSearchOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        cancelAnimationFrame(id);
        window.removeEventListener("keydown", onKey);
      };
    }
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog");
    setSearchOpen(false);
  };

  return (
    <>
      <nav className={`glass-nav ${searchOpen ? "is-search-open" : ""}`} aria-label="Primary navigation">
        <div className="glass-nav-inner">
          <Link
            href="/"
            className={`nav-brand ${searchOpen ? "nav-hide-mobile" : ""}`}
          >
            <span className="nav-logo-badge" aria-hidden="true">
              ML
            </span>
            <span className="nav-brand-text">
              <span className="nav-brand-name">Mobile Legends Bijni</span>
              <span className="nav-brand-sub">Assam&apos;s Premier Store</span>
            </span>
          </Link>

          {!searchOpen ? (
            <div className="nav-links-desktop">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={pathname === item.href ? "is-active" : ""}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ) : null}

          <div className={`nav-right ${searchOpen ? "is-expanded" : ""}`}>
            {searchOpen ? (
              <form
                className="nav-search-expanded"
                onSubmit={handleSearch}
                role="search"
              >
                <Search size={16} color="#9f9fa9" aria-hidden="true" style={{ flexShrink: 0 }} />
                <label htmlFor="nav-search-input" className="sr-only">
                  Search brands or products
                </label>
                <input
                  ref={searchInputRef}
                  id="nav-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search brands or products..."
                />
                <button
                  type="button"
                  className="nav-search-close"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                  }}
                  aria-label="Close search"
                >
                  <X size={16} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="nav-search-trigger"
                onClick={() => setSearchOpen(true)}
                aria-label="Search brands or products"
              >
                <Search size={20} strokeWidth={2} />
              </button>
            )}

            <button
              type="button"
              className={`nav-menu-trigger ${searchOpen ? "nav-hide-mobile" : ""}`}
              onClick={() => {
                drawerRef.current?.showModal();
                setDrawerOpen(true);
              }}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <Menu size={16} />
            </button>
          </div>
        </div>
      </nav>

      <dialog
        ref={drawerRef}
        className="nav-drawer"
        aria-label="Mobile navigation"
        onClick={(e) => {
          if (e.target === drawerRef.current) drawerRef.current?.close();
        }}
      >
        <div className="drawer-sheet">
          <div className="drawer-head">
            <span className="nav-brand">
              <span className="nav-logo-badge" aria-hidden="true">
                ML
              </span>
              <span className="nav-brand-text">
                <span className="nav-brand-name">Mobile Legends Bijni</span>
                <span className="nav-brand-sub">Assam&apos;s Premier Store</span>
              </span>
            </span>
            <button
              type="button"
              className="btn-icon"
              onClick={() => drawerRef.current?.close()}
              aria-label="Close menu"
              autoFocus
            >
              <X size={20} />
            </button>
          </div>

          <ul className="drawer-links">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => drawerRef.current?.close()}
                >
                  <span>{item.label}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
