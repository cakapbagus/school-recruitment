const UPLOADCARE_PUB_KEY = process.env.NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY;
const UPLOADCARE_SECRET_KEY = process.env.UPLOADCARE_SECRET_KEY;

/** Ekstrak UUID dari Uploadcare CDN URL (mendukung semua domain/subdomain Uploadcare) */
export function extractUploadcareUUID(url: string): string | null {
  const match = url.match(/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/);
  return match ? match[1] : null;
}

/** Hapus file dari Uploadcare menggunakan Secret Key */
export async function deleteUploadcareFile(cvUrl: string): Promise<void> {
  if (!UPLOADCARE_PUB_KEY || !UPLOADCARE_SECRET_KEY) {
    throw new Error("Uploadcare keys tidak dikonfigurasi di server.");
  }

  const uuid = extractUploadcareUUID(cvUrl);
  if (!uuid) throw new Error(`URL tidak mengandung UUID Uploadcare yang valid: ${cvUrl}`);

  const res = await fetch(`https://api.uploadcare.com/files/${uuid}/storage/`, {
    method: "DELETE",
    headers: {
      Authorization: `Uploadcare.Simple ${UPLOADCARE_PUB_KEY}:${UPLOADCARE_SECRET_KEY}`,
      Accept: "application/vnd.uploadcare-v0.7+json",
    },
  });

  if (!res.ok && res.status !== 404) {
    const body = await res.text();
    throw new Error(`Gagal menghapus file Uploadcare (${res.status}): ${body}`);
  }
}
