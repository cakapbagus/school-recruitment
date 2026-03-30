---
name: Website Rekrutmen Kodein
description: Next.js recruitment website for Kodein with NeonDB and Nodemailer
type: project
---

Website rekrutmen untuk Kodein (kodein.sch.id) dibangun dengan Next.js 16, NeonDB (PostgreSQL), Nodemailer.

**Why:** Butuh platform rekrutmen yang bisa di-deploy ke Vercel dengan verifikasi email otomatis.

**How to apply:** Stack tetap Next.js App Router + NeonDB + Nodemailer. Warna orange (#EF7E30) + blue (#1F58D2) senada kodein.sch.id.

## Stack
- Next.js 16 (App Router) + TypeScript
- NeonDB via @neondatabase/serverless
- Nodemailer (SMTP) dari recruitment@kodein.sch.id
- Tailwind CSS v4
- Deploy target: Vercel

## Struktur penting
- lib/db.ts — koneksi NeonDB + initDB()
- lib/email.ts — sendVerificationEmail()
- app/api/register/route.ts — POST registrasi
- app/api/verify/route.ts — GET verifikasi token
- app/api/db-init/route.ts — inisialisasi tabel
- app/page.tsx — landing page
- app/register/page.tsx — form pendaftaran
- app/verify/page.tsx — halaman verifikasi

## Env yang harus diisi
- DATABASE_URL (NeonDB connection string)
- NEXT_PUBLIC_BASE_URL (URL produksi)
- SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS
