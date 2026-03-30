import { NextRequest, NextResponse } from "next/server";
import { initDB, verifyAdminPassword, changeAdminPassword } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await initDB();

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "Semua field wajib diisi." }, { status: 400 });
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Password baru minimal 8 karakter." },
        { status: 400 }
      );
    }

    const isValid = await verifyAdminPassword(currentPassword);
    if (!isValid) {
      return NextResponse.json({ error: "Password saat ini salah." }, { status: 401 });
    }

    await changeAdminPassword(newPassword);

    return NextResponse.json({ message: "Password berhasil diubah." });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
