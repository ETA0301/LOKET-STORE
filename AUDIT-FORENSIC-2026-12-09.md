# Laporan Audit Forensik LOKET STORE — 9 Desember 2026

## Ringkasan

Audit dilakukan terhadap arsip source `LOKET-STORE-main(3).zip`. Struktur Next.js App Router, React, TypeScript, Supabase, Supabase Edge Functions, Midtrans, SQL migrations, aset, dokumentasi, dan `legacy-reference/` diperiksa. Perubahan kode dibatasi pada perbaikan endpoint status guest checkout yang terbukti salah implementasi.

## Perbaikan yang dilakukan

### `supabase/functions/etx-guest-order-status/index.ts`

Sebelumnya file ini identik byte-per-byte dengan `etx-midtrans-webhook/index.ts`. Akibatnya, endpoint status pesanan menerima payload notifikasi Midtrans dan tidak dapat melayani kontrak request yang dikirim oleh `/payment/result` (`order_number` dan `access_token`).

Implementasi diperbaiki agar:

- Menangani preflight CORS dan hanya menerima POST untuk request utama.
- Memvalidasi format nomor pesanan dan token akses guest 256-bit.
- Meng-hash token dengan SHA-256 dan mencari pesanan berdasarkan nomor pesanan serta hash token; token mentah tidak disimpan atau dicatat.
- Mengembalikan hanya data pesanan yang diperlukan UI.
- Mengambil QR/tiket yang diterbitkan hanya setelah status pesanan `paid`.
- Tidak menyimpan cache respons status/tiket.
- Tidak mengubah webhook Midtrans.

`SHA256SUMS.txt` diperbarui untuk hash file yang berubah.

## Peta komponen yang diperiksa

- Halaman aplikasi: `app/` termasuk homepage, daftar/detail event, checkout, login/register, dashboard, admin, organizer, scanner, my-tickets, dan payment result.
- Komponen bersama: `components/site-header.tsx`.
- Utility: Supabase browser/server, error translation, safe image URL.
- Edge Functions: `etx-create-order`, `etx-guest-order-status`, `etx-midtrans-webhook`, `etx-checkin`, `etx-my-tickets`.
- Konfigurasi: Next.js, TypeScript, ESLint, middleware, Supabase config, GitHub Actions. File `.env.example` yang dirujuk dokumentasi tidak ada di arsip awal; file placeholder aman ditambahkan. `.gitignore` juga ditambahkan untuk mencegah `.env*`, dependency, dan hasil build masuk ke commit. Cache `tsconfig.tsbuildinfo` dibuang karena merupakan artefak build yang dapat dibuat ulang.
- Database migrations: 11 file SQL dibaca sebagai referensi skema dan alur; tidak ada SQL yang dijalankan atau diubah.
- `legacy-reference/`: dipertahankan karena dokumentasi proyek menyatakannya sebagai referensi desain, bukan route aktif.

## Batasan dan temuan yang belum diubah

1. **Data setiap pemegang tiket** belum didukung oleh skema saat ini. Checkout dan RPC guest order hanya menerima data pemesan utama; tidak ada struktur penyimpanan pemegang tiket per unit. Implementasi penuh memerlukan desain dan persetujuan perubahan database/migration.
2. **Timer 3 menit** tidak ditambahkan. Database order dan request Midtrans Snap saat ini menggunakan masa berlaku 15 menit. Timer 3 menit pada browser tanpa perubahan otoritatif pada backend akan menampilkan status kedaluwarsa yang tidak benar dan berpotensi bertentangan dengan pembayaran Midtrans.
3. **Tab fasilitas/promotor** tidak direkayasa dengan data dummy. Skema event yang diperiksa belum menyediakan seluruh informasi fasilitas dan identitas/promotor yang diperlukan untuk menampilkan konten tersebut secara bersumber.
4. **Settlement dan stok** tetap bergantung pada RPC database yang ada. Perubahan terhadap RPC, trigger, RLS, relasi, dan migration tidak dilakukan.
5. **Deployment** tidak dilakukan. Perbaikan Edge Function perlu dideploy ke project Supabase sebelum endpoint status guest live menggunakan implementasi baru.
6. **Integrasi live** tidak diuji terhadap akun Midtrans/Supabase. Tidak ada transaksi, webhook, refund, atau check-in nyata yang dijalankan.

## Pengujian yang berhasil

- Arsip ZIP berhasil dibuka dan inventarisasi 99 entri selesai.
- Pemeriksaan sintaks TypeScript/TSX dengan TypeScript `transpileModule`: 27 file, 0 diagnostic syntax error.
- Pemeriksaan import lokal relatif dan alias `@/`: 0 import lokal yang hilang.
- Verifikasi file status guest: tidak lagi identik dengan webhook Midtrans.
- Hash manifest diregenerasi agar cocok dengan file yang benar-benar ada di paket; referensi checksum lama ke file yang tidak disertakan dibersihkan.

## Pengujian yang tidak dapat diselesaikan di lingkungan audit

- `npm install` tidak selesai dalam batas waktu lingkungan.
- Instalasi offline gagal karena dependency tidak tersedia pada cache lokal.
- `tsc --noEmit` tidak dapat menjadi verifikasi valid karena dependency proyek (termasuk React dan tipe JSX) belum terpasang; output dipenuhi error module/type yang hilang akibat kondisi tersebut.
- Build Next.js, ESLint, Deno check, dan pengujian integrasi Supabase/Midtrans belum dapat dinyatakan lulus.

## Tindakan sebelum produksi

1. Rotasi Midtrans Server Key dan Signature Secret Key yang sempat dibagikan di percakapan; jangan masukkan ke source code atau `NEXT_PUBLIC_*`.
2. Simpan key baru pada Supabase Edge Function Secrets sesuai panduan proyek.
3. Deploy ulang `etx-guest-order-status` setelah review, tanpa mengubah deployment webhook.
4. Jalankan `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, dan `deno check` pada lingkungan deployment yang memiliki dependency.
5. Jalankan skenario Sandbox: order pending, settlement, duplicate webhook, token salah, token valid, tiket terbit, dan stok paralel.

## Status

Perbaikan source guest-order-status telah diterapkan. Arsip ini **belum dapat diklaim production-verified** karena build penuh dan pengujian integrasi live tidak tersedia di lingkungan audit.
