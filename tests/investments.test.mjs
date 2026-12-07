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
async function callRaw(path, method = 'GET', body) {
  const res = await worker.fetch(new Request('https://local.test' + path, {
    method,
    headers: { 'x-admin': '1', 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  }), env, ctx);
  return { status: res.status, ok: res.ok, data: await res.json().catch(() => null) };
}
const sql = (text, ...params) => sqlite.prepare(text).run(...params);
const one = (text, ...params) => sqlite.prepare(text).get(...params);

await call('/api/admin/login', 'POST', { username: '', password: 'local-test-only' });
sql("INSERT INTO settings (key, value) VALUES ('finance', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  JSON.stringify({ courier_inside: 0, courier_outside: 0, cod_fee_pct: 0 }));
const cashAcc = one("SELECT id FROM acc_accounts WHERE kind='cash' ORDER BY id LIMIT 1").id;
const bkashAcc = one("SELECT id FROM acc_accounts WHERE kind='bkash' ORDER BY id LIMIT 1").id;
const invEntries = () => sqlite.prepare(`SELECT e.*, c.name AS category, c.kind FROM acc_entries e
  LEFT JOIN acc_categories c ON c.id = e.category_id WHERE e.source = 'investment' ORDER BY e.id`).all();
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

// Accounts posting defaults: investor taka is joma as capital (not revenue),
// own capital is not posted again by default.
const contribA = p1.contributions.find(c => c.investment_id === a.id);
const contribOwn = p1.contributions.find(c => c.source_type === 'own');
assert.ok(contribA.acc_entry_id, 'investor contribution must post to Accounts by default');
assert.equal(contribA.posted_account_name, 'Cash');
assert.equal(contribOwn.acc_entry_id, null, 'own capital must not post by default');
let posted = invEntries();
assert.equal(posted.length, 1);
assert.deepEqual(
  { type: posted[0].type, amount: posted[0].amount, account_id: posted[0].account_id, person: posted[0].person, kind: posted[0].kind, category: posted[0].category },
  { type: 'in', amount: 150000, account_id: cashAcc, person: 'Investor A', kind: 'capital', category: 'Investment capital' });
assert.equal(one(`SELECT COALESCE(SUM(e.amount),0) AS v FROM acc_entries e JOIN acc_categories c ON c.id=e.category_id
  WHERE c.kind IN ('revenue','other_income')`).v, 0, 'investment capital must not count as revenue');

// Settlement snapshot + payout ledger: same profit cannot be due twice.
const settlement = await call(`/api/admin/investments/pools/${pool1.id}/settle`, 'POST', { period_end: '2026-01-31' });
assert.equal(settlement.poolNet, 40000);
const payout1 = await call(`/api/admin/investments/${a.id}/payouts`, 'POST', {
  day: '2026-02-01', amount: 3750, pool_id: pool1.id, settlement_id: settlement.id
});
data = await call('/api/admin/investments');
assert.equal(data.investments.find(i => i.id === a.id).summary.profitDue, 0);
assert.ok(payout1.acc_entry_id, 'payout must post to Cash book by default');
posted = invEntries();
const payoutEntry = posted.find(e => e.id === payout1.acc_entry_id);
assert.deepEqual(
  { type: payoutEntry.type, amount: payoutEntry.amount, account_id: payoutEntry.account_id, person: payoutEntry.person, kind: payoutEntry.kind },
  { type: 'out', amount: 3750, account_id: cashAcc, person: 'Investor A', kind: 'payout' });
const overview = await call('/api/admin/acc/overview?from=2026-01-01&to=2026-02-28');
assert.equal(overview.accounts.find(x => x.id === cashAcc).balance, 150000 - 3750, 'Cash balance = capital joma - payout khoroch');

// Re-saving the settled pool (posting fields only) updates the same TX, never duplicates.
p1 = data.pools.find(p => p.id === pool1.id);
const pool1Body = postA => ({ name: 'Pool 1', status: 'active', contributions: p1.contributions.map(c => ({
  id: c.id, source_type: c.source_type, investment_id: c.investment_id, contributor_name: c.contributor_name,
  amount: c.amount, contribution_date: c.contribution_date, note: c.note,
  account_id: c.investment_id === a.id ? bkashAcc : cashAcc,
  post_to_account: c.investment_id === a.id ? postA : false
})) });
await call(`/api/admin/investments/pools/${pool1.id}`, 'PUT', pool1Body(true));
await call(`/api/admin/investments/pools/${pool1.id}`, 'PUT', pool1Body(true));
posted = invEntries().filter(e => e.ref === 'INV-CONTRIB-' + contribA.id);
assert.equal(posted.length, 1, 're-save must not duplicate the contribution entry');
assert.equal(posted[0].id, contribA.acc_entry_id);
assert.equal(posted[0].account_id, bkashAcc, 'edit must move the linked entry to the chosen account');
await call(`/api/admin/investments/pools/${pool1.id}`, 'PUT', pool1Body(false));
assert.equal(invEntries().filter(e => e.ref === 'INV-CONTRIB-' + contribA.id).length, 0, 'turning posting off deletes the linked entry');
await call(`/api/admin/investments/pools/${pool1.id}`, 'PUT', pool1Body(true));
assert.equal(invEntries().filter(e => e.ref === 'INV-CONTRIB-' + contribA.id).length, 1, 'turning posting back on re-posts once');

// Deleting a payout deletes its linked Cash book entry (no orphan).
const payout2 = await call(`/api/admin/investments/${a.id}/payouts`, 'POST', {
  day: '2026-02-02', amount: 100, account_id: bkashAcc, post_to_account: true
});
assert.ok(invEntries().some(e => e.id === payout2.acc_entry_id));
await call(`/api/admin/investments/${a.id}/payouts/${payout2.id}`, 'DELETE');
assert.equal(invEntries().filter(e => e.ref === 'INV-PAYOUT-' + payout2.id).length, 0);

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

// Explicit own-capital posting, direct-expense posting, contribution edit/remove
// and pool delete must keep Cash book in sync with no duplicates or orphans.
const dInv = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor D', capital: 50000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01'
});
const pool4 = await call('/api/admin/investments/pools', 'POST', {
  name: 'Pool 4', contributions: [
    { source_type: 'investor', investment_id: dInv.id, amount: 10000, contribution_date: '2026-01-01', account_id: bkashAcc, post_to_account: true },
    { source_type: 'own', contributor_name: 'Own capital', amount: 10000, contribution_date: '2026-01-01', account_id: cashAcc, post_to_account: true }
  ]
});
data = await call('/api/admin/investments');
let p4 = data.pools.find(p => p.id === pool4.id);
assert.ok(p4.contributions.every(c => c.acc_entry_id), 'explicitly posted own capital must also joma');
const expense = await call(`/api/admin/investments/pools/${pool4.id}/expenses`, 'POST', {
  day: '2026-01-05', category: 'Transport', amount: 500, account_id: cashAcc, post_to_account: true
});
const expenseEntry = invEntries().find(e => e.id === expense.acc_entry_id);
assert.deepEqual({ type: expenseEntry.type, amount: expenseEntry.amount, kind: expenseEntry.kind },
  { type: 'out', amount: 500, kind: 'expense' });
await call(`/api/admin/investments/pools/${pool4.id}/expenses/${expense.id}`, 'DELETE');
assert.equal(invEntries().filter(e => e.ref === 'INV-EXPENSE-' + expense.id).length, 0, 'expense delete removes linked entry');

const ownContrib4 = p4.contributions.find(c => c.source_type === 'own');
await call(`/api/admin/investments/pools/${pool4.id}`, 'PUT', {
  name: 'Pool 4', status: 'active', contributions: [
    { id: p4.contributions.find(c => c.investment_id === dInv.id).id, source_type: 'investor', investment_id: dInv.id,
      amount: 12000, contribution_date: '2026-01-01', account_id: bkashAcc, post_to_account: true }
  ]
});
posted = invEntries().filter(e => e.ref.startsWith('INV-CONTRIB-') && e.person === 'Investor D');
assert.equal(posted.length, 1);
assert.equal(posted[0].amount, 12000, 'contribution amount edit updates linked entry');
assert.equal(invEntries().filter(e => e.ref === 'INV-CONTRIB-' + ownContrib4.id).length, 0, 'removed contribution deletes linked entry');
await call(`/api/admin/investments/pools/${pool4.id}`, 'DELETE');
assert.equal(invEntries().filter(e => e.person === 'Investor D').length, 0, 'pool delete removes linked entries');

// ---- Editability regressions ----
// Old-style contribution (created before account posting: post_to_account NULL,
// no account, no linked entry) can be edited and posts exactly once.
const eInv = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor E', capital: 80000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01'
});
const pool5 = await call('/api/admin/investments/pools', 'POST', {
  name: 'Pool 5', contributions: [
    { source_type: 'investor', investment_id: eInv.id, amount: 30000, contribution_date: '2026-01-01', post_to_account: false },
    { source_type: 'own', contributor_name: 'Own capital', amount: 20000, contribution_date: '2026-01-01' }
  ]
});
sql('UPDATE pool_contributions SET post_to_account=NULL, account_id=NULL, account_name=NULL, acc_entry_id=NULL WHERE pool_id=? AND investment_id=?', pool5.id, eInv.id);
data = await call('/api/admin/investments');
let p5 = data.pools.find(p => p.id === pool5.id);
const oldContrib = p5.contributions.find(c => c.investment_id === eInv.id);
assert.equal(oldContrib.acc_entry_id, null);
const pool5Body = () => ({ name: 'Pool 5', status: 'active', contributions: p5.contributions.map(c => ({
  id: c.id, source_type: c.source_type, investment_id: c.investment_id, contributor_name: c.contributor_name,
  amount: c.amount, contribution_date: c.contribution_date, note: c.note,
  account_id: c.investment_id === eInv.id ? bkashAcc : cashAcc,
  post_to_account: c.investment_id === eInv.id
})) });
await call(`/api/admin/investments/pools/${pool5.id}`, 'PUT', pool5Body());
await call(`/api/admin/investments/pools/${pool5.id}`, 'PUT', pool5Body());
posted = invEntries().filter(e => e.ref === 'INV-CONTRIB-' + oldContrib.id);
assert.equal(posted.length, 1, 'old contribution edited to post must create exactly one Cash book entry');
assert.deepEqual({ type: posted[0].type, amount: posted[0].amount, account_id: posted[0].account_id, kind: posted[0].kind },
  { type: 'in', amount: 30000, account_id: bkashAcc, kind: 'capital' });
data = await call('/api/admin/investments');
p5 = data.pools.find(p => p.id === pool5.id);
assert.equal(p5.contributions.find(c => c.investment_id === eInv.id).acc_entry_id, posted[0].id);

// Expense edit: amount/category/day/account update the same linked entry;
// posting OFF deletes it, ON re-posts once.
const exp5 = await call(`/api/admin/investments/pools/${pool5.id}/expenses`, 'POST', {
  day: '2026-01-05', category: 'Transport', amount: 500, account_id: cashAcc, post_to_account: true
});
const exp5Edited = await call(`/api/admin/investments/pools/${pool5.id}/expenses/${exp5.id}`, 'PUT', {
  day: '2026-01-06', category: 'Packaging', amount: 700, note: 'boxes', account_id: bkashAcc, post_to_account: true
});
assert.equal(exp5Edited.acc_entry_id, exp5.acc_entry_id, 'expense edit must reuse the linked entry');
posted = invEntries().filter(e => e.ref === 'INV-EXPENSE-' + exp5.id);
assert.equal(posted.length, 1);
assert.deepEqual({ day: posted[0].day, amount: posted[0].amount, account_id: posted[0].account_id, kind: posted[0].kind, category: posted[0].category },
  { day: '2026-01-06', amount: 700, account_id: bkashAcc, kind: 'expense', category: 'Packaging' });
await call(`/api/admin/investments/pools/${pool5.id}/expenses/${exp5.id}`, 'PUT', {
  day: '2026-01-06', category: 'Packaging', amount: 700, note: 'boxes', account_id: bkashAcc, post_to_account: false
});
assert.equal(invEntries().filter(e => e.ref === 'INV-EXPENSE-' + exp5.id).length, 0, 'expense posting OFF deletes linked entry');
await call(`/api/admin/investments/pools/${pool5.id}/expenses/${exp5.id}`, 'PUT', {
  day: '2026-01-06', category: 'Packaging', amount: 700, note: 'boxes', account_id: bkashAcc, post_to_account: true
});
assert.equal(invEntries().filter(e => e.ref === 'INV-EXPENSE-' + exp5.id).length, 1, 'expense posting back ON re-posts once');

// Payout edit: amount/day/account/note/pool/settlement update the same entry;
// posting OFF deletes it, ON re-posts once; settlement/pool mismatch rejected.
const payout3 = await call(`/api/admin/investments/${a.id}/payouts`, 'POST', {
  day: '2026-02-03', amount: 200, account_id: cashAcc, post_to_account: true
});
const payout3Edited = await call(`/api/admin/investments/${a.id}/payouts/${payout3.id}`, 'PUT', {
  day: '2026-02-04', amount: 250, note: 'corrected', account_id: bkashAcc, post_to_account: true,
  pool_id: pool1.id, settlement_id: settlement.id
});
assert.equal(payout3Edited.acc_entry_id, payout3.acc_entry_id, 'payout edit must reuse the linked entry');
posted = invEntries().filter(e => e.ref === 'INV-PAYOUT-' + payout3.id);
assert.equal(posted.length, 1);
assert.deepEqual({ day: posted[0].day, amount: posted[0].amount, account_id: posted[0].account_id, kind: posted[0].kind },
  { day: '2026-02-04', amount: 250, account_id: bkashAcc, kind: 'payout' });
assert.equal(one('SELECT pool_id, settlement_id, note FROM investment_payouts WHERE id=?', payout3.id).settlement_id, settlement.id);
const mismatch = await callRaw(`/api/admin/investments/${a.id}/payouts/${payout3.id}`, 'PUT', {
  day: '2026-02-04', amount: 250, account_id: bkashAcc, post_to_account: true, pool_id: pool2.id, settlement_id: settlement.id
});
assert.equal(mismatch.ok, false, 'settlement from another pool must be rejected');
await call(`/api/admin/investments/${a.id}/payouts/${payout3.id}`, 'PUT', {
  day: '2026-02-04', amount: 250, note: 'corrected', account_id: bkashAcc, post_to_account: false,
  pool_id: pool1.id, settlement_id: settlement.id
});
assert.equal(invEntries().filter(e => e.ref === 'INV-PAYOUT-' + payout3.id).length, 0, 'payout posting OFF deletes linked entry');
await call(`/api/admin/investments/${a.id}/payouts/${payout3.id}`, 'PUT', {
  day: '2026-02-04', amount: 250, note: 'corrected', account_id: bkashAcc, post_to_account: true,
  pool_id: pool1.id, settlement_id: settlement.id
});
assert.equal(invEntries().filter(e => e.ref === 'INV-PAYOUT-' + payout3.id).length, 1, 'payout posting back ON re-posts once');
await call(`/api/admin/investments/${a.id}/payouts/${payout3.id}`, 'DELETE');

// Settlement delete guards: payout-linked blocked; only latest deletable.
const linkedDelete = await callRaw(`/api/admin/investments/pools/${pool1.id}/settlements/${settlement.id}`, 'DELETE');
assert.equal(linkedDelete.ok, false, 'settlement with linked payouts must not delete');
assert.match(linkedDelete.data.message, /linked payout/);
const settle2a = await call(`/api/admin/investments/pools/${pool2.id}/settle`, 'POST', { period_end: '2026-01-31' });
const settle2b = await call(`/api/admin/investments/pools/${pool2.id}/settle`, 'POST', { period_end: '2026-02-28' });
const notLatest = await callRaw(`/api/admin/investments/pools/${pool2.id}/settlements/${settle2a.id}`, 'DELETE');
assert.equal(notLatest.ok, false, 'non-latest settlement must not delete');
assert.match(notLatest.data.message, /latest/);
await call(`/api/admin/investments/pools/${pool2.id}/settlements/${settle2b.id}`, 'DELETE');
assert.equal(one('SELECT COUNT(*) AS n FROM pool_settlement_lines WHERE settlement_id=?', settle2b.id).n, 0);
await call(`/api/admin/investments/pools/${pool2.id}/settlements/${settle2a.id}`, 'DELETE');
assert.equal(one('SELECT COUNT(*) AS n FROM pool_settlements WHERE pool_id=?', pool2.id).n, 0);
assert.ok(one("SELECT COUNT(*) AS n FROM audit WHERE area='investments' AND action='DELETE' AND details LIKE 'Deleted settlement%'").n >= 2,
  'settlement deletion must be audit-logged');

// ---- Steadfast manual tracking ----
// Mock the Steadfast API (no live calls, no credentials): status_by_cid and
// status_by_trackingcode return a delivery status; trackings history is empty.
env.STEADFAST_API_KEY = 'test-key';
env.STEADFAST_SECRET_KEY = 'test-secret';
globalThis.fetch = async url => {
  const u = String(url);
  if (u.includes('status_by_cid/330053456')) return Response.json({ status: 200, delivery_status: 'delivered' });
  if (u.includes('status_by_trackingcode/15BAEB8A')) return Response.json({ status: 200, delivery_status: 'in_review' });
  if (u.includes('trackings_by_invoice/')) return Response.json({ status: 200, data: [] });
  throw new Error('unexpected Steadfast call: ' + u);
};
order('AH-TRACK1', '2026-01-10', sizeM, 'M/56', 1, 2100, 'shipped');
const trackOrderId = one('SELECT id FROM orders WHERE order_no=?', 'AH-TRACK1').id;
// Manual tracking save: tracking code only -> consignment uses the same number.
const saved = await call(`/api/admin/orders/${trackOrderId}`, 'PUT', { tracking_code: '330053456' });
assert.equal(saved.consignment, '330053456', 'manual tracking must also fill consignment');
assert.equal(one('SELECT tracking_code, consignment FROM orders WHERE id=?', trackOrderId).tracking_code, '330053456');
const badTrack = await callRaw(`/api/admin/orders/${trackOrderId}`, 'PUT', { tracking_code: 'bad code!' });
assert.equal(badTrack.ok, false, 'invalid tracking code must be rejected');
assert.match(badTrack.data.message, /looks wrong/);
// Live status check (mocked): delivered -> order becomes delivered, COD derived.
const st1 = await call(`/api/admin/courier/${trackOrderId}`);
assert.equal(st1.deliveryStatus, 'delivered');
assert.match(st1.codStatus, /COD collected/);
assert.ok(st1.checkedAt, 'checked time must be returned');
const tracked = one('SELECT status, courier_status, courier_cod_status, courier_status_checked_at FROM orders WHERE id=?', trackOrderId);
assert.equal(tracked.status, 'delivered');
assert.equal(tracked.courier_status, 'delivered');
assert.ok(tracked.courier_status_checked_at);
// Public track page shows tracking + Steadfast status for the right phone only.
const pub = await call('/api/track?no=AH-TRACK1&phone=01000000000');
assert.equal(pub.tracking, '330053456');
assert.equal(pub.courierStatus, 'delivered');
assert.match(pub.codStatus, /COD collected/);
const pubWrong = await callRaw('/api/track?no=AH-TRACK1&phone=01999999999');
assert.equal(pubWrong.ok, false, 'public track must not leak an order to a wrong phone');
// Tracking-code-only lookup (no consignment saved separately).
order('AH-TRACK2', '2026-01-11', sizeM, 'M/56', 1, 2100, 'shipped');
const track2Id = one('SELECT id FROM orders WHERE order_no=?', 'AH-TRACK2').id;
await call(`/api/admin/orders/${track2Id}`, 'PUT', { tracking_code: '15BAEB8A', consignment: '' });
assert.equal(one('SELECT consignment FROM orders WHERE id=?', track2Id).consignment, '', 'alphanumeric tracking code must not be copied into consignment');
const st2 = await call(`/api/admin/courier/${track2Id}`);
assert.equal(st2.deliveryStatus, 'in_review');
assert.match(st2.codStatus, /COD pending/);
assert.equal(one('SELECT status FROM orders WHERE id=?', track2Id).status, 'shipped', 'in_review must not mark the order delivered');
// No tracking saved -> clear message, no fake status, no parcel booked.
order('AH-TRACK3', '2026-01-12', sizeM, 'M/56', 1, 2100, 'shipped');
const track3Id = one('SELECT id FROM orders WHERE order_no=?', 'AH-TRACK3').id;
const noTrack = await callRaw(`/api/admin/courier/${track3Id}`);
assert.equal(noTrack.ok, false);
assert.match(noTrack.data.message, /tracking/);

console.log('investment pool tests passed');
