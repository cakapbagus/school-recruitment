"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const POSITION_GROUPS = [
  {
    label: "Mentor Teknis",
    positions: ["Mentor Frontend", "Mentor Backend", "Mentor Fullstack", "Mentor IoT & Robotika", "Mentor Multimedia & Desain"],
  },
  {
    label: "Mentor Akademik",
    positions: ["Mentor Matematika", "Mentor Pendidikan Agama Islam", "Mentor Bahasa Indonesia", "Mentor Bahasa Inggris", "Mentor IPA", "Mentor Olahraga"],
  },
  {
    label: "Non-Akademik",
    positions: ["Content Creator", "Marketing", "Finance", "Admin Dapodik / TU", "Kesiswaan / BK", "Musyrif"],
  },
  {
    label: "Support",
    positions: ["Penjaga Mart", "Juru Masak", "Helper Masak", "Cleaning Service"],
  },
  {
    label: "Magang / Internship",
    positions: ["Marketing Internship", "Content Creator Internship", "Social Media Internship", "Business Development Internship"],
  },
];

const ALL_POSITIONS = POSITION_GROUPS.flatMap((g) => g.positions);

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

async function uploadToCloudinary(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) throw new Error("Cloudinary tidak dikonfigurasi.");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message || "Gagal mengupload file. Silakan coba lagi.");
  }

  const data = await res.json();
  return data.secure_url as string;
}

function RegisterForm() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    motivation: "",
    portfolio_url: "",
  });

  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);
  const [positionError, setPositionError] = useState("");

  const [socialLinks, setSocialLinks] = useState({
    instagram: "",
    x: "",
    facebook: "",
    youtube: "",
    threads: "",
    linkedin: "",
    tiktok: "",
  });

  const [status, setStatus] = useState<"idle" | "uploading" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const pos = searchParams.get("position");
    if (pos && ALL_POSITIONS.includes(pos)) {
      setSelectedPositions([pos]);
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSocialChange = (platform: keyof typeof socialLinks, value: string) => {
    const prefixed = value && !value.match(/^https?:\/\//) ? "https://" + value : value;
    setSocialLinks((s) => ({ ...s, [platform]: prefixed }));
  };

  const validateAndSetFile = (file: File) => {
    setCvError("");
    if (file.type !== "application/pdf") {
      setCvError("Hanya file PDF yang diperbolehkan.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setCvError("Ukuran file maksimal 10 MB.");
      return;
    }
    setCvFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const removeFile = () => {
    setCvFile(null);
    setCvError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedPositions.length === 0) {
      setPositionError("Pilih minimal satu posisi yang dilamar.");
      return;
    }
    if (!cvFile) {
      setCvError("File CV wajib diupload.");
      return;
    }

    setPositionError("");
    setMessage("");

    try {
      // Step 1: Cek ketersediaan email sebelum upload CV
      setStatus("submitting");
      const checkRes = await fetch(`/api/check-email?email=${encodeURIComponent(form.email)}`);
      const checkData = await checkRes.json();
      if (!checkRes.ok || !checkData.available) {
        setStatus("error");
        setMessage("Email ini sudah pernah mendaftar. Setiap pelamar hanya dapat mendaftar satu kali.");
        return;
      }

      // Step 2: Upload CV ke Uploadcare
      setStatus("uploading");
      const cvUrl = await uploadToCloudinary(cvFile);

      // Step 3: Submit form ke API
      setStatus("submitting");
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, positions: selectedPositions, cv_url: cvUrl, social_links: socialLinks }),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage(data.message);
        setForm({ name: "", email: "", phone: "", motivation: "", portfolio_url: "" });
        setSelectedPositions([]);
        setSocialLinks({ instagram: "", x: "", facebook: "", youtube: "", threads: "", linkedin: "", tiktok: "" });
        setCvFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        setStatus("error");
        setMessage(data.error || "Terjadi kesalahan. Silakan coba lagi.");
      }
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi.");
    }
  };

  const isLoading = status === "uploading" || status === "submitting";

  return (
    <main style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "#f8faff" }}>
      {/* Navbar */}
      <nav
        style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <div
          style={{
            maxWidth: 1200, margin: "0 auto", padding: "0 24px",
            display: "flex", alignItems: "center", justifyContent: "space-between", height: 68,
          }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 32 }} />
          </Link>
          <Link href="/" style={{ fontSize: 14, color: "#6b7280", textDecoration: "none", fontWeight: 500 }}>
            ← Kembali ke Beranda
          </Link>
        </div>
      </nav>

      {/* Hero mini */}
      <div
        className="gradient-hero"
        style={{ padding: "56px 24px 48px", textAlign: "center", position: "relative", overflow: "hidden" }}
      >
        <div
          style={{
            position: "absolute", top: -60, right: -60,
            width: 300, height: 300, borderRadius: "50%",
            background: "rgba(239,126,48,0.12)", filter: "blur(50px)",
          }}
        />
        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.15)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              padding: "5px 16px",
              borderRadius: 100,
              marginBottom: 16,
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            Formulir Pendaftaran
          </div>
          <h1 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, color: "#fff", margin: "0 0 12px", letterSpacing: "-0.5px" }}>
            Daftarkan Diri Anda
          </h1>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 16, margin: 0 }}>
            Lengkapi formulir berikut dan data Anda akan kami simpan.
          </p>
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "48px 24px 80px" }}>
        <div
          className="card-shadow"
          style={{
            background: "#ffffff",
            borderRadius: 24,
            padding: "48px",
            width: "100%",
            maxWidth: 640,
            border: "1px solid #eef2ff",
          }}
        >
          {status === "success" ? (
            <div style={{ textAlign: "center", padding: "24px 0" }}>
              <div
                style={{
                  width: 72, height: 72, borderRadius: "50%",
                  background: "linear-gradient(135deg,#EF7E30,#FF9D2D)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 24px",
                }}
              >
                <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
                  <path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "#1a1a2e", margin: "0 0 12px" }}>
                Pendaftaran Berhasil!
              </h2>
              <p style={{ color: "#6b7280", fontSize: 16, lineHeight: 1.65, margin: "0 0 32px" }}>{message}</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => setStatus("idle")}
                  className="btn-orange"
                  style={{ padding: "12px 28px", fontSize: 14 }}
                >
                  Daftar Posisi Lain
                </button>
                <Link href="/" className="btn-blue" style={{ padding: "12px 28px", fontSize: 14 }}>
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", margin: "0 0 6px" }}>
                Informasi Pendaftaran
              </h2>
              <p style={{ color: "#9ca3af", fontSize: 14, margin: "0 0 36px" }}>
                Semua field bertanda <span style={{ color: "#EF7E30" }}>*</span> wajib diisi.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                {/* Nama */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Nama Lengkap <span style={{ color: "#EF7E30" }}>*</span>
                  </label>
                  <input
                    className="input-field"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap Anda"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Email <span style={{ color: "#EF7E30" }}>*</span>
                  </label>
                  <input
                    className="input-field"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    required
                  />
                </div>

                {/* Telepon */}
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Nomor Telepon (WhatsApp) <span style={{ color: "#EF7E30" }}>*</span>
                  </label>
                  <input
                    className="input-field"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08xx-xxxx-xxxx"
                    required
                  />
                </div>

                {/* Posisi */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Posisi yang Dilamar <span style={{ color: "#EF7E30" }}>*</span>
                    <span style={{ fontWeight: 400, color: "#9ca3af", marginLeft: 6 }}>
                      (bisa pilih lebih dari satu)
                    </span>
                  </label>

                  {selectedPositions.length > 0 && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                      {selectedPositions.map((p) => (
                        <span
                          key={p}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            fontSize: 12, fontWeight: 600, color: "#1F58D2",
                            background: "#eef2ff", border: "1px solid #c7d2fe",
                            padding: "4px 10px", borderRadius: 6,
                          }}
                        >
                          {p}
                          <button
                            type="button"
                            onClick={() => setSelectedPositions((prev) => prev.filter((x) => x !== p))}
                            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#6b7280", display: "flex", alignItems: "center", lineHeight: 1 }}
                          >
                            <svg width="12" height="12" fill="none" viewBox="0 0 24 24">
                              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      border: `1.5px solid ${positionError ? "#fca5a5" : "#e5e7eb"}`,
                      borderRadius: 12,
                      overflow: "hidden",
                      background: positionError ? "#fff1f2" : "#fff",
                    }}
                  >
                    {POSITION_GROUPS.map((group, gi) => (
                      <div key={group.label}>
                        {gi > 0 && <div style={{ height: 1, background: "#f3f4f6" }} />}
                        <div style={{ padding: "8px 14px 4px", fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" }}>
                          {group.label}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "0 6px 8px" }}>
                          {group.positions.map((pos) => {
                            const checked = selectedPositions.includes(pos);
                            return (
                              <label
                                key={pos}
                                style={{
                                  display: "flex", alignItems: "center", gap: 8,
                                  padding: "6px 8px", borderRadius: 7, cursor: "pointer",
                                  background: checked ? "#eef2ff" : "transparent",
                                  transition: "background 0.1s",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    setPositionError("");
                                    setSelectedPositions((prev) =>
                                      e.target.checked ? [...prev, pos] : prev.filter((x) => x !== pos)
                                    );
                                  }}
                                  style={{ cursor: "pointer", accentColor: "#1F58D2", width: 14, height: 14, flexShrink: 0 }}
                                />
                                <span style={{ fontSize: 13, color: checked ? "#1F58D2" : "#374151", fontWeight: checked ? 600 : 400 }}>
                                  {pos}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {positionError && (
                    <p style={{ margin: "6px 0 0", fontSize: 13, color: "#dc2626", fontWeight: 500 }}>
                      {positionError}
                    </p>
                  )}
                </div>

                {/* Upload CV PDF */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Upload CV (PDF) <span style={{ color: "#EF7E30" }}>*</span>
                    <span style={{ fontWeight: 400, color: "#9ca3af", marginLeft: 6 }}>maks. 10 MB</span>
                  </label>

                  {!cvFile ? (
                    <div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        border: `2px dashed ${isDragging ? "#1F58D2" : cvError ? "#fca5a5" : "#d1d5db"}`,
                        borderRadius: 12,
                        padding: "32px 20px",
                        textAlign: "center",
                        cursor: "pointer",
                        background: isDragging ? "#eef2ff" : cvError ? "#fff1f2" : "#fafafa",
                        transition: "all 0.2s",
                      }}
                    >
                      <div style={{ marginBottom: 10 }}>
                        <svg width="36" height="36" fill="none" viewBox="0 0 24 24" style={{ margin: "0 auto", display: "block" }}>
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                            stroke={isDragging ? "#1F58D2" : "#9ca3af"} strokeWidth="2" strokeLinejoin="round" />
                          <path d="M14 2v6h6M12 12v6M9 15l3-3 3 3"
                            stroke={isDragging ? "#1F58D2" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: isDragging ? "#1F58D2" : "#374151" }}>
                        Drag & drop file PDF di sini
                      </p>
                      <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                        atau <span style={{ color: "#1F58D2", fontWeight: 600 }}>klik untuk memilih file</span>
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        style={{ display: "none" }}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        border: "1.5px solid #bbf7d0",
                        borderRadius: 12,
                        padding: "14px 16px",
                        background: "#f0fdf4",
                      }}
                    >
                      <div
                        style={{
                          width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                          background: "#dcfce7",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                            stroke="#16a34a" strokeWidth="2" strokeLinejoin="round" />
                          <path d="M14 2v6h6" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#15803d", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {cvFile.name}
                        </p>
                        <p style={{ margin: 0, fontSize: 12, color: "#4ade80" }}>{formatSize(cvFile.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        style={{
                          flexShrink: 0, background: "none", border: "none",
                          cursor: "pointer", padding: 4, color: "#6b7280",
                          borderRadius: 6, lineHeight: 1,
                        }}
                        title="Hapus file"
                      >
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                          <path d="M18 6L6 18M6 6l12 12" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {cvError && (
                    <p style={{ margin: "6px 0 0", fontSize: 13, color: "#dc2626", fontWeight: 500 }}>
                      {cvError}
                    </p>
                  )}
                </div>

                {/* Portfolio URL */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                  Link Portfolio / GitHub
                  </label>
                  <input
                  className="input-field"
                  type="text"
                  name="portfolio_url"
                  value={form.portfolio_url}
                  onChange={(e) => {
                    let url = e.target.value.trim();
                    if (url && !url.match(/^https?:\/\//)) {
                    url = "https://" + url;
                    }
                    setForm((f) => ({ ...f, portfolio_url: url }));
                  }}
                  placeholder="drive.google.com/... atau github.com/..."
                  />
                </div>

                {/* Media Sosial */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 4 }}>
                    Akun Media Sosial
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {(
                      [
                        { key: "instagram", label: "Instagram", placeholder: "instagram.com/username", color: "#e1306c" },
                        { key: "x",         label: "X / Twitter", placeholder: "x.com/username",       color: "#000000" },
                        { key: "facebook",  label: "Facebook",  placeholder: "facebook.com/username",  color: "#1877f2" },
                        { key: "youtube",   label: "YouTube",   placeholder: "youtube.com/@channel",   color: "#ff0000" },
                        { key: "threads",   label: "Threads",   placeholder: "threads.net/@username",  color: "#101010" },
                        { key: "linkedin",  label: "LinkedIn",  placeholder: "linkedin.com/in/username", color: "#0a66c2" },
                        { key: "tiktok",    label: "TikTok",    placeholder: "tiktok.com/@username",   color: "#010101" },
                      ] as { key: keyof typeof socialLinks; label: string; placeholder: string; color: string }[]
                    ).map(({ key, label, placeholder, color }) => (
                      <div key={key}>
                        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />
                          {label}
                        </label>
                        <input
                          className="input-field"
                          type="text"
                          value={socialLinks[key]}
                          onChange={(e) => handleSocialChange(key, e.target.value.trim())}
                          placeholder={placeholder}
                          style={{ padding: "10px 14px", fontSize: 13 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Motivasi */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                    Motivasi
                  </label>
                  <textarea
                    className="input-field"
                    name="motivation"
                    value={form.motivation}
                    onChange={handleChange}
                    placeholder="Ceritakan mengapa Anda ingin bergabung dengan Kodein..."
                    rows={4}
                    style={{ resize: "vertical", minHeight: 110 }}
                  />
                </div>
              </div>

              {status === "error" && (
                <div
                  style={{
                    background: "#fff1f2",
                    border: "1px solid #fecdd3",
                    borderRadius: 10,
                    padding: "12px 16px",
                    marginBottom: 20,
                    color: "#be123c",
                    fontSize: 14,
                    fontWeight: 500,
                  }}
                >
                  {message}
                </div>
              )}

              {/* Progress step saat loading */}
              {isLoading && (
                <div
                  style={{
                    background: "#eef2ff",
                    border: "1px solid #c7d2fe",
                    borderRadius: 10,
                    padding: "12px 16px",
                    marginBottom: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 14,
                    color: "#1F58D2",
                    fontWeight: 500,
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 1s linear infinite", flexShrink: 0 }}>
                    <circle cx="12" cy="12" r="10" stroke="rgba(31,88,210,0.2)" strokeWidth="3" />
                    <path d="M12 2a10 10 0 0110 10" stroke="#1F58D2" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  {status === "uploading" ? "Mengupload CV ke server..." : "Menyimpan data pendaftaran..."}
                </div>
              )}

              <button
                type="submit"
                className="btn-orange"
                disabled={isLoading}
                style={{ width: "100%", padding: "15px", fontSize: 16 }}
              >
                {isLoading ? "Memproses..." : "Kirim Pendaftaran"}
              </button>

              <p style={{ textAlign: "center", color: "#9ca3af", fontSize: 13, marginTop: 16 }}>
                Dengan mendaftar, Anda menyetujui kami menyimpan data Anda untuk keperluan rekrutmen.
              </p>
            </form>
          )}
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
