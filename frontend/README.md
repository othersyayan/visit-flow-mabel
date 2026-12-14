# Visit Flow — Frontend Dashboard

Aplikasi web dashboard untuk mengelola rencana dan catatan kunjungan lapangan (*field sales*) segmen **B2G** dan **B2B**, dibangun menggunakan **Next.js (App Router)**, **React**, **TanStack React Query**, dan **shadcn/ui**.

---

## Cara Menjalankan Frontend

### Prasyarat
- Backend API sudah berjalan di `http://localhost:3030` (lihat [backend/README.md](../backend/README.md)).

### Langkah Menjalankan

```bash
cd frontend
npm install
cp .env.example .env
```

Pastikan `.env` mengarah ke URL backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:3030
```

Jalankan server development:

```bash
npm run dev
```

Buka `http://localhost:3000` di browser.

Untuk build production:

```bash
npm run build
npm run start
```

---

## Petunjuk Akun Demo

Aplikasi mewajibkan autentikasi sebelum menampilkan dashboard. Token JWT disimpan oleh client dan dikirimkan pada setiap request ke backend (`Authorization: Bearer <token>`), sehingga endpoint backend tidak dapat dimanipulasi langsung lewat URL.

Gunakan akun demo berikut (hasil `npm run db:seed` di backend):
- **Email**: `sales.demo@visitflow.local`
- **Password**: `VisitFlow#2026`

---

## Alasan Pemilihan Library & Tech Stack

- **Next.js 16 (App Router) + React 19 + TypeScript**: Framework React modern dengan struktur file yang rapi dan type-safety penuh dari service API hingga komponen UI.
- **TanStack React Query (`@tanstack/react-query`)**: Mengelola server state (daftar aktivitas, filter, pagination, daftar entitas) dengan caching otomatis dan invalidasi query setelah mutasi (`create` / `update status`).
- **Tailwind CSS v4 + shadcn/ui (`radix-ui`, `class-variance-authority`, `lucide-react`)**: Membangun komponen UI (tabel, dialog, badge, select, card) secara cepat, konsisten, dan aksesibel.

---

## Keputusan Teknis & Batasan

### Keputusan Teknis
- **Pemisahan Layer (`services/` vs `hooks/` vs `components/`)**: Pemanggilan HTTP dipusatkan di `services/`, integrasi React Query di `hooks/`, dan tampilan di `components/` agar kode mudah dirawat.
- **Filter & Pagination Terintegrasi URL/State**: Perubahan filter (`segment`, `status`, `from`, `to`, `search`) langsung memicu refetch aktivitas beserta ringkasan (`summary`) dari backend.

### Batasan yang Diketahui
- Penyimpanan sesi/token masih berfokus pada skenario prototype (tanpa mekanisme silent refresh token).
- Belum terdapat unit/E2E test khusus di sisi frontend (cakupan automated test saat ini difokuskan pada unit & E2E test di backend).

---

## Penggunaan AI

- **Estimasi porsi AI di frontend**: Minimal (~**5–10%**, sebatas bantuan perapihan dokumentasi `README.md` dan boilerplate UI). Sebagian besar penggunaan AI pada repo ini berada di bagian **Unit & E2E test backend**.
