const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;

/** Ekstrak public_id dari Cloudinary URL
 *  Format: https://res.cloudinary.com/{cloud}/raw/upload/v{version}/{public_id}
 */
export function extractCloudinaryPublicId(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
  return match ? match[1] : null;
}

/** Hapus file dari Cloudinary menggunakan Admin API (Basic Auth) */
export async function deleteCloudinaryFile(cvUrl: string): Promise<void> {
  if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
    throw new Error("Cloudinary keys tidak dikonfigurasi di server.");
  }

  const publicId = extractCloudinaryPublicId(cvUrl);
  if (!publicId) {
    throw new Error(`URL tidak mengandung public_id Cloudinary yang valid: ${cvUrl}`);
  }

  const credentials = Buffer.from(`${API_KEY}:${API_SECRET}`).toString("base64");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/resources/raw/upload?public_ids[]=${encodeURIComponent(publicId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  );

  if (!res.ok && res.status !== 404) {
    const body = await res.text();
    throw new Error(`Gagal menghapus file Cloudinary (${res.status}): ${body}`);
  }
}
