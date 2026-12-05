# Rencana Uji Midtrans Snap Sandbox — LOKET STORE

Dokumen ini adalah prosedur uji; transaksi belum dijalankan dari paket audit ini karena Sandbox credentials dan Supabase staging belum disediakan.

## Konfigurasi wajib

1. Pastikan akun Midtrans berada pada mode Sandbox.
2. Ambil Sandbox Server Key dan Signature Secret Key dari Midtrans Dashboard → Settings → Access Keys.
3. Simpan hanya di Supabase → Edge Functions → Secrets:
   - `MIDTRANS_SERVER_KEY`
   - `MIDTRANS_SIGNATURE_SECRET_KEY`
   - `MIDTRANS_IS_PRODUCTION=false`
   - `ETATIX_SITE_URL=https://domain-staging-anda`
4. Pastikan Supabase menyediakan `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` untuk Edge Functions.
5. Deploy `etx-create-order`, `etx-guest-order-status`, dan `etx-midtrans-webhook` setelah migration yang dibutuhkan tersedia.
6. Atur Payment Notification URL Midtrans Sandbox ke `https://PROJECT_REF.supabase.co/functions/v1/etx-midtrans-webhook`.
7. Pastikan kanal QRIS tersedia/aktif pada konfigurasi akun Sandbox.

## Skenario uji

| No. | Skenario | Hasil yang diharapkan |
|---|---|---|
| 1 | Checkout satu kategori tiket | Order pending tercatat; Snap redirect URL diberikan |
| 2 | Selesaikan pembayaran metode Sandbox yang tersedia | Midtrans mengirim notifikasi; order menjadi paid |
| 3 | Pembayaran sukses | E-ticket dibuat satu per kuantitas pembelian; halaman status menampilkan QR |
| 4 | Tutup/batalkan pembayaran | Order tidak menjadi paid; status pembayaran mengikuti notifikasi |
| 5 | Biarkan transaksi melewati expiry | Order expired dan kuota reservasi dilepas |
| 6 | Kirim notifikasi duplikat | Respons idempotent; tiket tidak terbit dua kali |
| 7 | Ubah signature | Webhook menolak dengan 401 `INVALID_SIGNATURE` |
| 8 | Ubah gross amount | Webhook menolak dengan 400 `AMOUNT_MISMATCH` |
| 9 | Scan QR tiket yang valid | Check-in diterima satu kali |
| 10 | Scan QR yang sama lagi | Ditolak sebagai sudah digunakan/check-in |

## Catatan keamanan

- Jangan kirim Server Key, Signature Secret Key, atau service-role key ke browser, GitHub, chat publik, maupun variabel `NEXT_PUBLIC_*`.
- Webhook hanya menerima `MIDTRANS_SIGNATURE_SECRET_KEY`; tidak ada fallback ke Server Key.
- Redirect browser bukan bukti pembayaran. Status paid harus berasal dari webhook yang signature-nya valid.
- Jangan beralih ke Production sampai semua skenario di atas berhasil di staging.
