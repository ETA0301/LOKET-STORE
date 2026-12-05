# QA Status — LOKET STORE

Tanggal revisi paket: 5 Desember 2026

## Pemeriksaan sumber yang berhasil
- ZIP sumber berhasil diekstrak; struktur Next.js App Router, React, TypeScript, Supabase, lima Edge Functions, sebelas migration SQL, aset, dan dokumentasi tersedia.
- Pemeriksaan transpile sintaks TypeScript/TSX pada 22 file aplikasi Next.js: 0 diagnostic sintaks.
- Pemeriksaan import lokal relatif dan alias `@/`: 0 target lokal yang hilang.
- `app/globals.css`: kurung kurawal seimbang.
- `tsconfig.json` dan `package.json`: JSON valid.
- Endpoint Snap Sandbox yang digunakan di Edge Function cocok dengan dokumentasi Midtrans: `https://app.sandbox.midtrans.com/snap/v1/transactions`.
- Otorisasi request Snap menggunakan Basic Auth `Base64(ServerKey + ':')`.
- Webhook memvalidasi SHA-512 `order_id + status_code + gross_amount + SignatureSecretKey`, sesuai dokumentasi Access Keys Midtrans yang berlaku sejak 28 Oktober 2026; perbandingan digest menggunakan pola constant-time dan tidak fallback ke Server Key.
- Secret Midtrans dan Supabase service-role key tidak diletakkan pada source frontend atau `.env.example`.

## Perbaikan struktur typecheck dan CI
- `tsconfig.json` dibatasi pada source Next.js (`app`, `components`, `lib`, middleware, dan config). Supabase Edge Functions menggunakan runtime Deno dan tidak boleh ikut dikompilasi sebagai proyek Next.js/Node.
- Ditambahkan script `npm run typecheck:functions` untuk `deno check` terhadap lima Edge Functions.
- Workflow GitHub Actions diperbaiki: setup Node.js dan Deno, install dependencies, typecheck Next.js, Deno check, ESLint, lalu production build.
- Pengaturan cache npm di workflow dihilangkan karena arsip ini tidak menyertakan `package-lock.json`; cache setup-node memerlukan lockfile.

## Hasil eksekusi di lingkungan audit ini
- Node.js v22.16.0 dan npm 10.9.2 tersedia.
- `npm install --no-audit --no-fund` timeout pada lingkungan audit; `node_modules` tidak tersedia.
- `tsc --noEmit` **belum dapat dinyatakan lulus** karena dependency React/Next/Supabase dan tipe Node tidak terpasang. TypeScript mentah sebelumnya menghasilkan error turunan dari dependency dan global Deno; `tsconfig.json` sekarang memisahkan proyek Next.js dari Edge Functions Deno.
- `npm run lint` gagal dijalankan (`eslint: not found`) dan `npm run build` gagal dijalankan (`next: not found`) karena dependency belum terpasang.
- Deno CLI tidak tersedia di lingkungan audit; pemeriksaan Edge Functions harus dijalankan oleh CI yang telah disiapkan.
- Tidak ada kredensial Midtrans Sandbox maupun project Supabase staging yang diberikan. Karena itu tidak ada transaksi Sandbox, webhook delivery, penerbitan QR, atau check-in live yang dijalankan. Prosedur uji disediakan pada `MIDTRANS-SANDBOX-TEST-PLAN-ID.md`.

## Status Midtrans Sandbox
Kode memakai endpoint Snap Sandbox, Server Key hanya pada Edge Function, dan webhook signature secret key terpisah. Ini adalah pemeriksaan source/configuration, **bukan bukti transaksi Sandbox berhasil**. Untuk uji end-to-end diperlukan Sandbox Server Key dan Signature Secret Key di Supabase Edge Function Secrets, URL project Supabase staging, serta Notification URL yang diarahkan ke `etx-midtrans-webhook`.

## Batasan sebelum produksi
- Jalankan CI dan pastikan seluruh job lulus.
- Jalankan seluruh migration hanya setelah memeriksa migration history dan membuat backup; jangan menjalankan ulang migration yang telah diterapkan.
- Deploy Edge Functions ke staging dan atur secrets; jangan pernah menaruh key privat di browser, Git, atau variabel `NEXT_PUBLIC_*`.
- Uji skenario pembayaran sukses, pending, expire, deny/cancel, notifikasi duplikat, signature tidak valid, nominal tidak cocok, QR e-ticket, serta scanner check-in.
- Jangan aktifkan mode produksi sebelum semua tes staging lulus.

**Kesimpulan:** struktur typecheck dan CI telah diperbaiki dalam source. Namun typecheck penuh, lint, build, Deno check, dan transaksi Midtrans Sandbox belum dapat diklaim lulus dari lingkungan ini karena dependency/runtime/credential tidak tersedia.
