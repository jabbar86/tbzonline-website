// Stand-in for the store API (/store/*): only the routes the order, return
// and cart pages call, with one order per payment outcome. Used by
// checkout.e2e.mjs.
import http from 'node:http';
const KEY = 'k3y';
const TOKEN = 'test-session';
const base = (o) => ({
  status: 'processing', paymentStatus: 'paid', paymentMethod: 'online',
  subtotal: '2499.00', shippingFee: '0.00', taxAmount: '0.00', total: '2499.00',
  advanceAmount: '0.00', codFee: '0.00', advancePaidAt: null,
  placedAt: '2026-11-29T07:00:00Z', canCancel: false, shipsBy: '2026-12-01',
  shippingAddress: { fullName: 'Test Buyer', phone: '9999999999', line1: '12 MG Road', city: 'Surat', state: 'Gujarat', pincode: '395009', country: 'India' },
  items: [{ id: 'i1', productId: 'p1', productSlug: 'pakistani-suit', productName: 'Pakistani Suit', sku: 'PS-M', size: 'M', qty: 1, unitPrice: '2499.00', lineTotal: '2499.00' }],
  payments: [], statusHistory: [{ status: 'pending', note: null, createdAt: '2026-11-29T07:00:00Z' }], shipments: [],
  ...o,
});
const ORDERS = {
  'ORD-ONLINE': base({ id: 'id-online', orderNumber: 'ORD-ONLINE' }),
  // ₹1,650 of items + ₹150 COD charge = ₹1,800: ₹150 paid online, ₹1,650 cash.
  'ORD-COD': base({ id: 'id-cod', orderNumber: 'ORD-COD', paymentStatus: 'pending', paymentMethod: 'cod', subtotal: '1650.00', codFee: '150.00', total: '1800.00', advanceAmount: '150.00', advancePaidAt: '2026-11-29T07:01:00Z', canCancel: true }),
  // A second COD order the cancel test can cancel without touching ORD-COD.
  'ORD-COD-2': base({ id: 'id-cod-2', orderNumber: 'ORD-COD-2', paymentStatus: 'pending', paymentMethod: 'cod', subtotal: '1650.00', codFee: '150.00', total: '1800.00', advanceAmount: '150.00', advancePaidAt: '2026-11-29T07:01:00Z', canCancel: true }),
  'ORD-PENDING': base({ id: 'id-pending', orderNumber: 'ORD-PENDING', paymentStatus: 'pending', status: 'pending' }),
  'ORD-REFUNDED': base({ id: 'id-refunded', orderNumber: 'ORD-REFUNDED', paymentStatus: 'refunded', status: 'cancelled' }),
  'ORD-FAILED': base({ id: 'id-failed', orderNumber: 'ORD-FAILED', paymentStatus: 'pending', status: 'pending', lastAttempt: 'failed' }),
};
const byId = Object.fromEntries(Object.values(ORDERS).map((o) => [o.id, o]));
const state = (o) => ({ id: o.id, orderNumber: o.orderNumber, paymentStatus: o.paymentStatus, status: o.status, total: o.total, advancePaidAt: o.advancePaidAt, lastAttempt: o.lastAttempt ?? null });
const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const authed = req.headers.authorization === `Bearer ${TOKEN}`;
  let m;
  if (p === '/store/products/pakistani-suit/reviews' && req.method === 'POST') return send(res, 201, { id: 'r-new', status: 'pending' });
  if (p === '/store/products/pakistani-suit/reviews') return send(res, 200, { rows: [
    { id: 'r1', rating: 5, body: 'Beautiful fabric.', createdAt: '2026-11-20T10:00:00Z', customerName: 'Ayesha' },
    { id: 'r2', rating: 4, body: null, createdAt: '2026-11-18T10:00:00Z', customerName: 'Sana' },
  ] });
  // The bag is re-checked against the catalogue at checkout.
  if (p === '/store/products/pakistani-suit') return send(res, 200, { id: 'p1', slug: 'pakistani-suit', name: 'Pakistani Suit', sku: 'PS-1', sellingPrice: '1650.00', compareAtPrice: null, stockQty: 5, trackInventory: true, description: null, fabricType: null, collection: null, images: [], variants: [] });
  if (p === '/store/auth/me') return authed ? send(res, 200, { id: 'c1', email: 'buyer@example.com', fullName: 'Test Buyer', emailVerified: true }) : send(res, 401, { message: 'Unauthorized' });
  if (p === '/store/settings') return send(res, 200, { shippingFee: 0, freeShippingAbove: 0, codAdvance: 150, codEnabled: true });
  if ((m = p.match(/^\/store\/guest\/orders\/([^/]+)\/reconcile$/)) && req.method === 'POST') {
    const o = ORDERS[decodeURIComponent(m[1])];
    return o && url.searchParams.get('key') === KEY ? send(res, 200, state(o)) : send(res, 404, { message: 'Order not found' });
  }
  if ((m = p.match(/^\/store\/guest\/orders\/([^/]+)\/cancel$/)) && req.method === 'POST') {
    const o = ORDERS[decodeURIComponent(m[1])];
    if (!o || url.searchParams.get('key') !== KEY) return send(res, 404, { message: 'Order not found' });
    if (!o.canCancel) return send(res, 400, { message: 'Prepaid orders cannot be cancelled once placed, and we do not offer refunds. If there is a problem with your order, please contact us.' });
    Object.assign(o, { status: 'cancelled', canCancel: false });
    return send(res, 201, o);
  }
  if ((m = p.match(/^\/store\/guest\/orders\/([^/]+)$/))) {
    const o = ORDERS[decodeURIComponent(m[1])];
    return o && url.searchParams.get('key') === KEY ? send(res, 200, o) : send(res, 404, { message: 'Order not found' });
  }
  if ((m = p.match(/^\/store\/orders\/([^/]+)\/reconcile$/)) && req.method === 'POST') {
    if (!authed) return send(res, 401, { message: 'Unauthorized' });
    const o = ORDERS[decodeURIComponent(m[1])];
    return o ? send(res, 200, state(o)) : send(res, 404, { message: 'Order not found' });
  }
  if ((m = p.match(/^\/store\/orders\/([^/]+)$/))) {
    if (!authed) return send(res, 401, { message: 'Unauthorized' });
    const o = byId[m[1]];
    return o ? send(res, 200, o) : send(res, 404, { message: 'Order not found' });
  }
  send(res, 404, { message: 'not mocked: ' + p });
}).listen(4610, () => console.log('mock api on 4610'));
