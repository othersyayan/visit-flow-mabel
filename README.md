# Visit Flow — Sales Field Visit Management

Aplikasi prototype manajemen rencana dan catatan kunjungan lapangan (*field sales*) untuk segmen **B2G** dan **B2B**, dibangun sebagai monorepo sederhana dengan **NestJS + MongoDB** di sisi backend dan **Next.js (App Router)** di sisi frontend.

---

## Struktur Direktori

```text
.
├── backend/    # REST API (NestJS v11, Mongoose, JWT Auth, Swagger)
└── frontend/   # Web Dashboard (Next.js 16, React 19, TanStack Query, Tailwind v4, shadcn/ui)
```

---

## Cara Menjalankan Aplikasi

### Prasyarat
- **Node.js** >= 20
- **MongoDB** (lokal atau MongoDB Atlas)

### 1. Jalankan Backend (`http://localhost:3030`)

```bash
cd backend
npm install
cp .env.example .env
```

Sesuaikan nilai `.env` (minimal `MONGODB_URI` dan `JWT_SECRET` minimal 12 karakter), lalu jalankan seed dan server:

```bash
# Isi database dengan data seed fiktif & akun demo
npm run db:seed

# Jalankan mode development
npm run start:dev
```

Swagger API docs tersedia di `http://localhost:3030/docs`.

### 2. Jalankan Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Petunjuk Akun Demo & Autentikasi

Seluruh endpoint utama (`/v1/entities`, `/v1/activities`) dilindungi oleh **`JwtAuthGuard`**. Endpoint tidak dapat diakses atau dimanipulasi langsung melalui URL tanpa header `Authorization: Bearer <accessToken>` yang valid dari proses login.

Gunakan akun demo hasil `npm run db:seed` berikut untuk masuk melalui halaman login:

- **Email**: `sales.demo@visitflow.local`
- **Password**: `VisitFlow#2026`

---

## Data Seed Fiktif

Perintah `npm run db:seed` di `backend/` mengisi database dengan data fiktif (idempotent untuk user & master entities):
- **1 Akun Demo**: `sales.demo@visitflow.local` (`role: FIELD_SALES`).
- **40 Master Entities** (`ent-001` s.d. `ent-040`) dengan variasi segmen `B2G` (`Instansi`) dan `B2B` (`Perusahaan`) di berbagai kota, termasuk nama yang sama dengan tipe berbeda untuk menguji deduplikasi (`name + type`).
- **122 Activities**: 120 aktivitas acak deterministik (rentang tanggal mulai `2026-02-01`) + 2 aktivitas historis (`ent-hist-001`, `ent-hist-002`) untuk menguji mekanisme fallback ke riwayat kunjungan.

---

## Alasan Pemilihan Tech Stack & Library

- **Backend — NestJS + TypeScript + Mongoose**: Struktur modular (`auth`, `entities`, `activities`), dukungan DI bawaan untuk testing, serta integrasi langsung dengan `class-validator` (`ValidationPipe`) dan `@nestjs/swagger`. MongoDB/Mongoose dipilih karena fleksibel untuk model dokumen aktivitas & snapshot entitas.
- **Auth — Passport JWT (`@nestjs/jwt`, `passport-jwt`, `bcryptjs`)**: Standar stateless authentication yang ringkas untuk REST API, dengan hashing password menggunakan `bcryptjs`.
- **Validasi Env — Zod**: Memvalidasi environment variables saat startup (`env.validation.ts`) agar aplikasi gagal cepat (*fail-fast*) jika konfigurasi kurang.
- **Frontend — Next.js (App Router) + React + TypeScript**: Setup modern dengan routing dan bundling cepat.
- **State & Data Fetching — TanStack React Query**: Mengelola caching, loading/error state, serta invalidasi otomatis daftar aktivitas dan summary setelah mutasi (`POST`/`PATCH`).
- **UI — Tailwind CSS v4 + shadcn/ui (Radix UI + Lucide Icons)**: Mempercepat pembuatan komponen UI yang konsisten dan aksesibel tanpa overhead styling manual.

---

## Keputusan Teknis Utama

1. **API URI Versioning (`/v1/...`)**: Seluruh endpoint menggunakan prefix `/v1` (`VersioningType.URI`) agar siap untuk evolusi API tanpa memutus kontrak lama.
2. **Global `ValidationPipe` & `HttpExceptionFilter`**: Input DTO divalidasi ketat (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`), dan seluruh error diseragamkan ke format `{ statusCode, error, message, timestamp, path }`.
3. **Entity Snapshot pada Activity**: Saat membuat aktivitas (`POST /v1/activities`), data `entityName`, `entityType`, dan `region` disimpan sebagai snapshot di dokumen `activities` agar riwayat kunjungan tetap konsisten meski master data berubah.
4. **History Fallback pada Pencarian Entitas**: `GET /v1/entities` mencari di master data terlebih dahulu; jika kosong, otomatis fallback ke riwayat aktivitas dengan deduplikasi berdasarkan `name + type`.

---

## Batasan yang Diketahui

- **Single Role & Shared Workspace**: Belum ada pembatasan akses berbasis kepemilikan data per user (*row-level ownership*); seluruh user terautentikasi melihat dan mengelola daftar aktivitas yang sama.
- **Tanpa Refresh Token / Logout Server-side**: JWT menggunakan masa berlaku tunggal (`JWT_EXPIRES_IN`, default `1d`) dan belum memiliki mekanisme refresh token atau token blacklist.
- **Pagination Berbasis In-Memory Slice**: Pada `ActivitiesService.findAll`, perhitungan `summary` (total, visited, notVisited) dilakukan terhadap seluruh hasil filter sebelum di-slice untuk pagination, sehingga cocok untuk skala prototype/menengah tetapi perlu agregasi MongoDB (`$facet`) jika data mencapai puluhan ribu baris.
- **E2E Test Menggunakan Mock Model**: `visit-flow.e2e-spec.ts` menggunakan mock Mongoose model in-memory agar test berjalan cepat dan deterministik tanpa bergantung pada koneksi MongoDB aktif.

---

## Penggunaan AI dalam Pengembangan

- **Estimasi porsi AI**: Sekitar **20–25%** dari keseluruhan repo.
- **Bagian yang dibantu AI**:
  - **Backend Unit Tests & E2E Tests**:
    - `backend/src/modules/activities/activities.service.spec.ts` (unit test `findAll`, `create`, `update`)
    - `backend/src/modules/entities/entities.service.spec.ts` (unit test `findEntities`, deduplikasi, dan history fallback)
    - `backend/test/visit-flow.e2e-spec.ts` (E2E test alur HTTP lengkap melalui `ValidationPipe`, `HttpExceptionFilter`, `JwtAuthGuard`, hingga status code `200`, `201`, `400`, `401`, `404`)
  - **Dokumentasi**: Penyusunan dan perapihan `README.md`.
