# Upgrade LOKET STORE — Marketplace Ticketing

## Tujuan
Mengubah pengalaman storefront LOKET STORE menjadi marketplace pembelian tiket yang terinspirasi dari pola navigasi dan katalog Artatix, dengan identitas, kode, dan aset milik LOKET STORE sendiri.

## Perubahan frontend
- Homepage menampilkan hero marketplace, rekomendasi event, event laris berdasarkan jumlah tiket terjual, kategori, event terdekat, dan jelajah wilayah.
- Kartu event menampilkan poster, kategori, tanggal, kota, dan harga tiket aktif termurah yang masih memiliki stok.
- Katalog `/events` menampilkan filter kategori dan kartu event dengan informasi harga.
- Pencarian katalog mencocokkan judul event, kategori, dan kota. Pilihan wilayah diarahkan ke daftar kota terkait.
- Header desktop memiliki navigasi utama; perangkat mobile menggunakan bottom navigation.
- Logo menggunakan `public/logo.svg`; referensi WebP lama yang tidak ada di paket tidak lagi dipanggil.
- Metadata website dan dokumentasi diselaraskan dengan identitas LOKET STORE.

## Alur pembelian yang dipertahankan
1. Pengunjung membuka katalog dan memilih event.
2. Detail event menampilkan informasi dan tombol pembelian.
3. Pembeli memilih kategori dan jumlah tiket.
4. Pembeli mengisi data tanpa perlu login.
5. Edge Function `etx-create-order` membuat pesanan dan meminta transaksi Midtrans.
6. Pembayaran diproses di Midtrans; webhook memverifikasi pembayaran dan menerbitkan e-ticket.
7. Halaman hasil pembayaran menampilkan QR e-ticket melalui token akses privat.

## Batas perubahan
- Tidak ada perubahan pada migration SQL, tabel, RLS, RPC, atau database.
- Tidak ada perubahan pada Supabase Edge Functions.
- Tidak ada perubahan pada kredensial Midtrans atau konfigurasi Supabase.
- Halaman admin, organizer, scanner, login, dan tiket saya dipertahankan.

## Pemeriksaan
- Transpilasi sintaks TypeScript/TSX berhasil untuk 20 file aplikasi dan komponen.
- Kurung kurawal stylesheet seimbang.
- Build Next.js penuh dan ESLint belum dapat dijalankan di lingkungan pengerjaan karena dependency belum terpasang dan akses ke npm registry mengalami kegagalan DNS (`EAI_AGAIN`). Jalankan `npm install`, `npm run typecheck`, `npm run lint`, dan `npm run build` pada komputer/deployment environment sebelum dipublikasikan.
- Uji transaksi end-to-end tetap harus dilakukan menggunakan Midtrans Sandbox dan Supabase project yang dikonfigurasi.
