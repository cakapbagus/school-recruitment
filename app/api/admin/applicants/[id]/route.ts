import { NextRequest, NextResponse } from "next/server";
import { sql, initDB, verifyAdminPassword } from "@/lib/db";
import { deleteCloudinaryFile } from "@/lib/cloudinary";

const VALID_STATUSES = ["pending", "review", "accepted", "rejected", "rejected_permanent"] as const;
type Status = (typeof VALID_STATUSES)[number];
const FINALIZED_STATUSES: readonly Status[] = ["accepted", "rejected", "rejected_permanent"];

async function checkAuth(req: NextRequest) {
  const password = req.headers.get("x-admin-secret");
  if (!password) return false;
  return await verifyAdminPassword(password);
}

/** PATCH /api/admin/applicants/[id]
 *  Body (status update): { status, notes? }
 *  Body (flag update):   { is_active }
 *  CV dihapus dari Uploadcare hanya jika status === "rejected_permanent".
 *  Status accepted/rejected/rejected_permanent dikunci dan tidak bisa diubah lagi.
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
    const { status: newStatus, notes, is_active } = body;

    const rows = await sql`SELECT cv_url, status, is_active FROM applicants WHERE id = ${id}`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Pelamar tidak ditemukan." }, { status: 404 });
    }

    const current = rows[0];

    // ── Flag-only update ──
    if (is_active !== undefined && newStatus === undefined) {
      if (current.status === "rejected_permanent" && is_active === true) {
        return NextResponse.json(
          { error: "Pelamar dengan status ditolak permanen tidak dapat diaktifkan kembali." },
          { status: 400 }
        );
      }
      await sql`UPDATE applicants SET is_active = ${is_active} WHERE id = ${id}`;
      return NextResponse.json({ message: "Flag diperbarui." });
    }

    // ── Status update ──
    if (!VALID_STATUSES.includes(newStatus as Status)) {
      return NextResponse.json(
        { error: `Status tidak valid. Pilih salah satu: ${VALID_STATUSES.join(", ")}.` },
        { status: 400 }
      );
    }

    // Cek apakah status sudah dikunci
    if (FINALIZED_STATUSES.includes(current.status as Status)) {
      return NextResponse.json(
        { error: "Status sudah dikunci dan tidak dapat diubah lagi." },
        { status: 400 }
      );
    }

    // CV dihapus HANYA pada rejected_permanent
    let cvDeleted = false;
    if (newStatus === "rejected_permanent" && current.cv_url) {
      try {
        await deleteCloudinaryFile(current.cv_url);
        cvDeleted = true;
      } catch (err) {
        console.error("Gagal menghapus file Cloudinary:", err);
        // Tetap lanjutkan update status meski delete gagal
      }
    }

    const notesValue = notes || null;
    const newIsActive = newStatus === "rejected_permanent" ? false : current.is_active;

    if (cvDeleted) {
      await sql`
        UPDATE applicants
        SET status = ${newStatus}, notes = ${notesValue}, is_active = ${newIsActive}, cv_url = NULL
        WHERE id = ${id}
      `;
    } else {
      await sql`
        UPDATE applicants
        SET status = ${newStatus}, notes = ${notesValue}, is_active = ${newIsActive}
        WHERE id = ${id}
      `;
    }

    return NextResponse.json({
      message: `Status diperbarui menjadi "${newStatus}".${cvDeleted ? " CV telah dihapus dari server." : ""}`,
      cv_deleted: cvDeleted,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
