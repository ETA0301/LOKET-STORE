# Changelog — 5 Desember 2026

- Memisahkan typecheck Next.js dan Supabase Edge Functions Deno melalui `tsconfig.json` dan script `typecheck:functions`.
- Memperbarui GitHub Actions: Node 22, Deno 2, typecheck Next.js, Deno check, ESLint, dan production build. Cache npm dihapus karena arsip tidak menyertakan lockfile.
- Memperketat webhook Midtrans: wajib menggunakan `MIDTRANS_SIGNATURE_SECRET_KEY`, tanpa fallback ke Server Key; digest dibandingkan secara constant-time.
- Menambahkan rencana pengujian Midtrans Sandbox.
- Memperbarui README dan status QA dengan batas verifikasi yang sebenarnya. Tidak mengklaim build, typecheck, atau transaksi Sandbox lulus ketika dependency/credential tidak tersedia.
