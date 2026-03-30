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
      position VARCHAR(255) NOT NULL,
      motivation TEXT,
      portfolio_url VARCHAR(500),
      cv_url VARCHAR(500),
      social_links JSONB DEFAULT '{}',
      status VARCHAR(20) DEFAULT 'pending',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS cv_url VARCHAR(500)`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'`;
  await sql`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pending'`;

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
    console.log("Inserting default admin with password hash:", hashedPassword);
    await sql`INSERT INTO admin (password_hash) VALUES (${hashedPassword})`;
  }
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  try {
    const result = await sql`SELECT password_hash FROM admin LIMIT 1`;
    if (result.length === 0) {
      console.warn("No admin record found in database");
      return false;
    }
    return await bcryptjs.compare(password, result[0].password_hash);
  } catch (err) {
    console.error("Error verifying admin password:", err instanceof Error ? err.message : err);
    return false;
  }
}
