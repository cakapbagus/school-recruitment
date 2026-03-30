import { NextRequest, NextResponse } from "next/server";
import { sql, initDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const email = req.nextUrl.searchParams.get("email");
    if (!email) {
      return NextResponse.json({ error: "Email diperlukan." }, { status: 400 });
    }
    const rows = await sql`SELECT id FROM applicants WHERE email = ${email}`;
    return NextResponse.json({ available: rows.length === 0 });
  } catch {
    return NextResponse.json({ error: "Gagal memeriksa email." }, { status: 500 });
  }
}
