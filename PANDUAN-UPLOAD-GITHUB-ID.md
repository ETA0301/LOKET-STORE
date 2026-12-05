# LOKET STORE — Panduan Upload GitHub

## Upload source
1. Buat repository GitHub baru (Private disarankan).
2. Ekstrak ZIP final ini.
3. Masuk ke folder `LOKET-STORE`.
4. Upload seluruh ISI folder tersebut ke root repository GitHub (termasuk `.github/`).
5. Jangan upload `.env.local`, token, password, service-role key, atau kredensial Midtrans.

## Struktur utama
- `app/` — route Next.js: homepage, katalog, detail event, tiket, checkout, pembayaran, akun, organizer, scanner, admin.
- `components/` — komponen antarmuka bersama.
- `lib/` — helper dan client Supabase.
- `public/` — aset publik.
- `supabase/migrations/` — 11 migration SQL.
- `supabase/functions/` — 5 Supabase Edge Functions.
- `legacy-reference/` — HTML versi lama untuk referensi, bukan route aktif Next.js.
- `.github/workflows/ci.yml` — pemeriksaan otomatis pada GitHub Actions.

## Setelah upload
Jalankan secara lokal atau di environment deploy:
```bash
npm install
npm run typecheck
npm run lint
npm run build
```

Atur environment variable website di Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Atur secret backend di Supabase Edge Function Secrets, bukan GitHub atau browser:
- `MIDTRANS_SERVER_KEY`
- `MIDTRANS_SIGNATURE_SECRET_KEY`
- `MIDTRANS_IS_PRODUCTION=false` untuk Sandbox
- `ETATIX_SITE_URL`

Supabase menyediakan `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` untuk Edge Functions. Jangan pernah mengekspos service-role key melalui `NEXT_PUBLIC_*`.

## Database dan deployment
Jangan menjalankan migration secara membabi buta. Periksa riwayat migration database tujuan dan backup terlebih dahulu. Migration `202612050011_guest_checkout.sql` dinyatakan sudah diterapkan pada project ETATIX yang disebutkan di dokumentasi sumber; jangan jalankan ulang di project tersebut. Deploy Edge Functions mengikuti `README.md`, `GUEST-CHECKOUT-DEPLOY-ID.md`, dan `DEPLOY-ETATIX-MY-ID.md`.

Paket ini adalah source code, bukan bukti bahwa website sudah ter-deploy atau transaksi Midtrans telah lulus uji end-to-end. Gunakan Midtrans Sandbox sampai seluruh skenario pada `CHECKLIST-QA-DEPLOY-ID.md` lulus.
