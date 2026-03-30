"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { href: "#posisi", label: "Posisi Tersedia" },
  { href: "#mengapa", label: "Mengapa Kodein?" },
  { href: "#alur", label: "Alur Rekrutmen" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Tutup menu saat resize ke desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Tutup menu saat klik di luar
  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#mobile-menu") && !target.closest("#hamburger-btn")) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const handleNavClick = () => setOpen(false);

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,255,255,0.96)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #f0f0f0",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 68,
        }}
      >
        {/* Logo */}
        <a href="#" aria-label="Kembali ke atas" style={{ display: "flex", alignItems: "center" }}>
          <img src="/logo.svg" alt="Kodein" style={{ height: 32 }} />
        </a>

        {/* Desktop links */}
        <div className="nav-desktop" style={{ alignItems: "center", gap: 2 }}>
          {NAV_LINKS.map((item, i) => (
            <span key={item.href} style={{ display: "flex", alignItems: "center" }}>
              {i > 0 && (
                <span style={{ color: "#d1d5db", userSelect: "none", padding: "0 2px" }}>|</span>
              )}
              <a href={item.href} className="nav-link">{item.label}</a>
            </span>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="nav-desktop">
          <Link href="/register" className="btn-orange" style={{ padding: "10px 24px", fontSize: 14 }}>
            Daftar Sekarang
          </Link>
        </div>

        {/* Mobile: hamburger + CTA */}
        <div className="nav-mobile" style={{ alignItems: "center", gap: 10 }}>
          <Link href="/register" className="btn-orange" style={{ padding: "9px 18px", fontSize: 13 }}>
            Daftar
          </Link>
          <button
            id="hamburger-btn"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            style={{
              width: 40,
              height: 40,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              background: "none",
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              cursor: "pointer",
              padding: 0,
            }}
          >
            <span
              style={{
                display: "block",
                width: 18,
                height: 2,
                background: "#374151",
                borderRadius: 2,
                transition: "transform 0.25s, opacity 0.25s",
                transform: open ? "translateY(7px) rotate(45deg)" : "none",
              }}
            />
            <span
              style={{
                display: "block",
                width: 18,
                height: 2,
                background: "#374151",
                borderRadius: 2,
                transition: "opacity 0.25s",
                opacity: open ? 0 : 1,
              }}
            />
            <span
              style={{
                display: "block",
                width: 18,
                height: 2,
                background: "#374151",
                borderRadius: 2,
                transition: "transform 0.25s, opacity 0.25s",
                transform: open ? "translateY(-7px) rotate(-45deg)" : "none",
              }}
            />
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      <div
        id="mobile-menu"
        style={{
          overflow: "hidden",
          maxHeight: open ? 240 : 0,
          transition: "max-height 0.3s ease",
          background: "#ffffff",
          borderTop: open ? "1px solid #f0f0f0" : "none",
        }}
      >
        <div style={{ padding: "8px 16px 16px" }}>
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              style={{
                display: "block",
                padding: "12px 12px",
                fontSize: 15,
                fontWeight: 500,
                color: "#374151",
                textDecoration: "none",
                borderRadius: 8,
                transition: "background 0.15s, color 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#f3f4f6";
                e.currentTarget.style.color = "#1F58D2";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#374151";
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
