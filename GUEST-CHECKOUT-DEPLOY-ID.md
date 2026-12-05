# LOKET STORE — Guest Checkout (tanpa login)

## Perubahan alur
1. Pengunjung membuka beranda dan menjelajahi event tanpa login.
2. Halaman detail event menampilkan banner, tanggal, lokasi, deskripsi, dan tombol **Beli Tiket Sekarang**.
3. Tombol membuka `/events/<slug>/tickets` untuk memilih kategori dan jumlah.
4. Pemesan mengisi data pembelian tanpa membuat akun.
5. Edge Function membuat order dan transaksi Midtrans Sandbox.
6. Setelah pembayaran, Midtrans mengarahkan pembeli ke `/payment/result` dengan token akses acak.
7. Setelah webhook mengonfirmasi pembayaran, halaman hasil menampilkan QR e-ticket.

Login tetap wajib untuk admin, organizer, dan petugas check-in. RPC lama untuk pembelian terautentikasi dipertahankan.

## Perlindungan data lama
Migration `202612050011_guest_checkout.sql` bersifat additive:
- `buyer_id` dan `owner_id` hanya dibuat nullable; nilai lama tidak diubah.
- Hash token akses guest ditambahkan; token mentah tidak disimpan di database.
- Fungsi guest order baru hanya dapat dijalankan `service_role`.
- Pembuatan pesanan tetap mengunci stok tiket dan menghitung harga dari database dalam satu transaksi.
- Kebijakan RLS untuk pembeli akun, admin, organizer, dan staf tidak diberi akses publik baru.
- Guest hanya dapat mengambil status dan QR milik pesanan jika mengetahui nomor pesanan serta token acak 256-bit yang cocok.

## Status penerapan pada project ETATIX
1. Project yang diperiksa: `vnlmfkqabjoukigslniq` (ETATIX).
2. Skema guest checkout sudah tersedia pada database live: `buyer_id` dan `owner_id` nullable, `guest_access_token_hash` tersedia, dan RPC `etx_create_guest_order_multi` aktif dengan hak eksekusi hanya untuk `service_role`. Migration `guest_checkout` tercatat pada daftar migrasi project. **Jangan jalankan ulang migration 011** pada project ini.
3. Sebelum perubahan, pemeriksaan read-only menemukan 1 pesanan lama berstatus expired dan 0 tiket terbit. Data lama tidak diubah oleh perubahan guest checkout.
4. Edge Function `etx-create-order` sudah dideploy versi 2 dengan JWT gateway nonaktif; function memvalidasi input, membuat token acak 256-bit, menyimpan hash-nya, membuat pesanan, lalu meminta Snap URL.
5. Edge Function `etx-guest-order-status` sudah dideploy versi 1 dengan JWT gateway nonaktif; akses status/QR memerlukan nomor pesanan dan token 256-bit.
6. Edge Function `etx-midtrans-webhook` sudah dideploy versi 2 dengan JWT gateway nonaktif; verifikasi signature Midtrans tetap dilakukan di dalam function.
7. Fungsi admin, organizer, `etx-checkin`, dan `etx-my-tickets` tetap menggunakan autentikasi.

## Langkah berikutnya untuk mengaktifkan website
1. Buat backup database penuh dan pastikan backup dapat dipulihkan sebelum perubahan lanjutan.
2. Deploy aplikasi Next.js dari folder proyek ini ke Vercel. Jangan menjalankan ulang migration 011 pada project live.
3. Pastikan `MIDTRANS_IS_PRODUCTION=false`, `MIDTRANS_SERVER_KEY` Sandbox, `ETATIX_SITE_URL` sesuai domain Vercel/staging, dan Payment Notification URL Midtrans mengarah ke function webhook.
4. Jika menghubungkan project lain/lingkungan baru, terapkan migration 011 satu kali setelah audit skema dan backup.

## Deploy ulang Edge Functions (hanya jika diperlukan):
   ```bash
   supabase functions deploy etx-create-order --no-verify-jwt
   supabase functions deploy etx-guest-order-status --no-verify-jwt
   supabase functions deploy etx-midtrans-webhook --no-verify-jwt
   ```
   Fungsi `etx-checkin` dan `etx-my-tickets` tidak perlu diubah dan tetap memerlukan autentikasi.

## Uji wajib di Sandbox
- Guest tanpa sesi login dapat membuka beranda, detail event, dan halaman tiket.
- Guest dapat membuat order tanpa `Authorization` user dan stok ter-reserve tepat.
- Stok tidak dapat oversell saat dua pembelian bersamaan.
- Midtrans Snap mengembalikan redirect URL dan membuka halaman pembayaran.
- Pembayaran settlement menghasilkan tiket sesuai kuantitas, satu kali saja.
- Token/nomor pesanan salah tidak dapat mengambil status atau QR.
- Guest tidak dapat membaca order/tiket melalui query Supabase langsung.
- Admin, organizer, dan petugas tetap login; organizer hanya melihat event/tiket sesuai keanggotaan; check-in tetap hanya oleh staf yang berwenang.
- Order lama tetap dapat dibaca pemiliknya dan seluruh transaksi lama tetap utuh.

## Catatan
Pengiriman email/WhatsApp otomatis belum termasuk karena proyek ini belum memiliki provider email/WhatsApp yang dikonfigurasi. Untuk saat ini QR tersedia di halaman hasil pembayaran melalui tautan akses privat. Jangan membagikan tautan tersebut.
