import { neon } from "@neondatabase/serverless";
import bcryptjs from "bcryptjs";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

export const sql = neon(process.env.DATABASE_URL);

export async function initDB() {
  await sql`
    CREATE TABLE IF NOT EXISTS applicants (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(30),
      positions TEXT[] DEFAULT '{}',
      motivation TEXT,
      portfolio_url VARCHAR(500),
      cv_url VARCHAR(500),
      social_links JSONB DEFAULT '{}',
      status VARCHAR(30) DEFAULT 'pending',
      is_active BOOLEAN DEFAULT true,
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS cv_url VARCHAR(500)`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'pending'`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS notes TEXT`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS positions TEXT[] DEFAULT '{}'`;

  // Migrasi data lama: pindahkan kolom position (VARCHAR) ke positions (TEXT[])
  // hanya jika kolom lama masih ada
  const hasOldColumn = await sql`
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applicants' AND column_name = 'position'
  `;
  if (hasOldColumn.length > 0) {
    await sql`
      UPDATE applicants
      SET positions = ARRAY[position]
      WHERE position IS NOT NULL
        AND position <> ''
        AND (positions = '{}' OR positions IS NULL)
    `;
  }

  // Ensure rejected_permanent applicants are always inactive
  await sql`UPDATE applicants SET is_active = false WHERE status = 'rejected_permanent' AND is_active = true`;

  // Create admin table
  await sql`
    CREATE TABLE IF NOT EXISTS admin (
      id SERIAL PRIMARY KEY,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Ensure only one admin record exists with default password
  const adminCount = await sql`SELECT COUNT(*) as count FROM admin`;
  if (Number(adminCount[0].count) === 0) {
    const hashedPassword = await bcryptjs.hash("Kodein@123", 10);
    await sql`INSERT INTO admin (password_hash) VALUES (${hashedPassword})`;
  }
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  try {
    const result = await sql`SELECT password_hash FROM admin LIMIT 1`;
    if (result.length === 0) return false;
    return await bcryptjs.compare(password, result[0].password_hash);
  } catch (err) {
    console.error("Error verifying admin password:", err instanceof Error ? err.message : err);
    return false;
  }
}

export async function changeAdminPassword(newPassword: string): Promise<void> {
  const hash = await bcryptjs.hash(newPassword, 10);
  await sql`UPDATE admin SET password_hash = ${hash}, updated_at = NOW()`;
}
