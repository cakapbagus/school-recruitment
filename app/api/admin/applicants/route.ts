import { NextRequest, NextResponse } from "next/server";
import { sql, initDB, verifyAdminPassword } from "@/lib/db";

async function checkAuth(req: NextRequest) {
  const password = req.headers.get("x-admin-secret");
  if (!password) return false;
  return await verifyAdminPassword(password);
}

export async function GET(req: NextRequest) {
  try {
    await initDB();

    if (!(await checkAuth(req))) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const rows = await sql`
      SELECT id, name, email, phone, positions, motivation, portfolio_url, cv_url,
             social_links, status, is_active, notes, created_at
      FROM applicants
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ applicants: rows });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal mengambil data." }, { status: 500 });
  }
}
