'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { createClient } from '@/lib/supabase-browser';

type PaymentState = { status: string; order_number: string; total_amount: number; currency: string; expires_at: string };
type IssuedTicket = { ticket_code: string; status: string; ticket_name: string };
function ResultContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order') || '';
  const access = params.get('access') || '';
  const [order, setOrder] = useState<PaymentState | null>(null);
  const [tickets, setTickets] = useState<IssuedTicket[]>([]);
  const [message, setMessage] = useState('Memeriksa status pembayaran…');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber || !access) { setMessage('Tautan akses pesanan tidak lengkap. Gunakan tautan status pesanan yang diberikan setelah checkout.'); setLoading(false); return; }
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    const supabase = createClient();
    const check = async () => {
      const { data, error } = await supabase.functions.invoke('etx-guest-order-status', {
        body: { order_number: orderNumber, access_token: access },
      });
      if (!active) return;
      if (error || !data?.success) { setMessage('Tautan pesanan tidak valid atau tidak dapat diakses. Periksa kembali tautan yang Anda gunakan.'); setLoading(false); return; }
      setOrder(data.order as PaymentState);
      setTickets((data.tickets || []) as IssuedTicket[]);
      setLoading(false);
      if (data.order.status === 'paid') setMessage('Pembayaran berhasil dikonfirmasi. E-ticket Anda sudah diterbitkan. Simpan QR Code berikut.');
      else if (data.order.status === 'expired') setMessage('Batas waktu pembayaran telah berakhir. Silakan lakukan pemesanan ulang.');
      else if (data.order.status === 'cancelled') setMessage('Pesanan ini dibatalkan.');
      else if (data.order.status === 'pending' && attempts < 30) { setMessage('Menunggu konfirmasi pembayaran dari Midtrans…'); attempts += 1; timer = setTimeout(check, 3000); }
      else setMessage('Status pesanan masih menunggu. Muat ulang halaman ini beberapa saat lagi.');
    };
    void check();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [orderNumber, access]);

  const paid = order?.status === 'paid';
  return <main className="wrap section" style={{ maxWidth: 680 }}>
    <section className="event-panel" style={{ marginTop: 38, textAlign: 'center', padding: 30, background: '#fff', color: '#172b4d' }}>
      <div style={{ fontSize: 42, marginBottom: 12 }}>{paid ? '✓' : loading ? '…' : '◷'}</div>
      <div className="eyebrow">STATUS PEMBAYARAN</div>
      <h1 style={{ fontSize: 30, margin: '12px 0', color: '#172b4d' }}>{paid ? 'Pembayaran berhasil' : 'Pemesanan Anda'}</h1>
      <p className="muted" role="status">{message}</p>
      {order && <div style={{ background: '#f3f6fc', borderRadius: 12, padding: 16, textAlign: 'left', marginTop: 22 }}>
        <p style={{ margin: '0 0 8px' }}>Nomor pesanan: <strong>{order.order_number}</strong></p>
        <p style={{ margin: '0 0 8px' }}>Total: <strong>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: order.currency || 'IDR', maximumFractionDigits: 0 }).format(Number(order.total_amount))}</strong></p>
        <p style={{ margin: 0 }}>Status: <strong>{order.status.toUpperCase()}</strong></p>
      </div>}
      {paid && tickets.map((ticket, index) => <div key={ticket.ticket_code} style={{ marginTop: 22, padding: 18, border: '1px solid #dbe3f1', borderRadius: 14, background: '#fff' }}>
        <h2 style={{ fontSize: 17, color: '#172b4d' }}>{ticket.ticket_name} · #{index + 1}</h2>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 10, padding: 14 }}>
          <QRCodeSVG value={ticket.ticket_code} size={190} level="M" includeMargin />
          <strong style={{ letterSpacing: 1, overflowWrap: 'anywhere' }}>{ticket.ticket_code}</strong>
          <small className="muted">Status tiket: {ticket.status.toUpperCase()}</small>
        </div>
      </div>)}
      <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>Simpan halaman ini atau screenshot QR Code. Jangan bagikan tautan akses pesanan dan QR Code kepada orang lain.</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
        <Link className="btn secondary" href="/events">Jelajahi event</Link>
      </div>
    </section>
  </main>;
}
export default function PaymentResultPage() {
  return <Suspense fallback={<main className="wrap section">Memuat status pembayaran…</main>}><ResultContent /></Suspense>;
}
