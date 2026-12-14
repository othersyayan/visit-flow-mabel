# Visit Flow — Backend API

REST API untuk aplikasi **Visit Flow** (manajemen rencana dan catatan kunjungan lapangan B2G & B2B), dibangun menggunakan **NestJS** dan **MongoDB (Mongoose)**.

---

## Cara Menjalankan Backend

### 1. Instalasi & Konfigurasi Environment

```bash
cd backend
npm install
cp .env.example .env
```

Isi variabel pada `.env`:
- `PORT`: Port server (default `3030`)
- `MONGODB_URI`: Connection string MongoDB (contoh: `mongodb://localhost:27017/visit-flow`)
- `JWT_SECRET`: Secret JWT minimal 12 karakter
- `JWT_EXPIRES_IN`: Durasi token (default `1d`)
- `CORS_ORIGIN`: Origin frontend (default `http://localhost:3000`)

### 2. Seed Data Fiktif & Menjalankan Server

```bash
# Isi database dengan data fiktif & akun demo
npm run db:seed

# Mode development (watch)
npm run start:dev

# Mode production
npm run build
npm run start:prod
```

Swagger API documentation dapat diakses di `http://localhost:3030/docs`.

---

## Menjalankan Pengujian (Unit & E2E)

```bash
# Unit test (ActivitiesService & EntitiesService)
npm test

# End-to-End test (alur HTTP lengkap: ValidationPipe, HttpExceptionFilter, JwtAuthGuard)
npm run test:e2e
```

---

## Akun Demo & Autentikasi

Endpoint `/v1/entities` dan `/v1/activities` diproteksi oleh `JwtAuthGuard`. Request tanpa token JWT yang valid pada header `Authorization: Bearer <accessToken>` akan ditolak dengan status `401 Unauthorized`.

- **Login endpoint**: `POST /v1/auth/login`
- **Email demo**: `sales.demo@visitflow.local`
- **Password demo**: `VisitFlow#2026`

---

## Data Seed Fiktif

Script [src/seed/seed.ts](file:///Users/vokraf/Desktop/others/exanga/code/project/visit-flow-mabel/backend/src/seed/seed.ts) menghasilkan:
- **1 User Demo**: `sales.demo@visitflow.local` (`role: FIELD_SALES`, password di-hash dengan `bcryptjs`).
- **40 Master Entities** (`ent-001` – `ent-040`): gabungan `B2G` (`Instansi`) dan `B2B` (`Perusahaan`).
- **122 Activities**: 120 data kunjungan fiktif + 2 data historis (`ent-hist-001`, `ent-hist-002`) untuk menguji fallback entitas dari riwayat kunjungan.

---

## Alasan Pemilihan Library & Tech Stack

- **NestJS (`@nestjs/common`, `@nestjs/core`)**: Arsitektur modular yang terstruktur (`auth`, `entities`, `activities`) dengan dependency injection bawaan sehingga mudah diuji.
- **Mongoose (`@nestjs/mongoose`, `mongoose`)**: ODM untuk MongoDB yang memudahkan definisi schema, validasi tipe, dan query `.lean()` yang ringan.
- **Passport JWT (`@nestjs/passport`, `passport-jwt`, `@nestjs/jwt`)**: Autentikasi stateless berbasis Bearer token yang ringkas dan standar industri.
- **bcryptjs**: Hashing password aman tanpa ketergantungan native C++ binding.
- **class-validator & class-transformer**: Validasi DTO otomatis melalui global `ValidationPipe`.
- **Zod**: Validasi environment variables saat startup (`src/config/env.validation.ts`).
- **@nestjs/swagger**: Dokumentasi API interaktif otomatis di `/docs`.

---

## Keputusan Teknis & Batasan

### Keputusan Teknis
- **URI Versioning (`/v1`)**: Semua controller menggunakan `version: '1'` sehingga route berada di `/v1/auth/login`, `/v1/entities`, dan `/v1/activities`.
- **Global Pipeline**: `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) dan `HttpExceptionFilter` memastikan input invalid dan error selalu mengembalikan format JSON yang konsisten.
- **Entity Snapshot**: Dokumen `activities` menyimpan salinan `entityName`, `entityType`, dan `region` saat dibuat agar catatan historis tetap akurat.

### Batasan yang Diketahui
- Belum ada refresh token atau endpoint logout/revoke token di sisi server.
- Filter & pagination pada `ActivitiesService.findAll` mengambil data terfilter lalu menghitung `summary` dan memotong halaman (`slice`) di memory; untuk data berskala besar perlu migrasi ke MongoDB Aggregation (`$facet`).
- E2E test (`test/visit-flow.e2e-spec.ts`) menggunakan mock Mongoose model in-memory agar tidak bergantung pada instance MongoDB saat CI/testing.

---

## Penggunaan AI

- **Estimasi porsi AI di backend**: Sekitar **30–35%** (berfokus pada pengujian otomatis).
- **Bagian yang menggunakan AI**:
  - **Unit Tests**: `ActivitiesService` (`src/modules/activities/activities.service.spec.ts`) dan `EntitiesService` (`src/modules/entities/entities.service.spec.ts`).
  - **E2E Tests**: Pengujian alur HTTP utuh (`test/visit-flow.e2e-spec.ts`) untuk `ValidationPipe`, `HttpExceptionFilter`, `JwtAuthGuard`, dan verifikasi status code `200`, `201`, `400`, `401`, `404`.
  - **Dokumentasi**: Penyusunan `README.md`.
