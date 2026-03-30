import { NextRequest, NextResponse } from "next/server";
import { sql, initDB } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await initDB();

    const body = await req.json();
    const { name, email, phone, positions, motivation, portfolio_url, cv_url, social_links } = body;
    const socialLinksJson = JSON.stringify(social_links ?? {});

    if (!name || !email) {
      return NextResponse.json(
        { error: "Nama dan email wajib diisi." },
        { status: 400 }
      );
    }

    if (!Array.isArray(positions) || positions.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal satu posisi yang dilamar." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    // Check existing
    const existing = await sql`
      SELECT id FROM applicants WHERE email = ${email}
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email ini sudah pernah mendaftar. Setiap pelamar hanya dapat mendaftar satu kali." },
        { status: 409 }
      );
    }

    await sql`
      INSERT INTO applicants (name, email, phone, positions, motivation, portfolio_url, cv_url, social_links)
      VALUES (${name}, ${email}, ${phone ?? null}, ${positions}, ${motivation ?? null}, ${portfolio_url ?? null}, ${cv_url ?? null}, ${socialLinksJson})
    `;

    return NextResponse.json({
      message: "Pendaftaran berhasil! Data Anda telah kami simpan.",
    });
  } catch (err: unknown) {
    console.error("Register error:", err);
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
