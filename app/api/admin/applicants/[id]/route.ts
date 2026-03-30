import { NextRequest, NextResponse } from "next/server";
import { sql, initDB, verifyAdminPassword } from "@/lib/db";
import { deleteUploadcareFile } from "@/lib/uploadcare";

const VALID_STATUSES = ["pending", "review", "accepted", "rejected"] as const;
type Status = (typeof VALID_STATUSES)[number];

async function checkAuth(req: NextRequest) {
  const password = req.headers.get("x-admin-secret");
  if (!password) return false;
  return await verifyAdminPassword(password);
}

/** PATCH /api/admin/applicants/[id]
 *  Body: { status: "pending" | "review" | "accepted" | "rejected" }
 *  Jika status === "rejected", CV di Uploadcare akan otomatis dihapus.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await initDB();

    if (!(await checkAuth(req))) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const newStatus: Status = body.status;

    if (!VALID_STATUSES.includes(newStatus)) {
      return NextResponse.json(
        { error: `Status tidak valid. Pilih salah satu: ${VALID_STATUSES.join(", ")}.` },
        { status: 400 }
      );
    }

    const rows = await sql`SELECT cv_url, status FROM applicants WHERE id = ${id}`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Pelamar tidak ditemukan." }, { status: 404 });
    }

    const current = rows[0];

    // Hapus CV dari Uploadcare jika status berubah menjadi "rejected"
    let cvDeleted = false;
    if (newStatus === "rejected" && current.cv_url) {
      try {
        await deleteUploadcareFile(current.cv_url);
        cvDeleted = true;
      } catch (err) {
        console.error("Gagal menghapus file Uploadcare:", err);
        // Tetap lanjutkan update status meski delete gagal
      }
    }

    await sql`
      UPDATE applicants
      SET status = ${newStatus}
          ${cvDeleted ? sql`, cv_url = NULL` : sql``}
      WHERE id = ${id}
    `;

    return NextResponse.json({
      message: `Status diperbarui menjadi "${newStatus}".${cvDeleted ? " CV telah dihapus dari server." : ""}`,
      cv_deleted: cvDeleted,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
