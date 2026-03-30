"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Applicant = {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  motivation: string;
  portfolio_url: string | null;
  cv_url: string | null;
  social_links: Record<string, string> | null;
  status: "pending" | "review" | "accepted" | "rejected";
  created_at: string;
};

const STATUS_CONFIG = {
  pending:  { label: "Menunggu",  color: "#92400e", bg: "#fef3c7", border: "#fde68a" },
  review:   { label: "Direview",  color: "#1e40af", bg: "#dbeafe", border: "#93c5fd" },
  accepted: { label: "Diterima",  color: "#166534", bg: "#dcfce7", border: "#86efac" },
  rejected: { label: "Ditolak",   color: "#991b1b", bg: "#fee2e2", border: "#fca5a5" },
} as const;

const STATUS_OPTIONS = ["pending", "review", "accepted", "rejected"] as const;

export default function AdminPage() {
  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");

  const [updating, setUpdating] = useState<number | null>(null);
  const [confirmReject, setConfirmReject] = useState<Applicant | null>(null);

  const fetchApplicants = async (key: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/applicants", {
        headers: { "x-admin-secret": key },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplicants(data.applicants);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/applicants", {
      headers: { "x-admin-secret": secret },
    });
    if (res.ok) {
      const data = await res.json();
      setApplicants(data.applicants);
      setAuthed(true);
    } else {
      setAuthError("Password salah.");
    }
  };

  const updateStatus = async (applicant: Applicant, newStatus: string) => {
    if (newStatus === "rejected" && applicant.cv_url) {
      setConfirmReject(applicant);
      return;
    }
    await doUpdateStatus(applicant.id, newStatus);
  };

  const doUpdateStatus = async (id: number, newStatus: string) => {
    setUpdating(id);
    setConfirmReject(null);
    try {
      const res = await fetch(`/api/admin/applicants/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": secret,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, status: newStatus as Applicant["status"], cv_url: data.cv_deleted ? null : a.cv_url }
            : a
        )
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal memperbarui status.");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = applicants.filter((a) => {
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.position.toLowerCase().includes(q);
    }
    return true;
  });

  const counts = {
    all: applicants.length,
    pending: applicants.filter((a) => a.status === "pending").length,
    review: applicants.filter((a) => a.status === "review").length,
    accepted: applicants.filter((a) => a.status === "accepted").length,
    rejected: applicants.filter((a) => a.status === "rejected").length,
  };

  if (!authed) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8faff" }}>
        <div
          className="card-shadow"
          style={{ background: "#fff", borderRadius: 20, padding: "48px 40px", width: "100%", maxWidth: 400, border: "1px solid #eef2ff" }}
        >
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 32, margin: "0 auto 16px" }} />
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", margin: "0 0 6px" }}>Admin Dashboard</h1>
            <p style={{ color: "#9ca3af", fontSize: 14, margin: 0 }}>Masukkan password admin untuk melanjutkan</p>
          </div>
          <form onSubmit={handleLogin}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
              Password Admin
            </label>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <input
                className="input-field"
                type={showPassword ? "text" : "password"}
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="••••••••"
                required
                autoFocus
                style={{ width: "100%", paddingRight: "40px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px 8px",
                  color: "#9ca3af",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {showPassword ? (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path d="M12 5C7 5 2.73 8.11 1 12.46c1.73 4.35 6 7.54 11 7.54s9.27-3.19 11-7.54C21.27 8.11 17 5 12 5m0 9c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#9ca3af" />
                  </svg>
                ) : (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path d="M11.83 9L15.29 12.46c.04-.34.07-.67.07-1.46 0-2.48-2.02-4.5-4.5-4.5-.79 0-1.12.03-1.46.07l3.63 3.63zM7.42 6.93L6.29 5.8c-1.55 1.26-2.92 3.38-3.39 5.64 1.73 4.35 6 7.54 11 7.54 1.8 0 3.54-.3 5.15-.84l-1.12-1.12c-.98.25-2.02.39-3.03.39-4.48 0-8-3.52-8-8 0-1.01.14-2.05.39-3.03zM19.58 17.72L5.5 3.64 4.07 5.07l2.58 2.58c-.37.72-.58 1.53-.58 2.35 0 2.48 2.02 4.5 4.5 4.5.82 0 1.63-.21 2.35-.58l2.58 2.58 1.44-1.44c.31-.31.54-.75.54-1.25 0-.54-.27-1.02-.68-1.32l5.36 5.36 1.41-1.41z" fill="#9ca3af" />
                  </svg>
                )}
              </button>
            </div>
            {authError && (
              <p style={{ color: "#dc2626", fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>{authError}</p>
            )}
            <button type="submit" className="btn-orange" style={{ width: "100%", padding: "13px" }}>
              Masuk
            </button>
          </form>
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Link href="/" style={{ fontSize: 13, color: "#9ca3af", textDecoration: "none", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 5 }}>
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24">
                <path d="M19 12H5M12 19l-7-7 7-7" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8faff" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #f0f0f0", padding: "0 24px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 28 }} />
            <span style={{ color: "#d1d5db" }}>|</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#374151" }}>Admin Rekrutmen</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={() => fetchApplicants(secret)}
              style={{
                background: "none", border: "1px solid #e5e7eb", borderRadius: 8,
                padding: "7px 14px", fontSize: 13, fontWeight: 500, color: "#374151",
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path d="M23 4v6h-6M1 20v-6h6" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Refresh
            </button>
            <button
              onClick={() => { setAuthed(false); setSecret(""); }}
              style={{
                background: "none", border: "1px solid #fecdd3", borderRadius: 8,
                padding: "7px 14px", fontSize: 13, fontWeight: 500, color: "#dc2626",
                cursor: "pointer",
              }}
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "32px 24px" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
          {(["all", "pending", "review", "accepted", "rejected"] as const).map((s) => {
            const cfg = s === "all"
              ? { label: "Total", color: "#1F58D2", bg: "#eef2ff", border: "#c7d2fe" }
              : STATUS_CONFIG[s];
            return (
              <div
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  background: filterStatus === s ? cfg.bg : "#fff",
                  border: `1.5px solid ${filterStatus === s ? cfg.border : "#e5e7eb"}`,
                  borderRadius: 14, padding: "16px 18px", cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 800, color: cfg.color }}>{counts[s]}</div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{cfg.label}</div>
              </div>
            );
          })}
        </div>

        {/* Filter bar */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <input
            className="input-field"
            type="text"
            placeholder="Cari nama, email, posisi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 280, padding: "9px 14px", fontSize: 14 }}
          />
          <span style={{ fontSize: 13, color: "#9ca3af", marginLeft: "auto" }}>
            {filtered.length} dari {applicants.length} pelamar
          </span>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>Memuat data...</div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#dc2626" }}>{error}</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>Tidak ada data pelamar.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((a) => {
              const cfg = STATUS_CONFIG[a.status];
              const isUpdating = updating === a.id;
              return (
                <div
                  key={a.id}
                  className="card-shadow"
                  style={{
                    background: "#fff", borderRadius: 16, padding: "20px 24px",
                    border: "1px solid #eef2ff",
                    opacity: isUpdating ? 0.7 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                    {/* Info */}
                    <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e" }}>{a.name}</span>
                      </div>
                      <p style={{ margin: "0 0 2px", fontSize: 13, color: "#6b7280" }}>{a.email} · {a.phone}</p>
                      <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 600, color: "#1F58D2" }}>{a.position}</p>
                      {a.motivation && (
                        <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.5,
                          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {a.motivation}
                        </p>
                      )}
                    </div>

                    {/* Links + Status + Actions */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end", flexShrink: 0 }}>
                      {/* Status badge */}
                      <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`, padding: "4px 12px", borderRadius: 100 }}>
                        {cfg.label}
                      </span>

                      {/* Links */}
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {a.portfolio_url && (
                          <a href={a.portfolio_url} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 12, color: "#1F58D2", textDecoration: "none", fontWeight: 500,
                              background: "#eef2ff", padding: "5px 10px", borderRadius: 7 }}>
                            Portfolio ↗
                          </a>
                        )}
                        {a.cv_url ? (
                          <a href={a.cv_url} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 12, color: "#EF7E30", textDecoration: "none", fontWeight: 500,
                              background: "#fff7ed", padding: "5px 10px", borderRadius: 7 }}>
                            CV PDF ↗
                          </a>
                        ) : (
                          <span style={{ fontSize: 12, color: "#9ca3af", background: "#f3f4f6", padding: "5px 10px", borderRadius: 7 }}>
                            CV dihapus
                          </span>
                        )}
                        {a.social_links && Object.entries(a.social_links)
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <a key={k} href={v} target="_blank" rel="noopener noreferrer"
                              style={{ fontSize: 12, color: "#374151", textDecoration: "none", fontWeight: 500,
                                background: "#f3f4f6", padding: "5px 10px", borderRadius: 7, textTransform: "capitalize" }}>
                              {k} ↗
                            </a>
                          ))
                        }
                      </div>

                      {/* Status selector */}
                      <select
                        value={a.status}
                        disabled={isUpdating}
                        onChange={(e) => updateStatus(a, e.target.value)}
                        style={{
                          fontSize: 13, fontWeight: 500, color: cfg.color,
                          background: cfg.bg, border: `1px solid ${cfg.border}`,
                          borderRadius: 8, padding: "6px 10px", cursor: "pointer",
                          outline: "none", appearance: "none",
                        }}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                        ))}
                      </select>

                      <span style={{ fontSize: 11, color: "#9ca3af" }}>
                        {new Date(a.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirm reject modal */}
      {confirmReject && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
          }}
        >
          <div style={{ background: "#fff", borderRadius: 20, padding: "36px 32px", maxWidth: 440, width: "100%" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <svg width="26" height="26" fill="none" viewBox="0 0 24 24">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a2e", margin: "0 0 10px", textAlign: "center" }}>
              Tolak &amp; Hapus CV?
            </h3>
            <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.65, margin: "0 0 24px", textAlign: "center" }}>
              Status <strong>{confirmReject.name}</strong> akan diubah menjadi <strong>Ditolak</strong> dan file CV-nya akan <strong>dihapus permanen</strong> dari server Uploadcare.
              <br /><br />
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setConfirmReject(null)}
                style={{
                  flex: 1, padding: "12px", borderRadius: 10, border: "1.5px solid #e5e7eb",
                  background: "#fff", fontSize: 14, fontWeight: 600, color: "#374151", cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                onClick={() => doUpdateStatus(confirmReject.id, "rejected")}
                className="btn-orange"
                style={{ flex: 1, padding: "12px", background: "linear-gradient(135deg,#dc2626,#ef4444)" }}
              >
                Ya, Tolak &amp; Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
