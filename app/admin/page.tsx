"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

/* ─────────────────────────── Types ─────────────────────────── */
type Status = "pending" | "review" | "accepted" | "rejected" | "rejected_permanent";

type Applicant = {
  id: number;
  name: string;
  email: string;
  phone: string;
  positions: string[];
  motivation: string;
  portfolio_url: string | null;
  cv_url: string | null;
  social_links: Record<string, string> | null;
  status: Status;
  is_active: boolean;
  notes: string | null;
  created_at: string;
};

/* ─────────────────────────── Config ────────────────────────── */
const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string; border: string }> = {
  pending:            { label: "Menunggu",        color: "#92400e", bg: "#fef3c7", border: "#fde68a" },
  review:             { label: "Direview",         color: "#1e40af", bg: "#dbeafe", border: "#93c5fd" },
  accepted:           { label: "Diterima",         color: "#166534", bg: "#dcfce7", border: "#86efac" },
  rejected:           { label: "Ditolak",          color: "#991b1b", bg: "#fee2e2", border: "#fca5a5" },
  rejected_permanent: { label: "Ditolak Permanen", color: "#6b21a8", bg: "#faf5ff", border: "#e9d5ff" },
};

const STATUS_OPTIONS: Status[] = ["pending", "review", "accepted", "rejected", "rejected_permanent"];
const FINALIZED_STATUSES: Status[] = ["accepted", "rejected", "rejected_permanent"];

/* ─────────────────────────── Helpers ───────────────────────── */
function getCleanCvUrl(cvUrl: string | null): string | null {
  // Cloudinary secure_url sudah merupakan link langsung ke file
  return cvUrl;
}

const EyeIcon = ({ visible }: { visible: boolean }) =>
  visible ? (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
      <path d="M12 5C7 5 2.73 8.11 1 12.46c1.73 4.35 6 7.54 11 7.54s9.27-3.19 11-7.54C21.27 8.11 17 5 12 5m0 9c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor" />
    </svg>
  ) : (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
      <path d="M11.83 9L15.29 12.46c.04-.34.07-.67.07-1.46 0-2.48-2.02-4.5-4.5-4.5-.79 0-1.12.03-1.46.07l3.63 3.63zM7.42 6.93L6.29 5.8c-1.55 1.26-2.92 3.38-3.39 5.64 1.73 4.35 6 7.54 11 7.54 1.8 0 3.54-.3 5.15-.84l-1.12-1.12c-.98.25-2.02.39-3.03.39-4.48 0-8-3.52-8-8 0-1.01.14-2.05.39-3.03zM19.58 17.72L5.5 3.64 4.07 5.07l2.58 2.58c-.37.72-.58 1.53-.58 2.35 0 2.48 2.02 4.5 4.5 4.5.82 0 1.63-.21 2.35-.58l2.58 2.58 1.44-1.44c.31-.31.54-.75.54-1.25 0-.54-.27-1.02-.68-1.32l5.36 5.36 1.41-1.41z" fill="currentColor" />
    </svg>
  );

/* ─────────────────────────── Component ─────────────────────── */
export default function AdminPage() {
  /* Auth */
  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  /* Data */
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* Filters */
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);
  const [posDropOpen, setPosDropOpen] = useState(false);
  const [filterFlag, setFilterFlag] = useState<"all" | "active" | "inactive">("all");
  const posDropRef = useRef<HTMLDivElement>(null);

  /* Pending status per applicant (before confirm) */
  const [pendingStatuses, setPendingStatuses] = useState<Record<number, Status>>({});

  /* Updating */
  const [updating, setUpdating] = useState<number | null>(null);

  /* Confirm status modal */
  const [confirmModal, setConfirmModal] = useState<{ applicant: Applicant; newStatus: Status } | null>(null);
  const [confirmNotes, setConfirmNotes] = useState("");

  /* Logout confirm modal */
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  /* Change password modal */
  const [showChangePw, setShowChangePw] = useState(false);
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [showPwCurrent, setShowPwCurrent] = useState(false);
  const [showPwNew, setShowPwNew] = useState(false);
  const [showPwConfirm, setShowPwConfirm] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  /* ── Effects ── */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (posDropRef.current && !posDropRef.current.contains(e.target as Node)) {
        setPosDropOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync pendingStatuses when applicants arrive / update
  useEffect(() => {
    setPendingStatuses((prev) => {
      const next = { ...prev };
      applicants.forEach((a) => {
        if (!(a.id in next)) next[a.id] = a.status;
      });
      return next;
    });
  }, [applicants]);

  /* ── Data Fetching ── */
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

  /* ── Auth ── */
  const handleLogin = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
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
    } finally {
      setAuthLoading(false);
    }
  };

  /* ── Status ── */
  const handleStatusSelect = (applicantId: number, newStatus: Status) => {
    setPendingStatuses((prev) => ({ ...prev, [applicantId]: newStatus }));
  };

  const handleStatusApply = (applicant: Applicant) => {
    const newStatus = pendingStatuses[applicant.id] ?? applicant.status;
    if (newStatus === applicant.status) return;
    if (FINALIZED_STATUSES.includes(applicant.status)) return;

    if (FINALIZED_STATUSES.includes(newStatus)) {
      setConfirmModal({ applicant, newStatus });
      setConfirmNotes("");
    } else {
      doUpdateStatus(applicant.id, newStatus, "");
    }
  };

  const doUpdateStatus = async (id: number, newStatus: Status, notes: string) => {
    setUpdating(id);
    setConfirmModal(null);
    try {
      const res = await fetch(`/api/admin/applicants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify({ status: newStatus, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplicants((prev) =>
        prev.map((a) =>
          a.id !== id
            ? a
            : {
                ...a,
                status: newStatus,
                notes: notes || a.notes,
                cv_url: data.cv_deleted ? null : a.cv_url,
                is_active: newStatus === "rejected_permanent" ? false : a.is_active,
              }
        )
      );
      setPendingStatuses((prev) => ({ ...prev, [id]: newStatus }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal memperbarui status.");
    } finally {
      setUpdating(null);
    }
  };

  /* ── Flag ── */
  const updateFlag = async (id: number, isActive: boolean) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/admin/applicants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-secret": secret },
        body: JSON.stringify({ is_active: isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, is_active: isActive } : a)));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal mengubah flag.");
    } finally {
      setUpdating(null);
    }
  };

  /* ── Change Password ── */
  const handleChangePassword = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess(false);
    if (pwNew.length < 8) { setPwError("Password baru minimal 8 karakter."); return; }
    if (pwNew !== pwConfirm) { setPwError("Konfirmasi password tidak cocok."); return; }
    setPwLoading(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPwSuccess(true);
      setSecret(pwNew);
      setPwCurrent(""); setPwNew(""); setPwConfirm("");
    } catch (e) {
      setPwError(e instanceof Error ? e.message : "Gagal mengubah password.");
    } finally {
      setPwLoading(false);
    }
  };

  /* ── Filtering ── */
  const allPositions = [...new Set(applicants.flatMap((a) => a.positions ?? []))].sort();

  const filtered = applicants.filter((a) => {
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (filterFlag === "active" && !a.is_active) return false;
    if (filterFlag === "inactive" && a.is_active) return false;
    if (selectedPositions.length > 0 && !(a.positions ?? []).some((p) => selectedPositions.includes(p))) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.positions ?? []).some((p) => p.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const counts = {
    all: applicants.length,
    pending: applicants.filter((a) => a.status === "pending").length,
    review: applicants.filter((a) => a.status === "review").length,
    accepted: applicants.filter((a) => a.status === "accepted").length,
    rejected: applicants.filter((a) => a.status === "rejected").length,
    rejected_permanent: applicants.filter((a) => a.status === "rejected_permanent").length,
  };

  /* ════════════════════════════════════════════════════════════
     LOGIN VIEW
  ════════════════════════════════════════════════════════════ */
  if (!authed) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8faff",
          padding: 20,
        }}
      >
        <div
          className="card-shadow"
          style={{
            background: "#fff",
            borderRadius: 20,
            padding: "48px 40px",
            width: "100%",
            maxWidth: 400,
            border: "1px solid #eef2ff",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 32, margin: "0 auto 16px" }} />
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", margin: "0 0 6px" }}>
              Admin Dashboard
            </h1>
            <p style={{ color: "#9ca3af", fontSize: 14, margin: 0 }}>
              Masukkan password admin untuk melanjutkan
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <label
              style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}
            >
              Password Admin
            </label>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <input
                className="input-field"
                type={showLoginPw ? "text" : "password"}
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="••••••••"
                required
                autoFocus
                style={{ width: "100%", paddingRight: 44, boxSizing: "border-box" }}
              />
              <button
                type="button"
                onClick={() => setShowLoginPw(!showLoginPw)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  color: "#9ca3af",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <EyeIcon visible={showLoginPw} />
              </button>
            </div>
            {authError && (
              <p style={{ color: "#dc2626", fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="btn-orange"
              disabled={authLoading}
              style={{ width: "100%", padding: "13px", opacity: authLoading ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              {authLoading && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.4)" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0110 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </svg>
              )}
              {authLoading ? "Memverifikasi..." : "Masuk"}
            </button>
          </form>
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Link
              href="/"
              style={{
                fontSize: 13,
                color: "#9ca3af",
                textDecoration: "none",
                fontWeight: 500,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24">
                <path
                  d="M19 12H5M12 19l-7-7 7-7"
                  stroke="#9ca3af"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════════════════════
     DASHBOARD VIEW
  ════════════════════════════════════════════════════════════ */
  return (
    <div style={{ minHeight: "100vh", background: "#f8faff" }}>
      {/* ── Header ── */}
      <header
        style={{
          background: "#fff",
          borderBottom: "1px solid #f0f0f0",
          padding: "0 16px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 56,
            flexWrap: "wrap",
            gap: 8,
            padding: "8px 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 24 }} />
            <span style={{ color: "#d1d5db" }}>|</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>Admin Rekrutmen</span>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => {
                setShowChangePw(true);
                setPwError("");
                setPwSuccess(false);
                setPwCurrent(""); setPwNew(""); setPwConfirm("");
              }}
              style={{
                background: "none",
                border: "1px solid #e5e7eb",
                borderRadius: 7,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 500,
                color: "#374151",
                cursor: "pointer",
              }}
            >
              Ganti Password
            </button>
            <button
              onClick={() => fetchApplicants(secret)}
              style={{
                background: "none",
                border: "1px solid #e5e7eb",
                borderRadius: 7,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 500,
                color: "#374151",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24">
                <path
                  d="M23 4v6h-6M1 20v-6h6"
                  stroke="#374151"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"
                  stroke="#374151"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Refresh
            </button>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              style={{
                background: "none",
                border: "1px solid #fecdd3",
                borderRadius: 7,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 500,
                color: "#dc2626",
                cursor: "pointer",
              }}
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "16px 12px 32px" }}>
        {/* ── Stats Cards ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {(["all", "pending", "review", "accepted", "rejected", "rejected_permanent"] as const).map((s) => {
            const cfg =
              s === "all"
                ? { label: "Total", color: "#1F58D2", bg: "#eef2ff", border: "#c7d2fe" }
                : STATUS_CONFIG[s];
            return (
              <div
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  background: filterStatus === s ? cfg.bg : "#fff",
                  border: `1.5px solid ${filterStatus === s ? cfg.border : "#e5e7eb"}`,
                  borderRadius: 10,
                  padding: "10px 12px",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 800, color: cfg.color }}>{counts[s]}</div>
                <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2, lineHeight: 1.3 }}>
                  {cfg.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Filter Bar ── */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 14,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {/* Search */}
          <input
            className="input-field"
            type="text"
            placeholder="Cari nama, email, posisi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              minWidth: 160,
              maxWidth: 240,
              padding: "7px 11px",
              fontSize: 13,
              flex: "1 1 160px",
            }}
          />

          {/* Position checkbox dropdown */}
          <div ref={posDropRef} className="admin-filter-extra" style={{ position: "relative" }}>
            <button
              onClick={() => setPosDropOpen(!posDropOpen)}
              style={{
                padding: "7px 11px",
                fontSize: 13,
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                background: selectedPositions.length > 0 ? "#eef2ff" : "#fff",
                color: selectedPositions.length > 0 ? "#1F58D2" : "#374151",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              {selectedPositions.length === 0 ? "Semua Posisi" : `Posisi (${selectedPositions.length})`}
              <svg width="11" height="11" fill="none" viewBox="0 0 24 24">
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {posDropOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 0,
                  zIndex: 60,
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 10,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  minWidth: 220,
                  maxHeight: 260,
                  overflowY: "auto",
                  padding: 6,
                }}
              >
                <div
                  onClick={() => setSelectedPositions([])}
                  style={{
                    padding: "6px 10px",
                    fontSize: 12,
                    cursor: "pointer",
                    borderRadius: 6,
                    background: selectedPositions.length === 0 ? "#eef2ff" : "transparent",
                    color: "#1F58D2",
                    fontWeight: 600,
                    marginBottom: 2,
                  }}
                >
                  Semua Posisi
                </div>
                {allPositions.map((pos) => (
                  <label
                    key={pos}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "5px 10px",
                      fontSize: 12,
                      cursor: "pointer",
                      borderRadius: 6,
                      color: "#374151",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPositions.includes(pos)}
                      onChange={(e) =>
                        setSelectedPositions((prev) =>
                          e.target.checked ? [...prev, pos] : prev.filter((p) => p !== pos)
                        )
                      }
                      style={{ cursor: "pointer", accentColor: "#1F58D2" }}
                    />
                    {pos}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Flag filter */}
          <select
            className="admin-filter-extra"
            value={filterFlag}
            onChange={(e) => setFilterFlag(e.target.value as "all" | "active" | "inactive")}
            style={{
              padding: "7px 11px",
              fontSize: 13,
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              background:
                filterFlag === "active"
                  ? "#dcfce7"
                  : filterFlag === "inactive"
                  ? "#fee2e2"
                  : "#fff",
              color:
                filterFlag === "active"
                  ? "#166534"
                  : filterFlag === "inactive"
                  ? "#991b1b"
                  : "#374151",
              cursor: "pointer",
              fontWeight: 500,
              outline: "none",
            }}
          >
            <option value="all">Semua Flag</option>
            <option value="active">Aktif</option>
            <option value="inactive">Tidak Aktif</option>
          </select>

          <span
            style={{
              fontSize: 12,
              color: "#9ca3af",
              marginLeft: "auto",
              whiteSpace: "nowrap",
            }}
          >
            {filtered.length} dari {applicants.length} pelamar
          </span>
        </div>

        {/* ── Applicant List ── */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
            Memuat data...
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#dc2626" }}>{error}</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
            Tidak ada data pelamar.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map((a) => {
              const cfg = STATUS_CONFIG[a.status];
              const isUpdating = updating === a.id;
              const isFinalized = FINALIZED_STATUSES.includes(a.status);
              const pendingStatus = pendingStatuses[a.id] ?? a.status;
              const pendingCfg = STATUS_CONFIG[pendingStatus];
              const hasChange = pendingStatus !== a.status;
              const cleanCvUrl = getCleanCvUrl(a.cv_url);

              return (
                <div
                  key={a.id}
                  className="card-shadow"
                  style={{
                    background: "#fff",
                    borderRadius: 12,
                    padding: "14px 16px",
                    border: "1px solid #eef2ff",
                    opacity: isUpdating ? 0.7 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  <div className="applicant-card-inner" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {/* ── Left: Info ── */}
                    <div className="applicant-card-left" style={{ minWidth: 0 }}>
                      {/* Name + Flag */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                          marginBottom: 3,
                          flexWrap: "wrap",
                        }}
                      >
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1a2e" }}>
                          {a.name}
                        </span>
                        <select
                          value={a.is_active ? "active" : "inactive"}
                          disabled={isUpdating || a.status === "rejected_permanent"}
                          onChange={(e) => updateFlag(a.id, e.target.value === "active")}
                          title={
                            a.status === "rejected_permanent"
                              ? "Flag dikunci (ditolak permanen)"
                              : ""
                          }
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: a.is_active ? "#166534" : "#991b1b",
                            background: a.is_active ? "#dcfce7" : "#fee2e2",
                            border: `1px solid ${a.is_active ? "#86efac" : "#fca5a5"}`,
                            borderRadius: 5,
                            padding: "2px 6px",
                            outline: "none",
                            cursor: a.status === "rejected_permanent" ? "not-allowed" : "pointer",
                            opacity: a.status === "rejected_permanent" ? 0.75 : 1,
                          }}
                        >
                          <option value="active">Aktif</option>
                          <option value="inactive">Tidak Aktif</option>
                        </select>
                      </div>

                      <p style={{ margin: "0 0 2px", fontSize: 12, color: "#6b7280" }}>
                        {a.email} · {a.phone}
                      </p>
                      <div className="applicant-card-positions" style={{ display: "flex", gap: 4, flexWrap: "wrap", margin: "0 0 5px" }}>
                        {(a.positions ?? []).map((p) => (
                          <span key={p} style={{ fontSize: 11, fontWeight: 600, color: "#1F58D2", background: "#eef2ff", border: "1px solid #c7d2fe", padding: "2px 7px", borderRadius: 5 }}>
                            {p}
                          </span>
                        ))}
                      </div>
                      {a.motivation && (
                        <p
                          className="applicant-card-motivation"
                          style={{
                            margin: 0,
                            fontSize: 12,
                            color: "#374151",
                            lineHeight: 1.5,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {a.motivation}
                        </p>
                      )}
                      {a.notes && (
                        <p
                          className="applicant-card-notes"
                          style={{
                            margin: "4px 0 0",
                            fontSize: 11,
                            color: "#6b7280",
                            fontStyle: "italic",
                            lineHeight: 1.4,
                          }}
                        >
                          Ket: {a.notes}
                        </p>
                      )}
                    </div>

                    {/* ── Right: Links + Status + Actions ── */}
                    <div
                      className="applicant-card-right"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 7,
                        alignItems: "flex-end",
                        flexShrink: 0,
                      }}
                    >
                      {/* Status badge */}
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: cfg.color,
                          background: cfg.bg,
                          border: `1px solid ${cfg.border}`,
                          padding: "3px 9px",
                          borderRadius: 100,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {cfg.label}
                      </span>

                      {/* Links */}
                      <div
                        className="applicant-card-links"
                        style={{
                          display: "flex",
                          gap: 5,
                          flexWrap: "wrap",
                          justifyContent: "flex-end",
                        }}
                      >
                        {a.portfolio_url && (
                          <a
                            href={a.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 11,
                              color: "#1F58D2",
                              textDecoration: "none",
                              fontWeight: 500,
                              background: "#eef2ff",
                              padding: "3px 8px",
                              borderRadius: 5,
                            }}
                          >
                            Portfolio ↗
                          </a>
                        )}
                        {cleanCvUrl ? (
                          <a
                            href={cleanCvUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 11,
                              color: "#EF7E30",
                              textDecoration: "none",
                              fontWeight: 500,
                              background: "#fff7ed",
                              padding: "3px 8px",
                              borderRadius: 5,
                            }}
                          >
                            CV PDF ↗
                          </a>
                        ) : (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#9ca3af",
                              background: "#f3f4f6",
                              padding: "3px 8px",
                              borderRadius: 5,
                            }}
                          >
                            CV dihapus
                          </span>
                        )}
                        {a.social_links &&
                          Object.entries(a.social_links)
                            .filter(([, v]) => v)
                            .map(([k, v]) => (
                              <a
                                key={k}
                                href={v}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: 11,
                                  color: "#374151",
                                  textDecoration: "none",
                                  fontWeight: 500,
                                  background: "#f3f4f6",
                                  padding: "3px 8px",
                                  borderRadius: 5,
                                  textTransform: "capitalize",
                                }}
                              >
                                {k} ↗
                              </a>
                            ))}
                      </div>

                      {/* Status selector */}
                      <div className="applicant-card-actions" style={{ display: "flex", gap: 5, alignItems: "center" }}>
                        {isFinalized ? (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#9ca3af",
                              display: "flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <svg width="11" height="11" fill="none" viewBox="0 0 24 24">
                              <rect x="3" y="11" width="18" height="11" rx="2" stroke="#9ca3af" strokeWidth="2" />
                              <path
                                d="M7 11V7a5 5 0 0110 0v4"
                                stroke="#9ca3af"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
                            Status dikunci
                          </span>
                        ) : (
                          <>
                            <select
                              value={pendingStatus}
                              disabled={isUpdating}
                              onChange={(e) => handleStatusSelect(a.id, e.target.value as Status)}
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: pendingCfg.color,
                                background: pendingCfg.bg,
                                border: `1px solid ${pendingCfg.border}`,
                                borderRadius: 6,
                                padding: "4px 7px",
                                cursor: "pointer",
                                outline: "none",
                                appearance: "none",
                              }}
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_CONFIG[s].label}
                                </option>
                              ))}
                            </select>
                            {hasChange && (
                              <button
                                onClick={() => handleStatusApply(a)}
                                disabled={isUpdating}
                                style={{
                                  padding: "4px 9px",
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  color: "#fff",
                                  background:
                                    pendingStatus === "accepted"
                                      ? "#16a34a"
                                      : pendingStatus === "rejected"
                                      ? "#dc2626"
                                      : pendingStatus === "rejected_permanent"
                                      ? "#7c3aed"
                                      : pendingStatus === "review"
                                      ? "#2563eb"
                                      : "#d97706",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                Ubah
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      <span style={{ fontSize: 10, color: "#9ca3af" }}>
                        {new Date(a.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════
          CONFIRM STATUS MODAL
      ════════════════════════════════════════════════════════ */}
      {confirmModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              padding: "28px 24px",
              maxWidth: 440,
              width: "100%",
            }}
          >
            {/* Icon */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: STATUS_CONFIG[confirmModal.newStatus].bg,
                border: `2px solid ${STATUS_CONFIG[confirmModal.newStatus].border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              {confirmModal.newStatus === "accepted" ? (
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="#166534"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M18 6L6 18M6 6l12 12"
                    stroke={STATUS_CONFIG[confirmModal.newStatus].color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>

            <h3
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "#1a1a2e",
                margin: "0 0 8px",
                textAlign: "center",
              }}
            >
              Ubah Status ke &ldquo;{STATUS_CONFIG[confirmModal.newStatus].label}&rdquo;?
            </h3>

            <p
              style={{
                color: "#6b7280",
                fontSize: 13,
                lineHeight: 1.6,
                margin: "0 0 4px",
                textAlign: "center",
              }}
            >
              Status{" "}
              <strong>{confirmModal.applicant.name}</strong> akan diubah menjadi{" "}
              <strong style={{ color: STATUS_CONFIG[confirmModal.newStatus].color }}>
                {STATUS_CONFIG[confirmModal.newStatus].label}
              </strong>
              .
            </p>

            {confirmModal.newStatus === "rejected_permanent" && confirmModal.applicant.cv_url && (
              <p
                style={{
                  color: "#dc2626",
                  fontSize: 12,
                  margin: "4px 0 0",
                  textAlign: "center",
                  fontWeight: 500,
                }}
              >
                File CV akan dihapus permanen dari server Uploadcare.
              </p>
            )}

            {/* Lock warning */}
            <div
              style={{
                background: "#fef9c3",
                border: "1px solid #fde047",
                borderRadius: 8,
                padding: "8px 12px",
                margin: "12px 0",
                fontSize: 12,
                color: "#854d0e",
              }}
            >
              Setelah diubah, status <strong>tidak dapat diubah lagi</strong>.
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 5,
                }}
              >
                Keterangan Tambahan{" "}
                <span style={{ fontWeight: 400, color: "#9ca3af" }}>(opsional)</span>
              </label>
              <textarea
                value={confirmNotes}
                onChange={(e) => setConfirmNotes(e.target.value)}
                placeholder={
                  confirmModal.newStatus === "accepted"
                    ? "Catatan penerimaan..."
                    : confirmModal.newStatus === "rejected"
                    ? "Alasan penolakan..."
                    : "Alasan penolakan permanen..."
                }
                rows={3}
                style={{
                  width: "100%",
                  padding: "9px 11px",
                  fontSize: 13,
                  border: "1.5px solid #e5e7eb",
                  borderRadius: 8,
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  lineHeight: 1.5,
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => {
                  setConfirmModal(null);
                  setPendingStatuses((prev) => ({
                    ...prev,
                    [confirmModal!.applicant.id]: confirmModal!.applicant.status,
                  }));
                }}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 9,
                  border: "1.5px solid #e5e7eb",
                  background: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                onClick={() =>
                  doUpdateStatus(confirmModal.applicant.id, confirmModal.newStatus, confirmNotes)
                }
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 9,
                  border: "none",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "#fff",
                  background:
                    confirmModal.newStatus === "accepted"
                      ? "#16a34a"
                      : confirmModal.newStatus === "rejected"
                      ? "#dc2626"
                      : "#7c3aed",
                }}
              >
                Ya, Ubah Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          LOGOUT CONFIRM MODAL
      ════════════════════════════════════════════════════════ */}
      {showLogoutConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              padding: "28px 24px",
              maxWidth: 360,
              width: "100%",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "#fee2e2",
                border: "2px solid #fca5a5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                <path
                  d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                  stroke="#dc2626"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "#1a1a2e",
                margin: "0 0 8px",
                textAlign: "center",
              }}
            >
              Keluar dari Dashboard?
            </h3>
            <p
              style={{
                color: "#6b7280",
                fontSize: 13,
                lineHeight: 1.6,
                margin: "0 0 20px",
                textAlign: "center",
              }}
            >
              Sesi admin akan diakhiri dan Anda perlu login kembali.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 9,
                  border: "1.5px solid #e5e7eb",
                  background: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                Batal
              </button>
              <button
                onClick={() => { setShowLogoutConfirm(false); setAuthed(false); setSecret(""); }}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: 9,
                  border: "none",
                  background: "#dc2626",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          CHANGE PASSWORD MODAL
      ════════════════════════════════════════════════════════ */}
      {showChangePw && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 18,
              padding: "28px 24px",
              maxWidth: 400,
              width: "100%",
            }}
          >
            <h3
              style={{ fontSize: 17, fontWeight: 800, color: "#1a1a2e", margin: "0 0 20px" }}
            >
              Ganti Password
            </h3>

            {pwSuccess ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <svg
                  width="48"
                  height="48"
                  fill="none"
                  viewBox="0 0 24 24"
                  style={{ margin: "0 auto 12px", display: "block" }}
                >
                  <circle cx="12" cy="12" r="10" fill="#dcfce7" />
                  <path
                    d="M8 12l3 3 5-5"
                    stroke="#16a34a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p style={{ color: "#166534", fontWeight: 700, fontSize: 15, margin: "0 0 16px" }}>
                  Password berhasil diubah!
                </p>
                <button
                  onClick={() => { setShowChangePw(false); setPwSuccess(false); }}
                  className="btn-blue"
                  style={{ padding: "10px 28px" }}
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleChangePassword}>
                {/* Current password */}
                {[
                  {
                    label: "Password Saat Ini",
                    value: pwCurrent,
                    set: setPwCurrent,
                    show: showPwCurrent,
                    setShow: setShowPwCurrent,
                    placeholder: "••••••••",
                  },
                  {
                    label: "Password Baru",
                    value: pwNew,
                    set: setPwNew,
                    show: showPwNew,
                    setShow: setShowPwNew,
                    placeholder: "Min. 8 karakter",
                  },
                  {
                    label: "Konfirmasi Password Baru",
                    value: pwConfirm,
                    set: setPwConfirm,
                    show: showPwConfirm,
                    setShow: setShowPwConfirm,
                    placeholder: "Ulangi password baru",
                  },
                ].map(({ label, value, set, show, setShow, placeholder }) => (
                  <div key={label} style={{ marginBottom: 14 }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#374151",
                        marginBottom: 5,
                      }}
                    >
                      {label}
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        className="input-field"
                        type={show ? "text" : "password"}
                        value={value}
                        onChange={(e) => set(e.target.value)}
                        placeholder={placeholder}
                        required
                        style={{ width: "100%", paddingRight: 40, boxSizing: "border-box" }}
                      />
                      <button
                        type="button"
                        onClick={() => setShow(!show)}
                        style={{
                          position: "absolute",
                          right: 10,
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 4,
                          color: "#9ca3af",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <EyeIcon visible={show} />
                      </button>
                    </div>
                  </div>
                ))}

                {pwError && (
                  <p style={{ color: "#dc2626", fontSize: 13, margin: "0 0 12px" }}>{pwError}</p>
                )}

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => setShowChangePw(false)}
                    style={{
                      flex: 1,
                      padding: "11px",
                      borderRadius: 9,
                      border: "1.5px solid #e5e7eb",
                      background: "#fff",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#374151",
                      cursor: "pointer",
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={pwLoading}
                    className="btn-blue"
                    style={{ flex: 1, padding: "11px", opacity: pwLoading ? 0.7 : 1 }}
                  >
                    {pwLoading ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
