import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const sha256 = async (value: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map((b) => b.toString(16).padStart(2, '0')).join('');
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply({ error: 'METHOD_NOT_ALLOWED' }, 405);
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return reply({ error: 'SERVICE_CONFIGURATION_MISSING' }, 503);
  try {
    const body = await req.json();
    const orderNumber = typeof body?.order_number === 'string' ? body.order_number.trim() : '';
    const access = typeof body?.access_token === 'string' ? body.access_token : '';
    if (!/^ETX-[A-F0-9]{12}$/.test(orderNumber) || !/^[a-f0-9]{64}$/.test(access)) return reply({ error: 'INVALID_GUEST_ACCESS' }, 400);
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const hash = await sha256(access);
    const { data: order, error } = await admin.from('etx_orders')
      .select('id,order_number,status,total_amount,currency,expires_at,event_id,buyer_name')
      .eq('order_number', orderNumber).eq('guest_access_token_hash', hash).is('buyer_id', null).maybeSingle();
    if (error || !order) return reply({ error: 'GUEST_ORDER_NOT_FOUND' }, 404);
    let tickets: Array<{ ticket_code: string; status: string; ticket_name: string }> = [];
    if (order.status === 'paid') {
      const { data: items } = await admin.from('etx_order_items').select('id,ticket_name').eq('order_id', order.id);
      const itemIds = (items || []).map((item) => item.id);
      if (itemIds.length) {
        const { data: issued } = await admin.from('etx_issued_tickets').select('ticket_code,status,order_item_id').in('order_item_id', itemIds).order('created_at');
        const names = new Map((items || []).map((item) => [item.id, item.ticket_name]));
        tickets = (issued || []).map((ticket) => ({ ticket_code: ticket.ticket_code, status: ticket.status, ticket_name: names.get(ticket.order_item_id) || 'Tiket' }));
      }
    }
    return reply({ success: true, order: { order_number: order.order_number, status: order.status, total_amount: order.total_amount, currency: order.currency, expires_at: order.expires_at }, tickets });
  } catch (error) {
    console.error('etx-guest-order-status failed', error);
    return reply({ error: 'INTERNAL_SERVER_ERROR' }, 500);
  }
});
