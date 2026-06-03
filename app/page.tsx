import Link from "next/link";
import Navbar from "@/components/Navbar";

const positions = [
  // ── Mentor Teknis ──────────────────────────────────────────────
  {
    title: "Mentor Frontend",
    type: "Full-time",
    desc: "Membimbing siswa membangun antarmuka web yang responsif dan modern, mencakup aspek UI/UX.",
    tags: ["React", "JavaScript", "Figma", "UI/UX", "HTML", "CSS"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect x="3" y="3" width="18" height="18" rx="3" stroke="#EF7E30" strokeWidth="2" />
        <path d="M8 12l3 3 5-5" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Backend",
    type: "Full-time",
    desc: "Membimbing siswa merancang API, database, dan infrastruktur server yang handal dan skalabel.",
    tags: ["Node.js", "PostgreSQL", "SQL", "REST API", "Docker", "CI/CD"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M4 6h16M4 12h16M4 18h7" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="18" r="3" stroke="#1F58D2" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "Mentor Fullstack",
    type: "Full-time",
    desc: "Membimbing siswa menguasai pengembangan web dari sisi frontend hingga backend secara menyeluruh.",
    tags: ["React", "Node.js", "PostgreSQL", "DevOps", "UI/UX", "Figma", "SQL", "Docker", "CI/CD", "HTML", "CSS", "JavaScript"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M5 12h14M12 5l7 7-7 7" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mentor IoT & Robotika",
    type: "Full-time",
    desc: "Membimbing siswa dalam pengembangan perangkat IoT dan proyek robotika berbasis mikrokontroler.",
    tags: ["Arduino", "Sensor", "Python", "C++", "Prototyping", "Hardware", "Programming", "Electronics", "Networking"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect x="7" y="7" width="10" height="10" rx="2" stroke="#1F58D2" strokeWidth="2" />
        <path d="M7 12H3M21 12h-4M12 7V3M12 21v-4" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Multimedia & Desain",
    type: "Full-time",
    desc: "Membimbing siswa dalam produksi konten digital: video, desain grafis, fotografi, dan animasi.",
    tags: ["Adobe Family", "Video Editing", "Graphic Design", "Animation", "Content Creation"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect x="2" y="6" width="20" height="12" rx="2" stroke="#EF7E30" strokeWidth="2" />
        <path d="M10 9.5l5 2.5-5 2.5V9.5z" stroke="#EF7E30" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  // ── Mentor Akademik ──────────────────────────────────────────────
  {
    title: "Mentor Matematika",
    type: "Full-time",
    desc: "Mengajar dan membimbing siswa dalam mata pelajaran Matematika sesuai kurikulum yang berlaku.",
    tags: ["Matematika", "Kurikulum Merdeka", "Analitik", "Problem Solving"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M12 14l9-5-9-5-9 5 9 5z" stroke="#1F58D2" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 14v7M5 9.5v5l7 3.5 7-3.5v-5" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Pendidikan Agama Islam",
    type: "Full-time",
    desc: "Mengajar Pendidikan Agama Islam dan membangun karakter siswa berlandaskan nilai-nilai Islam.",
    tags: ["PAI", "Akhlak", "Karakter", "Kurikulum Merdeka", "Sunnah", "Fiqh"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M12 2a10 10 0 100 20A10 10 0 0012 2z" stroke="#EF7E30" strokeWidth="2" />
        <path d="M12 6v6l4 2" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Bahasa Indonesia",
    type: "Full-time",
    desc: "Mengajar Bahasa Indonesia mencakup keterampilan membaca, menulis, berbicara, dan menyimak.",
    tags: ["Bahasa Indonesia", "Literasi", "Menulis", "Kurikulum Merdeka", "LBI"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Bahasa Inggris",
    type: "Full-time",
    desc: "Mengajar Bahasa Inggris dengan pendekatan komunikatif untuk mempersiapkan siswa di era global.",
    tags: ["English", "Communication", "LBE", "Kurikulum Merdeka", "Contextual Grammar"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="#EF7E30" strokeWidth="2" />
        <path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" stroke="#EF7E30" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "Mentor IPA",
    type: "Full-time",
    desc: "Mengajar Ilmu Pengetahuan Alam dengan pendekatan saintifik dan praktikum berbasis projek.",
    tags: ["IPA", "Sains", "Praktikum", "Kurikulum Merdeka", "Fisika"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M9 3h6M9 3v5l-5 9a1 1 0 00.9 1.5h14.2A1 1 0 0020 17l-5-9V3" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mentor Olahraga",
    type: "Full-time",
    desc: "Mengajar PJOK dan membimbing siswa dalam aktivitas fisik, kesehatan, dan olahraga berprestasi.",
    tags: ["PJOK", "Kesehatan", "Olahraga", "Kurikulum Merdeka"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="#EF7E30" strokeWidth="2" />
        <path d="M4.9 4.9l14.2 14.2M4.9 19.1L19.1 4.9" stroke="#EF7E30" strokeWidth="2" />
      </svg>
    ),
  },
  // ── Non-Akademik & Operasional ─────────────────────────────────
  {
    title: "Content Creator",
    type: "Part-time",
    desc: "Menghasilkan konten edukatif dan menarik untuk media sosial serta platform digital Kodein.",
    tags: ["Copywriting", "Video Editing", "Social Media", "Canva"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M15 10l4.55-2.27A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="3" y="8" width="12" height="8" rx="2" stroke="#1F58D2" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "Marketing",
    type: "Full-time",
    desc: "Merancang dan menjalankan strategi pemasaran untuk meningkatkan brand awareness dan penerimaan siswa.",
    tags: ["Digital Marketing", "Branding", "SEO", "Ads"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="17 6 23 6 23 12" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Finance",
    type: "Full-time",
    desc: "Mengelola keuangan sekolah, laporan anggaran, pembayaran SPP, dan administrasi keuangan lainnya.",
    tags: ["Akuntansi", "Laporan Keuangan", "Excel", "Budgeting"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <rect x="2" y="5" width="20" height="14" rx="2" stroke="#1F58D2" strokeWidth="2" />
        <path d="M2 10h20" stroke="#1F58D2" strokeWidth="2" />
        <path d="M6 15h4" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Admin Dapodik / TU",
    type: "Full-time",
    desc: "Mengelola administrasi sekolah, data siswa di Dapodik, serta urusan tata usaha dan kearsipan.",
    tags: ["Dapodik", "Administrasi", "Microsoft Office", "Kearsipan"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="#EF7E30" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Kesiswaan / BK",
    type: "Full-time",
    desc: "Mengelola kegiatan kesiswaan, bimbingan konseling, dan pengembangan karakter siswa.",
    tags: ["BK", "Kesiswaan", "Konseling", "Pengembangan Diri"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" stroke="#1F58D2" strokeWidth="2" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Musyrif",
    type: "Full-time",
    desc: "Mendampingi dan membimbing siswa dalam kehidupan asrama, pembinaan akhlak, dan kegiatan keagamaan.",
    tags: ["Pembinaan", "Asrama", "Akhlak", "Keagamaan"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" stroke="#1F58D2" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 22V12h6v10" stroke="#1F58D2" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
  },
  // ── Support & Sarana ───────────────────────────────────────────
  {
    title: "Penjaga Mart",
    type: "Full-time",
    desc: "Melayani transaksi dan mengelola stok barang di koperasi / mini mart sekolah.",
    tags: ["Kasir", "Stok Barang", "Pelayanan"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#EF7E30" strokeWidth="2" strokeLinejoin="round" />
        <path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Juru Masak",
    type: "Full-time",
    desc: "Mempersiapkan dan menyajikan makanan bergizi bagi siswa dan staf sesuai standar kebersihan.",
    tags: ["Memasak", "Sanitasi", "Menu Planning", "Food Safety"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" stroke="#1F58D2" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 2v6M10 2v6M14 2v6" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Helper Masak",
    type: "Full-time",
    desc: "Membantu proses persiapan bahan makanan, kebersihan dapur, dan pendistribusian makanan.",
    tags: ["Dapur", "Kebersihan", "Persiapan Bahan", "Tim Kerja"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M3 11l19-9-9 19-2-8-8-2z" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Cleaning Service",
    type: "Full-time",
    desc: "Menjaga kebersihan dan kerapian seluruh area sekolah agar tercipta lingkungan belajar yang nyaman.",
    tags: ["Kebersihan", "Sanitasi", "Perawatan Gedung", "Kesehatan Lingkungan"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M3 21h18M5 21V7l7-4 7 4v14" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="14" width="6" height="7" stroke="#1F58D2" strokeWidth="2" />
      </svg>
    ),
  },
  // ── Magang / Internship ────────────────────────────────────────
  {
    title: "Marketing Internship",
    type: "Internship",
    desc: "Kesempatan magang untuk mengembangkan strategi pemasaran digital dan campaign awareness Kodein.",
    tags: ["Digital Marketing", "Social Media", "SEO", "Analytics"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="17 6 23 6 23 12" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Content Creator Internship",
    type: "Internship",
    desc: "Buat konten edukatif dan engaging untuk media sosial, blog, dan platform digital Kodein.",
    tags: ["Copywriting", "Video Editing", "Design", "Social Media"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M15 10l4.55-2.27A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="3" y="8" width="12" height="8" rx="2" stroke="#1F58D2" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "Social Media Internship",
    type: "Internship",
    desc: "Kelola dan kembangkan presence Kodein di berbagai platform media sosial dengan konten kreatif dan konsisten.",
    tags: ["Social Media", "Community Management", "Analytics", "Engagement"],
    iconColor: "#EF7E30",
    iconBg: "#fff7ed",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="#EF7E30" strokeWidth="2" />
        <path d="M12 16c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z" stroke="#EF7E30" strokeWidth="2" />
        <circle cx="18" cy="6" r="1.5" fill="#EF7E30" />
      </svg>
    ),
  },
  {
    title: "Business Development Internship",
    type: "Internship",
    desc: "Bantu kembangkan kemitraan strategis dan ekspansi bisnis untuk pertumbuhan Kodein ke pasar baru.",
    tags: ["B2B", "Networking", "Market Research", "Partnerships"],
    iconColor: "#1F58D2",
    iconBg: "#eef2ff",
    icon: (
      <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" stroke="#1F58D2" strokeWidth="2" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
];

const benefits = [
  {
    iconBg: "#fff7ed",
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Lingkungan Inovatif",
    desc: "Bekerja di ekosistem teknologi yang terus berkembang dan mendorong kreativitas.",
  },
  {
    iconBg: "#eef2ff",
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" stroke="#1F58D2" strokeWidth="2" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    title: "Tim yang Solid",
    desc: "Bergabung dengan profesional berdedikasi yang saling mendukung dan menginspirasi.",
  },
  {
    iconBg: "#fff7ed",
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="17 6 23 6 23 12" stroke="#EF7E30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Pengembangan Karir",
    desc: "Akses ke pelatihan, sertifikasi, dan jalur karir yang jelas untuk pertumbuhan profesional Anda.",
  },
  {
    iconBg: "#eef2ff",
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="#1F58D2" strokeWidth="2" />
        <path d="M16 2v4M8 2v4M3 10h18" stroke="#1F58D2" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    title: "Work-Life Balance",
    desc: "Fleksibilitas jadwal kerja yang mendukung produktivitas dan kesejahteraan Anda.",
  },
];

const steps = [
  { num: "01", title: "Isi Formulir", desc: "Lengkapi data diri dan pilih posisi yang sesuai dengan keahlian Anda." },
  { num: "02", title: "Seleksi Berkas", desc: "Tim HR kami akan meninjau lamaran Anda dengan cermat." },
  { num: "03", title: "Interview", desc: "Kandidat terpilih akan dihubungi untuk proses wawancara." },
];

export default function Home() {
  return (
    <main style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero */}
      <section
        className="gradient-hero"
        style={{ padding: "96px 24px 80px", position: "relative", overflow: "hidden" }}
      >
        <div
          style={{
            position: "absolute", top: -80, right: -80,
            width: 400, height: 400, borderRadius: "50%",
            background: "rgba(239,126,48,0.15)", filter: "blur(60px)",
          }}
        />
        <div
          style={{
            position: "absolute", bottom: -60, left: -60,
            width: 300, height: 300, borderRadius: "50%",
            background: "rgba(47,108,209,0.2)", filter: "blur(50px)",
          }}
        />

        <div style={{ maxWidth: 780, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.15)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              padding: "6px 18px",
              borderRadius: 100,
              marginBottom: 20,
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            We are Hiring
          </div>
          <h1
            style={{
              fontSize: "clamp(36px, 6vw, 60px)",
              fontWeight: 800,
              color: "#ffffff",
              margin: "0 0 24px",
              lineHeight: 1.15,
              letterSpacing: "-1px",
            }}
          >
            Jadilah Bagian dari{" "}
            <span style={{ color: "#FF9D2D" }}>Tim Kodein</span>
          </h1>
          <p
            style={{
              fontSize: "clamp(15px, 2vw, 19px)",
              color: "rgba(255,255,255,0.8)",
              lineHeight: 1.75,
              margin: "0 auto 40px",
              maxWidth: 580,
            }}
          >
            Kodein membuka kesempatan bagi Anda yang bersemangat, inovatif, dan berdedikasi
            untuk bergabung membangun ekosistem pendidikan teknologi terbaik.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/register" className="btn-orange" style={{ fontSize: 16, padding: "15px 40px" }}>
              Lamar Sekarang
            </Link>
            <a
              href="#posisi"
              style={{
                display: "inline-flex", alignItems: "center",
                color: "#fff", fontWeight: 600, fontSize: 15,
                padding: "15px 32px",
                border: "2px solid rgba(255,255,255,0.35)",
                borderRadius: 12, textDecoration: "none",
              }}
            >
              Lihat Posisi Tersedia
            </a>
          </div>
        </div>

        {/* Stats */}
        <div
          style={{
            maxWidth: 700,
            margin: "64px auto 0",
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
          }}
        >
          {[
            { num: "20+", label: "Posisi Tersedia" },
            { num: "20+", label: "Alumni Bergabung" },
            { num: "5★", label: "Rating Tim Kerja" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: "rgba(255,255,255,0.1)",
                borderRadius: 16,
                padding: "24px 16px",
                textAlign: "center",
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <div style={{ fontSize: 34, fontWeight: 800, color: "#FF9D2D", lineHeight: 1 }}>{s.num}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 6, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Posisi Tersedia */}
      <section id="posisi" style={{ padding: "96px 24px", background: "#f8faff" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div className="section-tag">Posisi Tersedia</div>
            <h2
              style={{
                fontSize: "clamp(26px, 4vw, 40px)",
                fontWeight: 800,
                color: "#1a1a2e",
                margin: "0 0 14px",
                letterSpacing: "-0.5px",
              }}
            >
              Temukan Posisi yang Tepat untuk Anda
            </h2>
            <p style={{ color: "#6b7280", fontSize: 17, maxWidth: 500, margin: "0 auto", lineHeight: 1.7 }}>
              Kami membuka berbagai posisi untuk talenta-talenta terbaik yang ingin berkontribusi.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 24,
            }}
          >
            {positions.map((pos) => (
              <div
                key={pos.title}
                className="card-shadow card-shadow-hover"
                style={{
                  background: "#ffffff",
                  borderRadius: 20,
                  padding: "32px",
                  border: "1px solid #eef2ff",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                  <div
                    style={{
                      width: 52, height: 52, borderRadius: 14,
                      background: pos.iconBg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    {pos.icon}
                  </div>
                  <span
                    style={{
                      fontSize: 12, fontWeight: 600,
                      color: pos.type === "Full-time" ? "#1F58D2" : "#EF7E30",
                      background: pos.type === "Full-time" ? "#eef2ff" : "#fff7ed",
                      padding: "4px 12px", borderRadius: 100,
                    }}
                  >
                    {pos.type}
                  </span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 700, color: "#1a1a2e", margin: "0 0 10px" }}>{pos.title}</h3>
                <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.65, margin: "0 0 18px", flex: 1 }}>{pos.desc}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                  {pos.tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: 12, fontWeight: 500,
                        color: "#374151", background: "#f3f4f6",
                        padding: "4px 10px", borderRadius: 8,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/register?position=${encodeURIComponent(pos.title)}`}
                  className="btn-orange"
                  style={{ width: "100%", fontSize: 14, padding: "12px 20px" }}
                >
                  Lamar Posisi Ini
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mengapa Kodein */}
      <section id="mengapa" style={{ padding: "96px 24px", background: "#ffffff" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 64,
              alignItems: "center",
            }}
          >
            <div>
              <div className="section-tag">Mengapa Kodein?</div>
              <h2
                style={{
                  fontSize: "clamp(24px, 3.5vw, 38px)",
                  fontWeight: 800,
                  color: "#1a1a2e",
                  margin: "0 0 18px",
                  lineHeight: 1.2,
                  letterSpacing: "-0.5px",
                }}
              >
                Tempat Terbaik untuk Berkembang dan Berkarya
              </h2>
              <p style={{ color: "#6b7280", lineHeight: 1.8, fontSize: 16, margin: "0 0 32px" }}>
                Kodein bukan sekadar tempat bekerja — ini adalah komunitas di mana setiap individu
                didorong untuk terus belajar, berinovasi, dan memberikan dampak nyata di dunia pendidikan teknologi.
              </p>
              <Link href="/register" className="btn-blue">
                Bergabung Sekarang
              </Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {benefits.map((b) => (
                <div
                  key={b.title}
                  className="card-shadow"
                  style={{
                    background: "#f8faff",
                    borderRadius: 16,
                    padding: "22px 18px",
                    border: "1px solid #eef2ff",
                  }}
                >
                  <div
                    style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: b.iconBg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginBottom: 14,
                    }}
                  >
                    {b.icon}
                  </div>
                  <h4 style={{ fontSize: 14, fontWeight: 700, color: "#1a1a2e", margin: "0 0 6px" }}>{b.title}</h4>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Alur Rekrutmen */}
      <section id="alur" style={{ padding: "96px 24px", background: "#f8faff" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div className="section-tag">Alur Rekrutmen</div>
            <h2
              style={{
                fontSize: "clamp(24px, 4vw, 38px)",
                fontWeight: 800,
                color: "#1a1a2e",
                margin: 0,
                letterSpacing: "-0.5px",
              }}
            >
              Proses Seleksi yang Transparan
            </h2>
          </div>
            <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: 32,
              maxWidth: 700,
              margin: "0 auto",
            }}
            >
            {steps.map((step) => (
              <div key={step.num} style={{ textAlign: "center" }}>
              <div
                style={{
                width: 56, height: 56, borderRadius: "50%",
                background: "linear-gradient(135deg,#1F58D2,#2F6CD1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px",
                color: "#fff", fontWeight: 800, fontSize: 18,
                }}
              >
                {step.num}
              </div>
              <h4 style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px" }}>{step.title}</h4>
              <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
              </div>
            ))}
            </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="gradient-hero"
        style={{ padding: "80px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}
      >
        <div
          style={{
            position: "absolute", top: -40, left: "50%", transform: "translateX(-50%)",
            width: 600, height: 200, borderRadius: "50%",
            background: "rgba(239,126,48,0.1)", filter: "blur(40px)",
          }}
        />
        <div style={{ position: "relative" }}>
          <h2
            style={{
              fontSize: "clamp(22px, 4vw, 38px)",
              fontWeight: 800,
              color: "#fff",
              margin: "0 0 14px",
              letterSpacing: "-0.5px",
            }}
          >
            Siap Memulai Perjalanan Karir Anda?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 17, margin: "0 0 36px", maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
            Daftarkan diri Anda sekarang dan jadilah bagian dari keluarga besar Kodein.
          </p>
          <Link href="/register" className="btn-orange" style={{ fontSize: 16, padding: "16px 48px" }}>
            Daftar Sekarang — Gratis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "#0F2D78", color: "rgba(255,255,255,0.65)", padding: "40px 24px", textAlign: "center" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <img src="/logo.svg" alt="Kodein" style={{ height: 28, filter: "brightness(0) invert(1)" }} />
          </div>
          <p style={{ margin: "0 0 8px", fontSize: 14 }}>
            Mail:{" "}
            <a href="mailto:recruitment@kodein.sch.id" style={{ color: "#FF9D2D", textDecoration: "none" }}>
              recruitment@kodein.sch.id
            </a>
          </p>
          <p style={{ margin: "0 0 14px", fontSize: 13 }}>
            © {new Date().getFullYear()} Sekolah Developer Indonesia
          </p>
          <Link style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }} href="/admin" className="footer-admin-link">
            Admin Login
          </Link>
        </div>
      </footer>
    </main>
  );
}
