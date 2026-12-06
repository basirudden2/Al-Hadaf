// Local investment-pool test. Uses an in-memory SQLite database behind a tiny
// D1-shaped wrapper. It never touches the live database or any credential.
// Run: node tests/investments.test.mjs
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dir = mkdtempSync(join(tmpdir(), 'alhadaf-investments-'));
const workerPath = join(dir, 'worker.mjs');
copyFileSync(new URL('../worker.js', import.meta.url), workerPath);
const worker = (await import(workerPath)).default;

const sqlite = new DatabaseSync(':memory:');
class Statement {
  constructor(sql, params = []) { this.sql = sql; this.params = params; }
  bind(...params) { return new Statement(this.sql, params.map(v => v === undefined ? null : v)); }
  async all() { return { results: sqlite.prepare(this.sql).all(...this.params) }; }
  async first() { return sqlite.prepare(this.sql).get(...this.params) || null; }
  async run() {
    const r = sqlite.prepare(this.sql).run(...this.params);
    return { meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } };
  }
}
const env = {
  ADMIN_PASSWORD: 'local-test-only',
  DB: {
    prepare: sql => new Statement(sql),
    batch: async statements => { const out = []; for (const s of statements) out.push(await s.run()); return out; }
  },
  ASSETS: { fetch: async () => new Response('asset') },
  IMAGES: { get: async () => null, put: async () => {}, delete: async () => {} }
};
const ctx = { waitUntil() {} };
let cookie = '';
async function call(path, method = 'GET', body) {
  const res = await worker.fetch(new Request('https://local.test' + path, {
    method,
    headers: { 'x-admin': '1', 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  }), env, ctx);
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const data = await res.json().catch(() => null);
  assert.ok(res.ok, `${method} ${path} -> ${res.status}: ${JSON.stringify(data)}`);
  return data;
}
const sql = (text, ...params) => sqlite.prepare(text).run(...params);
const one = (text, ...params) => sqlite.prepare(text).get(...params);

await call('/api/admin/login', 'POST', { username: '', password: 'local-test-only' });
sql("INSERT INTO settings (key, value) VALUES ('finance', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  JSON.stringify({ courier_inside: 0, courier_outside: 0, cod_fee_pct: 0 }));
const productId = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-TEST', 'Test thobe', 2100)").lastInsertRowid);
const sizeM = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'M/56', 60)", productId).lastInsertRowid);
const sizeL = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'L/58', 90)", productId).lastInsertRowid);
const sizeXL = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'XL/60', 90)", productId).lastInsertRowid);
function order(no, day, sizeId, size, qty, price, status = 'delivered') {
  sql(`INSERT INTO orders (order_no, created_at, name, phone, address, area, payment, items, subtotal, delivery, total, status, lang,
       discount, bundle_off, channel, delivery_mode, paid_amount, cancel_type, courier_cost)
     VALUES (?, ?, 'Test', '01000000000', 'Dhaka', 'inside', 'cod', ?, ?, 0, ?, ?, 'en', 0, 0, 'website', 'courier', 0, '', 0)`,
    no, `${day} 04:00:00`, JSON.stringify([{ code: 'AH-TEST', sizeId, size, qty, price }]), qty * price, qty * price, status);
}

// Investor A: the pooled example from the owner (150k + 250k own = 400k).
const a = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor A', capital: 150000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01'
});
const pool1 = await call('/api/admin/investments/pools', 'POST', {
  name: 'Pool 1', contributions: [
    { source_type: 'investor', investment_id: a.id, amount: 150000, contribution_date: '2026-01-01' },
    { source_type: 'own', contributor_name: 'Own capital', amount: 250000, contribution_date: '2026-01-01' }
  ]
});
await call(`/api/admin/investments/pools/${pool1.id}/lots`, 'POST', {
  size_id: sizeM, qty: 40, unit_cost: 1000, purchase_date: '2026-01-01'
});
order('T1', '2026-01-10', sizeM, 'M/56', 40, 2000); // pool net = 40,000
await call('/api/admin/investments/sync', 'POST', {});
let data = await call('/api/admin/investments');
let p1 = data.pools.find(p => p.id === pool1.id);
assert.equal(p1.summary.realizedNet, 40000);
assert.equal(p1.contributions.find(c => c.investment_id === a.id).funding_pct, 37.5);
assert.equal(p1.contributions.find(c => c.investment_id === a.id).attributable_net, 15000);
assert.equal(p1.contributions.find(c => c.investment_id === a.id).share_amount, 3750);
assert.equal(one('SELECT stock FROM product_sizes WHERE id=?', sizeM).stock, 60, 'lot must not change stock');

// Settlement snapshot + payout ledger: same profit cannot be due twice.
const settlement = await call(`/api/admin/investments/pools/${pool1.id}/settle`, 'POST', { period_end: '2026-01-31' });
assert.equal(settlement.poolNet, 40000);
await call(`/api/admin/investments/${a.id}/payouts`, 'POST', {
  day: '2026-02-01', amount: 3750, pool_id: pool1.id, settlement_id: settlement.id
});
data = await call('/api/admin/investments');
assert.equal(data.investments.find(i => i.id === a.id).summary.profitDue, 0);

// Investor B: generic large capital and different percentages. Own stock beyond
// the 10-piece lot must not be allocated even though the order is for 100.
const b = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor B', capital: 1000000, profit_pct: 40, loss_pct: 50, start_date: '2026-01-01'
});
const pool2 = await call('/api/admin/investments/pools', 'POST', {
  name: 'Pool 2', contributions: [
    { source_type: 'investor', investment_id: b.id, amount: 1000000, contribution_date: '2026-01-01' },
    { source_type: 'own', contributor_name: 'Own capital', amount: 1000000, contribution_date: '2026-01-01' }
  ]
});
await call(`/api/admin/investments/pools/${pool2.id}/lots`, 'POST', {
  size_id: sizeL, qty: 10, unit_cost: 1000, purchase_date: '2026-01-01'
});
order('T2', '2026-01-11', sizeL, 'L/58', 100, 3000);
await call('/api/admin/investments/sync', 'POST', {});
data = await call('/api/admin/investments');
const p2 = data.pools.find(p => p.id === pool2.id);
assert.equal(p2.allocations.reduce((s, x) => s + x.qty, 0), 10);
assert.equal(p2.summary.realizedNet, 20000);
assert.equal(p2.contributions.find(c => c.investment_id === b.id).share_amount, 4000);

// Later money does not share earlier profit.
const c = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor C', capital: 100000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01'
});
const pool3 = await call('/api/admin/investments/pools', 'POST', {
  name: 'Pool 3', contributions: [
    { source_type: 'own', contributor_name: 'Own capital', amount: 100000, contribution_date: '2026-01-01' },
    { source_type: 'investor', investment_id: c.id, amount: 100000, contribution_date: '2026-02-01' }
  ]
});
await call(`/api/admin/investments/pools/${pool3.id}/lots`, 'POST', {
  size_id: sizeXL, qty: 10, unit_cost: 1000, purchase_date: '2026-01-01'
});
order('T3', '2026-01-12', sizeXL, 'XL/60', 10, 2000);
await call('/api/admin/investments/sync', 'POST', {});
data = await call('/api/admin/investments');
const p3 = data.pools.find(p => p.id === pool3.id);
assert.equal(p3.contributions.find(x => x.investment_id === c.id).attributable_net, 0);

// Cancel reversal: a pending allocation disappears after cancellation + sync.
await call(`/api/admin/investments/pools/${pool1.id}/lots`, 'POST', {
  size_id: sizeM, qty: 10, unit_cost: 1000, purchase_date: '2026-01-01'
});
order('T4', '2026-01-13', sizeM, 'M/56', 5, 2000, 'confirmed');
await call('/api/admin/investments/sync', 'POST', {});
assert.equal(one("SELECT COALESCE(SUM(qty),0) AS q FROM lot_allocations WHERE order_no='T4'").q, 5);
sql("UPDATE orders SET status='cancelled', cancel_type='' WHERE order_no='T4'");
await call('/api/admin/investments/sync', 'POST', {});
assert.equal(one("SELECT COUNT(*) AS n FROM lot_allocations WHERE order_no='T4'").n, 0);

console.log('investment pool tests passed');
