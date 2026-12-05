/**
 * Browser test of what a customer sees after paying: the "Order placed"
 * celebration (online and COD advance, guest and signed in), the failure
 * notice, and the cases that must show neither. Runs the real shop in
 * `next dev` against e2e/mock-api.mjs, so no Cashfree or database is used.
 *
 *   npm run test:e2e
 *
 * First time only: npx playwright-core install chromium-headless-shell
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { chromium } from 'playwright-core';

const __dirname = import.meta.dirname;

const ROOT = path.resolve(__dirname, '..');
const SITE_PORT = 3610;
const API_PORT = 4610;
const SITE = `http://localhost:${SITE_PORT}`;

function portInUse(port) {
  return new Promise((resolve) => {
    const socket = net.connect(port, '127.0.0.1');
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

async function waitFor(url, ms = 180000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function startServers() {
  // `next dev` shares .next with the usual dev server: never run alongside it.
  if (await portInUse(4200)) {
    throw new Error('The website dev server (port 4200) is running. Stop it first, then run this again.');
  }
  for (const port of [SITE_PORT, API_PORT]) {
    if (await portInUse(port)) throw new Error(`Port ${port} is busy.`);
  }
  const api = spawn(process.execPath, [path.join(__dirname, 'mock-api.mjs')], { stdio: 'ignore' });
  const site = spawn('npx', ['next', 'dev', '-p', String(SITE_PORT)], {
    cwd: ROOT,
    env: { ...process.env, API_URL: `http://localhost:${API_PORT}` },
    stdio: 'ignore',
    detached: true,
  });
  const stop = () => {
    api.kill();
    try { process.kill(-site.pid); } catch {}
  };
  process.on('exit', stop);
  process.on('SIGINT', () => { stop(); process.exit(130); });
  await waitFor(`http://localhost:${API_PORT}/store/settings`);
  await waitFor(`${SITE}/`);
  // Compile the pages under test once, so the timed checks are not racing it.
  for (const p of ['/orders/ORD-ONLINE?key=k3y', '/cart?unpaid=ORD-FAILED', '/checkout/return?order=ORD-REFUNDED&key=k3y']) {
    await fetch(SITE + p).catch(() => {});
  }
  return stop;
}

const OUT = path.join(__dirname, 'output') + '/';
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

async function page(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport ?? { width: 1280, height: 900 }, reducedMotion: opts.reducedMotion ?? 'no-preference' });
  if (opts.signedIn) await ctx.addCookies([{ name: 'tbz_customer_session', value: 'test-session', url: SITE }]);
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', (e) => errors.push(e.message));
  return { ctx, p, errors };
}
const failure = (p) => p.locator('[role="status"]:has-text("Payment did not go through")');
const ITEM = { productId: 'p1', slug: 'pakistani-suit', name: 'Pakistani Suit', price: '2499.00', qty: 1, image: null, size: 'M' };
const celebration = (p) => p.locator('[role="status"]:has-text("Order placed")');

(async () => {
  const stop = await startServers();
  const browser = await chromium.launch();

  // 1. Guest, paid online: return page -> order page with ?paid=1 -> celebration.
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/'); // seed a guest bag in this tab, as checkout leaves it
    await p.evaluate(() => { sessionStorage.setItem('tbz_cart', JSON.stringify([{ productId: 'p1', qty: 1 }])); sessionStorage.setItem('tbz_cart_pending', '1'); });
    await p.goto(SITE + '/checkout/return?order=ORD-ONLINE&key=k3y');
    await p.waitForURL(/\/orders\/ORD-ONLINE/, { timeout: 15000 }).catch(() => {});
    const u = new URL(p.url());
    check('guest online: return page redirects to the order with paid=1', u.pathname === '/orders/ORD-ONLINE' && u.searchParams.get('paid') === '1', p.url());
    await p.waitForTimeout(900);
    check('guest online: celebration visible', await celebration(p).isVisible());
    check('guest online: shows order number', await celebration(p).getByText('ORD-ONLINE').isVisible());
    check('guest online: says "Payment received."', await celebration(p).getByText('Payment received.').isVisible());
    const pieces = await p.locator('.celebrate-burst span').count();
    const visibleMid = await p.$$eval('.celebrate-burst span', (s) => s.filter((e) => Number(getComputedStyle(e).opacity) > 0.05).length);
    check('guest online: 28 confetti pieces, flying mid-animation', pieces === 28 && visibleMid > 10, `${visibleMid}/${pieces} visible at 0.9s`);
    await p.screenshot({ path: OUT + 'guest-online-mid.png' });
    await p.waitForTimeout(2500);
    const visibleEnd = await p.$$eval('.celebrate-burst span', (s) => s.filter((e) => Number(getComputedStyle(e).opacity) > 0.01).length);
    const tick = await p.$eval('.celebrate-tick', (e) => getComputedStyle(e).strokeDashoffset);
    check('guest online: confetti gone and tick fully drawn at the end', visibleEnd === 0 && parseFloat(tick) === 0, `confetti left ${visibleEnd}, tick offset ${tick}`);
    const bag = await p.evaluate(() => [sessionStorage.getItem('tbz_cart'), sessionStorage.getItem('tbz_cart_pending')]);
    check('guest online: bag emptied after payment', (bag[0] === '[]' || bag[0] === null) && bag[1] === null, JSON.stringify(bag));
    await p.screenshot({ path: OUT + 'guest-online-end.png', fullPage: true });
    check('guest online: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 2. Guest COD: advance wording and the cash balance.
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/checkout/return?order=ORD-COD&key=k3y');
    await p.waitForURL(/\/orders\/ORD-COD/, { timeout: 15000 }).catch(() => {});
    check('guest COD: redirected with paid=1', p.url().includes('/orders/ORD-COD') && p.url().includes('paid=1'), p.url());
    await p.waitForTimeout(2000);
    const text = await celebration(p).innerText();
    check('guest COD: says "COD charge received" and ₹1,650 cash due', text.includes('COD charge received.') && text.includes('₹1,650'), text.replace(/\s+/g, ' ').slice(0, 160));
    const summary = await p.locator('main').innerText();
    check('guest COD: order shows the ₹150 charge and ₹1,800 total', summary.includes('Cash on delivery charge') && summary.includes('₹1,800'));
    check('guest COD: no browser errors', errors.length === 0, errors.join(' | '));
    await p.screenshot({ path: OUT + 'guest-cod-end.png' });

    // Optional review popup: opens after the celebration, asks a guest to sign in.
    const popup = p.locator('dialog.review-popup');
    await popup.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    check('review popup (guest): opens after the order', await popup.isVisible());
    check('review popup (guest): stars, quick comments and a comment box', (await popup.locator('input[name=rating]').count()) === 5 && (await popup.getByRole('button', { name: 'Beautiful design' }).isVisible()) && (await popup.locator('textarea[name=body]').isVisible()));
    check('review popup (guest): says it will ask to sign in', (await popup.innerText()).includes('sign in'));
    await p.screenshot({ path: OUT + 'review-popup-guest.png' });
    await popup.getByRole('button', { name: 'Maybe later' }).click();
    check('review popup: Maybe later closes it', !(await popup.isVisible()));
    await p.reload();
    await p.waitForTimeout(3000);
    check('review popup: not shown again on refresh', !(await p.locator('dialog.review-popup').isVisible()));
    check('review popup (guest): no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 2b. Guest fills the popup in: kept, then asked to sign in.
  {
    const { ctx, p } = await page(browser);
    await p.goto(SITE + '/orders/ORD-COD?key=k3y&paid=1');
    const popup = p.locator('dialog.review-popup');
    await popup.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
    await popup.locator('label:has(input[name=rating][value="5"])').click();
    await popup.getByRole('button', { name: 'Beautiful design' }).click();
    await popup.getByRole('button', { name: 'Great value' }).click();
    check('review popup: chips fill the comment', (await popup.locator('textarea[name=body]').inputValue()) === 'Beautiful design. Great value');
    await popup.getByRole('button', { name: 'Sign in to submit' }).click();
    await p.waitForURL(/\/login/, { timeout: 10000 }).catch(() => {});
    const u = new URL(p.url());
    check('review popup (guest): submit goes to sign in, back to the review form', u.pathname === '/login' && u.searchParams.get('next') === '/product/pakistani-suit', p.url());
    const pending = JSON.parse(await p.evaluate(() => localStorage.getItem('tbz_review_pending')) ?? 'null');
    check('review popup (guest): rating and comment kept for after sign-in', JSON.stringify(pending?.draft) === JSON.stringify({ slug: 'pakistani-suit', rating: 5, body: 'Beautiful design. Great value' }) && pending?.items?.[0]?.productSlug === 'pakistani-suit', JSON.stringify(pending));
    await p.goto(SITE + '/');
    await p.waitForTimeout(2500);
    check('pending review: not asked while still signed out', !(await p.locator('dialog.review-popup').isVisible()));
    await ctx.close();
  }

  // 3. Signed in, paid: lands on /account/orders/:id?paid=1 with the celebration.
  {
    const { ctx, p, errors } = await page(browser, { signedIn: true });
    await p.goto(SITE + '/checkout/return?order=ORD-ONLINE');
    await p.waitForURL(/\/account\/orders\//, { timeout: 15000 }).catch(() => {});
    check('signed in: redirected to account order with paid=1', p.url().includes('/account/orders/id-online') && p.url().includes('paid=1'), p.url());
    await p.waitForTimeout(1500);
    check('signed in: celebration visible', await celebration(p).isVisible());
    const popup = p.locator('dialog.review-popup');
    await popup.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    await popup.locator('label:has(input[name=rating][value="4"])').click();
    await popup.getByRole('button', { name: 'Lovely colour' }).click();
    await p.screenshot({ path: OUT + 'review-popup-signed-in.png' });
    await popup.getByRole('button', { name: 'Submit review' }).click();
    await popup.getByText('Thank you!').waitFor({ timeout: 10000 }).catch(() => {});
    check('review popup (signed in): submits right there and says thank you', await popup.getByText('Thank you!').isVisible());
    await p.keyboard.press('Escape');
    check('review popup (signed in): Esc closes it', !(await popup.isVisible()));
    check('signed in: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 3b. Signed in later: asked to submit what they wrote as a guest.
  const ITEMS = [{ id: 'i1', productSlug: 'pakistani-suit', productName: 'Pakistani Suit' }];
  {
    const { ctx, p, errors } = await page(browser, { signedIn: true });
    await p.goto(SITE + '/about');
    await p.evaluate((items) => localStorage.setItem('tbz_review_pending', JSON.stringify({ items, draft: { slug: 'pakistani-suit', rating: 5, body: 'Beautiful design. Great value' }, putOff: 0 })), ITEMS);
    await p.goto(SITE + '/');
    const popup = p.locator('dialog.review-popup');
    await popup.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
    check('pending review (with data): popup after sign-in asks to submit', await popup.getByText('Submit your review').isVisible());
    const checked = await popup.locator('input[name=rating]:checked').getAttribute('value').catch(() => null);
    const body = await popup.locator('textarea[name=body]').inputValue().catch(() => '');
    check('pending review (with data): rating and comment filled in', checked === '5' && body === 'Beautiful design. Great value', `${checked} / ${body}`);
    await p.screenshot({ path: OUT + 'review-pending-with-data.png' });
    await popup.getByRole('button', { name: 'Submit review' }).click();
    await popup.getByText('Thank you!').waitFor({ timeout: 10000 }).catch(() => {});
    check('pending review (with data): submitted, thank you', await popup.getByText('Thank you!').isVisible());
    check('pending review: cleared after submitting', (await p.evaluate(() => localStorage.getItem('tbz_review_pending'))) === null);
    check('pending review: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }
  {
    const { ctx, p } = await page(browser, { signedIn: true });
    await p.goto(SITE + '/about');
    await p.evaluate((items) => localStorage.setItem('tbz_review_pending', JSON.stringify({ items, draft: null, putOff: 0 })), ITEMS);
    await p.goto(SITE + '/');
    const popup = p.locator('dialog.review-popup');
    await popup.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
    check('pending review (no data): popup after sign-in, empty, asks to review', (await popup.getByText('Review your order').isVisible()) && (await popup.locator('input[name=rating]:checked').count()) === 0 && (await popup.locator('textarea[name=body]').inputValue()) === '');
    await p.screenshot({ path: OUT + 'review-pending-empty.png' });
    await popup.getByRole('button', { name: 'Maybe later' }).click();
    await p.goto(SITE + '/about');
    await p.waitForTimeout(2500);
    check('pending review: shown once per visit', !(await p.locator('dialog.review-popup').isVisible()));
    const kept = JSON.parse(await p.evaluate(() => localStorage.getItem('tbz_review_pending')) ?? 'null');
    check('pending review: "Maybe later" asks once more next visit, then stops', kept?.putOff === 1, JSON.stringify(kept));
    await ctx.close();
  }

  // 3c. COD orders can be cancelled before they ship; the COD charge is kept.
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/orders/ORD-ONLINE?key=k3y');
    await p.waitForTimeout(800);
    check('cancel: no Cancel order button on a prepaid order', (await p.getByRole('button', { name: 'Cancel order' }).count()) === 0);
    await p.goto(SITE + '/orders/ORD-COD-2?key=k3y');
    const cancel = p.getByRole('button', { name: 'Cancel order' });
    await cancel.waitFor({ timeout: 8000 }).catch(() => {});
    check('cancel: COD order shows Cancel order', await cancel.isVisible());
    await cancel.click();
    const text = await p.locator('main').innerText();
    check('cancel: confirm says the ₹150 COD charge is non-refundable', text.includes('The ₹150 COD charge you paid online is non-refundable, and no cash will be collected.'), text.replace(/\s+/g, ' ').slice(0, 0));
    await p.screenshot({ path: OUT + 'cod-cancel-confirm.png' });
    await p.getByRole('button', { name: 'Yes, cancel order' }).click();
    await p.getByText('This order was cancelled.').waitFor({ timeout: 10000 }).catch(() => {});
    const after = await p.locator('main').innerText();
    check('cancel: cancelled notice keeps the ₹150, no cash collected', after.includes('This order was cancelled. The ₹150 COD charge paid online is non-refundable, and no cash will be collected.'), after.replace(/\s+/g, ' ').slice(0, 200));
    check('cancel: no Cancel order button once cancelled', (await p.getByRole('button', { name: 'Cancel order' }).count()) === 0);
    check('cancel: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 4. Opening an order normally (no paid=1) shows no celebration.
  {
    const { ctx, p } = await page(browser);
    await p.goto(SITE + '/orders/ORD-ONLINE?key=k3y');
    await p.waitForTimeout(800);
    check('plain order link: no celebration', (await celebration(p).count()) === 0 && (await p.locator('.celebrate-burst').count()) === 0);
    await p.waitForTimeout(2000);
    check('plain order link: no review popup', (await p.locator('dialog.review-popup').count()) === 0);
    await ctx.close();
  }

  // 5. Unpaid outcomes never celebrate.
  {
    const { ctx, p } = await page(browser);
    await p.goto(SITE + '/checkout/return?order=ORD-PENDING&key=k3y');
    await p.getByRole('heading', { name: 'Payment not completed yet' }).waitFor({ timeout: 15000 }).catch(() => {});
    check('pending payment: "Payment not completed yet", no celebration', (await p.getByRole('heading', { name: 'Payment not completed yet' }).isVisible()) && (await celebration(p).count()) === 0);
    await p.goto(SITE + '/checkout/return?order=ORD-FAILED&key=k3y');
    await p.waitForURL(/\/cart\?unpaid=/, { timeout: 15000 }).catch(() => {});
    check('failed payment: back to the bag, no celebration', p.url().includes('/cart?unpaid=ORD-FAILED') && (await celebration(p).count()) === 0, p.url());
    await ctx.close();
  }

  // 6. Reduced motion: finished tick straight away, no confetti.
  {
    const { ctx, p } = await page(browser, { reducedMotion: 'reduce' });
    await p.goto(SITE + '/orders/ORD-ONLINE?key=k3y&paid=1');
    await p.waitForTimeout(150);
    const burst = await p.$eval('.celebrate-burst', (e) => getComputedStyle(e).display);
    const tick = await p.$eval('.celebrate-tick', (e) => getComputedStyle(e).strokeDashoffset);
    const textOpacity = await p.$eval('.celebrate-text', (e) => getComputedStyle(e).opacity);
    check('reduced motion: no confetti, tick drawn, text shown immediately', burst === 'none' && parseFloat(tick) === 0 && textOpacity === '1', `burst ${burst}, tick ${tick}, text opacity ${textOpacity}`);
    await ctx.close();
  }

  // 7. Phone width: fits, no sideways scroll even with confetti flying.
  {
    const { ctx, p } = await page(browser, { viewport: { width: 375, height: 812 } });
    await p.goto(SITE + '/orders/ORD-COD?key=k3y&paid=1');
    await p.waitForTimeout(1000);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await p.screenshot({ path: OUT + 'phone-mid.png' });
    check('phone (375px): no horizontal scroll during the burst', overflow <= 0, `overflow ${overflow}px`);
    await ctx.close();
  }

  // 7b. Checkout summary: COD adds ₹150 on top (₹1,650 -> ₹1,800).
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/');
    await p.evaluate((item) => sessionStorage.setItem('tbz_cart', JSON.stringify([item])), { ...ITEM, price: '1650.00' });
    await p.goto(SITE + '/checkout');
    // main dl: the checkout summary, not the (closed) bag drawer's.
    const summary = () => p.locator('main dl').first().innerText().then((t) => t.replace(/\s+/g, ' '));
    // Wait until the page is interactive, then pick COD and wait for it to apply.
    await p.getByRole('button', { name: 'Pay ₹1,650' }).waitFor({ timeout: 15000 }).catch(() => {});
    await p.getByText('Cash on delivery', { exact: true }).click();
    await p.getByText('Cash on delivery charge').waitFor({ timeout: 10000 }).catch(() => {});
    const cod = await summary();
    check('checkout COD: ₹150 charge, ₹1,800 total, ₹150 now, ₹1,650 cash',
      /Cash on delivery charge ₹150/.test(cod) && /Total ₹1,800/.test(cod) && /Pay now online \(COD charge\) ₹150/.test(cod) && /Pay in cash on delivery ₹1,650/.test(cod), cod);
    check('checkout COD: button says Pay ₹150 & place COD order', await p.getByRole('button', { name: 'Pay ₹150 & place COD order' }).isVisible());
    await p.screenshot({ path: OUT + 'checkout-cod.png', fullPage: true });
    await p.getByText('Pay online', { exact: true }).click();
    await p.getByText('Cash on delivery charge').waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
    const online = await summary();
    check('checkout online: no charge, ₹1,650 total', !/Cash on delivery charge/.test(online) && /Total ₹1,650/.test(online), online);
    check('checkout: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 7c. COD charge is per piece: two dresses add ₹300.
  {
    const { ctx, p } = await page(browser);
    await p.goto(SITE + '/');
    await p.evaluate((item) => sessionStorage.setItem('tbz_cart', JSON.stringify([item])), { ...ITEM, price: '1650.00', qty: 2 });
    await p.goto(SITE + '/checkout');
    await p.getByRole('button', { name: 'Pay ₹3,300' }).waitFor({ timeout: 15000 }).catch(() => {});
    await p.getByText('Cash on delivery', { exact: true }).click();
    await p.getByText('Cash on delivery charge').waitFor({ timeout: 10000 }).catch(() => {});
    const two = (await p.locator('main dl').first().innerText()).replace(/\s+/g, ' ');
    check('checkout COD, 2 dresses: ₹300 charge (2 × ₹150), ₹3,600 total, ₹300 now, ₹3,300 cash',
      /Cash on delivery charge \(2 × ₹150\) ₹300/.test(two) && /Total ₹3,600/.test(two) && /Pay now online \(COD charge\) ₹300/.test(two) && /Pay in cash on delivery ₹3,300/.test(two), two);
    check('checkout COD, 2 dresses: button says Pay ₹300', await p.getByRole('button', { name: 'Pay ₹300 & place COD order' }).isVisible());
    await p.screenshot({ path: OUT + 'checkout-cod-2.png', fullPage: true });
    await ctx.close();
  }

  // 7d. Product page tells Google the rating and the reviews behind it.
  {
    const { ctx, p } = await page(browser);
    await p.goto(SITE + '/product/pakistani-suit');
    const ld = JSON.parse((await p.locator('script[type="application/ld+json"]').first().textContent()) || '{}');
    check('product data: aggregateRating 4.5 from 2 reviews', ld.aggregateRating?.ratingValue === '4.5' && ld.aggregateRating?.reviewCount === 2, JSON.stringify(ld.aggregateRating));
    check('product data: the 2 reviews with author, stars and date', Array.isArray(ld.review) && ld.review.length === 2 && ld.review[0].author?.name === 'Ayesha' && ld.review[0].reviewRating?.ratingValue === 5 && ld.review[0].datePublished === '2026-11-20', JSON.stringify(ld.review?.[0]));
    await ctx.close();
  }

  // 8. Failed payment: cart shows the animated failure, bag comes back.
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/');
    await p.evaluate((item) => { sessionStorage.setItem('tbz_cart', '[]'); sessionStorage.setItem('tbz_cart_pending', JSON.stringify({ orderNumber: 'ORD-FAILED', key: 'k3y', items: [item], at: Date.now() })); }, ITEM);
    await p.goto(SITE + '/checkout/return?order=ORD-FAILED&key=k3y');
    await p.waitForURL(/\/cart\?unpaid=/, { timeout: 15000 }).catch(() => {});
    check('failed: lands on the cart with unpaid=ORD-FAILED', p.url().includes('/cart?unpaid=ORD-FAILED'), p.url());
    await p.waitForTimeout(700);
    check('failed: animated failure notice visible with the order number', (await failure(p).isVisible()) && (await failure(p).getByText('ORD-FAILED').isVisible()));
    check('failed: no confetti on a failure', (await p.locator('.celebrate-burst').count()) === 0);
    await p.screenshot({ path: OUT + 'failed-mid.png' });
    await p.waitForTimeout(2000);
    const marks = await p.$$eval('.failed-badge .celebrate-tick', (els) => els.map((e) => parseFloat(getComputedStyle(e).strokeDashoffset)));
    check('failed: both strokes of the cross drawn at the end', marks.length === 2 && marks.every((m) => m === 0), JSON.stringify(marks));
    const bag = await p.evaluate(() => JSON.parse(sessionStorage.getItem('tbz_cart') || '[]').length);
    check('failed: the bag is given back', bag === 1 && (await p.getByText('Pakistani Suit').first().isVisible()), `items ${bag}`);
    await p.screenshot({ path: OUT + 'failed-end.png', fullPage: true });
    check('failed: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 9. Terminal "did not go through" page (e.g. refunded) uses the same notice.
  {
    const { ctx, p, errors } = await page(browser);
    await p.goto(SITE + '/checkout/return?order=ORD-REFUNDED&key=k3y');
    await p.waitForTimeout(2000);
    check('not paid page: animated failure notice and Continue shopping', (await failure(p).isVisible()) && (await p.getByRole('link', { name: 'Continue shopping' }).isVisible()));
    await p.screenshot({ path: OUT + 'not-paid-end.png' });
    check('not paid page: no browser errors', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 10. Failure at phone width with reduced motion: still, and fits.
  {
    const { ctx, p } = await page(browser, { viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
    await p.goto(SITE + '/cart?unpaid=ORD-FAILED');
    await p.waitForTimeout(200);
    const anim = await p.$eval('.failed-badge', (e) => getComputedStyle(e).animationName);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('failed, reduced motion on a phone: no shake, no sideways scroll', anim === 'none' && overflow <= 0, `animation ${anim}, overflow ${overflow}px`);
    await ctx.close();
  }

  await browser.close();
  stop();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
