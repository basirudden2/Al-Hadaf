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
  investor_name: 'Investor A', capital: 150000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01', profit_basis: 'own'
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
  investor_name: 'Investor B', capital: 1000000, profit_pct: 40, loss_pct: 50, start_date: '2026-01-01', profit_basis: 'own'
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
  investor_name: 'Investor C', capital: 100000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01', profit_basis: 'own'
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
  investor_name: 'Investor D', capital: 50000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01', profit_basis: 'own'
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
  investor_name: 'Investor E', capital: 80000, profit_pct: 25, loss_pct: 100, start_date: '2026-01-01', profit_basis: 'own'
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

// Chukti "mot profit er 25%" (profit_basis 'pool', the default for new investors).
// 150k investor + 250k own. Profit 40,000 -> investor 10,000, own 30,000.
// Loss 40,000 -> loss by capital: investor 15,000 (100% of his 37.5%), own 25,000.
const productP = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-POOL', 'Pool thobe', 2100)").lastInsertRowid);
const sizeP = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'M/56', 100)", productP).lastInsertRowid);
const productQ = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-LOSS', 'Loss thobe', 2100)").lastInsertRowid);
const sizeQ = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'M/56', 100)", productQ).lastInsertRowid);
function orderCode(no, day, code, sizeId, size, qty, price) {
  sql(`INSERT INTO orders (order_no, created_at, name, phone, address, area, payment, items, subtotal, delivery, total, status, lang,
       discount, bundle_off, channel, delivery_mode, paid_amount, cancel_type, courier_cost)
     VALUES (?, ?, 'Test', '01000000000', 'Dhaka', 'inside', 'cod', ?, ?, 0, ?, 'delivered', 'en', 0, 0, 'website', 'courier', 0, '', 0)`,
    no, `${day} 04:00:00`, JSON.stringify([{ code, sizeId, size, qty, price }]), qty * price, qty * price);
}
const t = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor T', capital: 300000, profit_pct: 25, loss_pct: 100, start_date: '2026-03-01'
});
assert.equal(one('SELECT profit_basis FROM investments WHERE id=?', t.id).profit_basis, 'pool', 'new investors default to pool basis');
const poolP = await call('/api/admin/investments/pools', 'POST', { name: 'Pool profit', contributions: [
  { source_type: 'investor', investment_id: t.id, amount: 150000, contribution_date: '2026-03-01', post_to_account: false },
  { source_type: 'own', contributor_name: 'Own capital', amount: 250000, contribution_date: '2026-03-01' }] });
await call(`/api/admin/investments/pools/${poolP.id}/lots`, 'POST', { size_id: sizeP, qty: 40, unit_cost: 1000, purchase_date: '2026-03-01' });
const poolL = await call('/api/admin/investments/pools', 'POST', { name: 'Pool loss', contributions: [
  { source_type: 'investor', investment_id: t.id, amount: 150000, contribution_date: '2026-03-01', post_to_account: false },
  { source_type: 'own', contributor_name: 'Own capital', amount: 250000, contribution_date: '2026-03-01' }] });
await call(`/api/admin/investments/pools/${poolL.id}/lots`, 'POST', { size_id: sizeQ, qty: 40, unit_cost: 2000, purchase_date: '2026-03-01' });
orderCode('P1', '2026-03-10', 'AH-POOL', sizeP, 'M/56', 40, 2000); // +40,000
orderCode('L1', '2026-03-10', 'AH-LOSS', sizeQ, 'M/56', 40, 1000); // -40,000
await call('/api/admin/investments/sync', 'POST', {});
data = await call('/api/admin/investments');
const pp = data.pools.find(p => p.id === poolP.id), pl = data.pools.find(p => p.id === poolL.id);
assert.equal(pp.summary.realizedNet, 40000);
assert.equal(pp.contributions.find(c => c.investment_id === t.id).share_amount, 10000, 'investor gets 25% of whole pool profit');
assert.equal(pp.contributions.find(c => c.source_type === 'own').share_amount, 30000, 'own capital gets the rest of the profit');
assert.equal(pl.summary.realizedNet, -40000);
assert.equal(pl.contributions.find(c => c.investment_id === t.id).share_amount, -15000, 'loss is by capital: 100% of investor 37.5%');
assert.equal(pl.contributions.find(c => c.source_type === 'own').share_amount, -25000, 'own capital bears its 62.5% of loss');
const ts = data.investments.find(i => i.id === t.id).summary;
assert.equal(ts.profitShare, 10000); assert.equal(ts.lossBorne, 15000);
const settleP = await call(`/api/admin/investments/pools/${poolP.id}/settle`, 'POST', { period_end: '2026-03-31' });
assert.equal(one('SELECT share_amount FROM pool_settlement_lines WHERE settlement_id=? AND investment_id=?', settleP.id, t.id).share_amount, 10000);
assert.equal(one("SELECT share_amount FROM pool_settlement_lines WHERE settlement_id=? AND source_type='own'", settleP.id).share_amount, 30000);

// Price-range lots (made-to-order): one lot = range name + product codes, any size, no stock guard.
const prR1 = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-R1', 'Range one', 3000)").lastInsertRowid);
const r1M = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'M/56', 1)", prR1).lastInsertRowid);
const r1L = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'L/58', 1)", prR1).lastInsertRowid);
const prR2 = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-R2', 'Range two', 3000)").lastInsertRowid);
const r2XL = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'XL/60', 1)", prR2).lastInsertRowid);
const prOld = Number(sql("INSERT INTO products (code, name_en, price) VALUES ('AH-OLD', 'Old batch', 3000)").lastInsertRowid);
const oldM = Number(sql("INSERT INTO product_sizes (product_id, label, stock) VALUES (?, 'M/56', 1)", prOld).lastInsertRowid);
const tr = await call('/api/admin/investments', 'POST', {
  investor_name: 'Investor R', capital: 100000, profit_pct: 25, loss_pct: 100, start_date: '2026-04-01' });
const poolR = await call('/api/admin/investments/pools', 'POST', { name: 'Pool range', contributions: [
  { source_type: 'investor', investment_id: tr.id, amount: 100000, contribution_date: '2026-04-01', post_to_account: false },
  { source_type: 'own', contributor_name: 'Own capital', amount: 100000, contribution_date: '2026-04-01' }] });
const tooMuch = await callRaw(`/api/admin/investments/pools/${poolR.id}/lots`, 'POST', {
  lot_type: 'range', lot_name: 'High range', codes: 'AH-R1', qty: 100, unit_cost: 5000, purchase_date: '2026-04-01' });
assert.equal(tooMuch.ok, false, 'range lot cost must stay within pool funding');
const noCodes = await callRaw(`/api/admin/investments/pools/${poolR.id}/lots`, 'POST', {
  lot_type: 'range', lot_name: 'Low range', codes: ' ', qty: 3, unit_cost: 1000, purchase_date: '2026-04-01' });
assert.equal(noCodes.ok, false, 'range lot needs product codes');
const lowLot = await call(`/api/admin/investments/pools/${poolR.id}/lots`, 'POST', {
  lot_type: 'range', lot_name: 'Low range', codes: 'ah-r1, AH-R2,AH-R1', qty: 3, unit_cost: 1500, purchase_date: '2026-04-01' });
assert.equal(one('SELECT codes FROM purchase_lots WHERE id=?', lowLot.id).codes, 'AH-R1, AH-R2', 'codes normalised and de-duplicated');
orderCode('R-A', '2026-04-05', 'AH-R1', r1M, 'M/56', 1, 3000);
orderCode('R-B', '2026-04-06', 'AH-R1', r1L, 'L/58', 1, 3000);
orderCode('R-C', '2026-04-07', 'AH-R2', r2XL, 'XL/60', 1, 3000);
orderCode('R-D', '2026-04-08', 'AH-R2', r2XL, 'XL/60', 1, 3000); // 4th: lot of 3 is used up
orderCode('R-O', '2026-04-08', 'AH-OLD', oldM, 'M/56', 1, 3000); // old batch, not in the range
orderCode('R-Z', '2026-03-20', 'AH-R1', r1M, 'M/56', 1, 3000); // before purchase date
await call('/api/admin/investments/sync', 'POST', {});
data = await call('/api/admin/investments');
const pr = data.pools.find(p => p.id === poolR.id);
assert.deepEqual(pr.allocations.map(a => a.order_no).sort(), ['R-A', 'R-B', 'R-C'], 'only range codes, any size, FIFO up to lot qty');
assert.deepEqual(pr.allocations.map(a => a.size_label).sort(), ['L/58', 'M/56', 'XL/60'], 'allocation keeps the ordered size');
assert.equal(pr.summary.realizedNet, 3 * (3000 - 1500));
assert.equal(pr.lots[0].remaining_qty, 0);
// Live order sync (single order path) also respects range codes.
orderCode('R-E', '2026-04-09', 'AH-R1', r1M, 'M/56', 1, 3000);
await call(`/api/admin/investments/pools/${poolR.id}/lots/${lowLot.id}`, 'PUT', { lot_type: 'range', lot_name: 'Low range', codes: 'AH-R1, AH-R2', qty: 5, unit_cost: 1500, purchase_date: '2026-04-01' });
await call('/api/admin/investments/sync', 'POST', {});
data = await call('/api/admin/investments');
assert.deepEqual(data.pools.find(p => p.id === poolR.id).allocations.map(a => a.order_no).sort(), ['R-A', 'R-B', 'R-C', 'R-D', 'R-E']);

// Audit: investment checks.
let ck = await call('/api/admin/checkup');
let invItems = ck.items.filter(i => i.area === 'investments');
assert.ok(invItems.every(i => i.title && i.fix), 'investment audit items have a title and a fix');
// An order for a range code that is not allocated yet is flagged, and the fix syncs it.
await call(`/api/admin/investments/pools/${poolR.id}/lots/${lowLot.id}`, 'PUT', { lot_type: 'range', lot_name: 'Low range', codes: 'AH-R1, AH-R2', qty: 6, unit_cost: 1500, purchase_date: '2026-04-01' });
await call('/api/admin/investments/sync', 'POST', {});
orderCode('R-F', '2026-04-10', 'AH-R2', r2XL, 'XL/60', 1, 3000);
ck = await call('/api/admin/checkup');
const notCounted = ck.items.find(i => i.area === 'investments' && i.fixKey === 'inv-sync');
assert.ok(notCounted && /R-F/.test(notCounted.detail), 'unallocated pool order is flagged');
await call('/api/admin/checkup', 'POST', { key: 'inv-sync' });
ck = await call('/api/admin/checkup');
assert.ok(!ck.items.some(i => i.fixKey === 'inv-sync'), 'after sync the flag is gone');
// An investment Cash book entry with no record behind it is an error.
const catId = one("SELECT id FROM acc_categories WHERE name='Investment capital'").id;
const orphanId = Number(sql(`INSERT INTO acc_entries (day, type, category_id, amount, account_id, ref, source) VALUES ('2026-04-10','in',?,5000,?,'INV-CONTRIB-99999','investment')`, catId, cashAcc).lastInsertRowid);
ck = await call('/api/admin/checkup');
const orphan = ck.items.find(i => i.area === 'investments' && /no investment record/.test(i.title));
assert.ok(orphan && orphan.level === 'error' && orphan.entries.includes(orphanId), 'orphan investment entry flagged');
sql('DELETE FROM acc_entries WHERE id=?', orphanId);
// Investor money not posted to Cash book is flagged.
assert.ok(ck.items.some(i => i.area === 'investments' && /Investor R .*not in the Cash book/.test(i.title)), 'unposted investor money flagged');
// Accounts overview: investor capital shown apart from joma.
const ov = await call('/api/admin/acc/overview?from=2026-01-01&to=2026-01-31');
assert.equal(ov.periodInvestIn, one("SELECT SUM(amount) AS v FROM acc_entries WHERE source='investment' AND type='in' AND day BETWEEN '2026-01-01' AND '2026-01-31'").v, 'investor capital is split out of joma');
assert.ok(ov.periodInvestIn > 0);
assert.ok(ov.periodIn >= ov.periodInvestIn);
assert.equal(ov.totalOut.all, one("SELECT COALESCE(SUM(amount),0) AS v FROM acc_entries WHERE type='out'").v, 'total khoroch since start');
assert.equal(ov.totalOut.all, ov.totalOut.goods + ov.totalOut.machine + ov.totalOut.running + ov.totalOut.investorPayout + ov.totalOut.partnerPayout + ov.totalOut.loan, 'khoroch parts add up');

// Dashboard: courier COD not delivered yet is shown apart from hand-sale due.
sql(`INSERT INTO orders (order_no, created_at, name, phone, address, area, payment, items, subtotal, delivery, total, status, lang,
     discount, bundle_off, channel, delivery_mode, paid_amount, cancel_type, courier_cost)
   VALUES ('COD-1', '2026-04-11 04:00:00', 'Test', '01000000000', 'Dhaka', 'inside', 'cod', '[]', 2100, 0, 1800, 'confirmed', 'en', 300, 0, 'facebook', 'courier', 0, '', 100)`);
const st = await call('/api/admin/stats');
assert.ok(st.codPending.n >= 1 && st.codPending.v >= 1800, 'courier COD pending counted');

// Made to order: never sold out, stock not changed by orders, sales, cancels or deletes.
const catIdMto = one('SELECT id FROM categories ORDER BY id LIMIT 1').id;
const mtoSave = await call('/api/admin/products', 'POST', { code: 'AH-MTO', category_id: catIdMto, name_en: 'Made thobe', price: 2500, cost: 1200, active: true, made_to_order: true,
  sizes: [{ label: 'M/56', stock: 0 }, { label: 'L/58', stock: 1 }] });
const mtoM = one("SELECT id FROM product_sizes WHERE product_id=? AND label='M/56'", mtoSave.id).id;
const mtoL = one("SELECT id FROM product_sizes WHERE product_id=? AND label='L/58'", mtoSave.id).id;
assert.equal(one('SELECT made_to_order FROM products WHERE id=?', mtoSave.id).made_to_order, 1);
const store = await call('/api/store');
const sp = (store.products || []).find(x => x.id === 'AH-MTO');
assert.ok(sp && sp.mto && sp.sizes.every(z => z.stock > 0), 'storefront shows every made-to-order size available');
const ord = await call('/api/orders', 'POST', { name: 'Mto Test', phone: '01711111111', address: 'House 1, Road 2, Dhaka', area: 'inside', payment: 'cod',
  items: [{ sizeId: mtoM, qty: 3 }, { sizeId: mtoL, qty: 2 }] });
assert.ok(ord.order_no || ord.orderNo || ord.ok, 'website order for made-to-order sizes with 0 stock goes through');
assert.equal(one('SELECT stock FROM product_sizes WHERE id=?', mtoM).stock, 0, 'stock not reduced');
assert.equal(one('SELECT stock FROM product_sizes WHERE id=?', mtoL).stock, 1, 'stock not reduced');
const mtoOrder = one("SELECT id FROM orders WHERE name='Mto Test'");
await call(`/api/admin/orders/${mtoOrder.id}`, 'PUT', { status: 'cancelled', cancel_type: 'customer' });
assert.equal(one('SELECT status FROM orders WHERE id=?', mtoOrder.id).status, 'cancelled');
assert.equal(one('SELECT stock FROM product_sizes WHERE id=?', mtoM).stock, 0, 'cancel does not add stock');
const sale = await callRaw('/api/admin/sales', 'POST', { channel: 'shop', delivery_mode: 'handover', name: 'Shop buyer', phone: '01722222222', items: [{ sizeId: mtoM, qty: 2 }], payments: [] });
assert.ok(sale.ok, 'manual sale of made-to-order size with 0 stock: ' + JSON.stringify(sale.data));
assert.equal(one('SELECT stock FROM product_sizes WHERE id=?', mtoM).stock, 0);
const st2 = await call('/api/admin/stats');
assert.ok(!st2.lowStock.some(z => z.code === 'AH-MTO'), 'made-to-order is not in low stock');

// Facebook Page post from admin (Graph API mocked; nothing leaves this test).
let fbNotReady = await callRaw('/api/admin/facebook/post', 'POST', { code: 'AH-MTO', message: 'Hello' });
assert.equal(fbNotReady.ok, false, 'post refused until FB secrets exist');
assert.equal((await call('/api/admin/facebook')).ready, false);
env.FB_PAGE_ID = '123'; env.FB_PAGE_TOKEN = 'test-token';
sql("UPDATE products SET images='[\"a1.webp\",\"a2.webp\"]' WHERE code='AH-MTO'");
const realFetch = globalThis.fetch, fbCalls = [];
let failPhotos = false;
globalThis.fetch = async (u, opt) => {
  if (String(u).startsWith('https://graph.facebook.com/')) {
    const f = Object.fromEntries(new URLSearchParams(opt.body)); fbCalls.push([String(u).slice(27), f]);
    if (String(u).endsWith('/photos')) return failPhotos ? new Response(JSON.stringify({ error: { message: 'bad image' } }), { status: 400 }) : new Response(JSON.stringify({ id: 'ph' + fbCalls.length }));
    return new Response(JSON.stringify({ id: '123_' + fbCalls.length }));
  }
  return realFetch(u, opt);
};
const fp = await call('/api/admin/facebook/post', 'POST', { code: 'AH-MTO', message: 'New thobe', mode: 'photos' });
assert.equal(fp.mode, 'photos');
assert.deepEqual(fbCalls.map(c => c[0]), ['123/photos', '123/photos', '123/feed']);
assert.ok(fbCalls[0][1].url.endsWith('/img/a1.webp') && fbCalls[0][1].published === 'false');
assert.ok(fbCalls[2][1]['attached_media[1]'] && fbCalls[2][1].message.includes('/p/AH-MTO'), 'feed has both photos and the product link');
fbCalls.length = 0; failPhotos = true;
const fl = await call('/api/admin/facebook/post', 'POST', { code: 'AH-MTO', message: 'Again', mode: 'photos' });
assert.equal(fl.mode, 'link', 'falls back to a link post when photos fail');
assert.ok(fbCalls.at(-1)[1].link.endsWith('/p/AH-MTO'));
const fs = await call('/api/admin/facebook');
assert.equal(fs.ready, true); assert.equal(fs.posts.length, 2); assert.ok(fs.posts[0].url.startsWith('https://www.facebook.com/123_'));
globalThis.fetch = realFetch; delete env.FB_PAGE_ID; delete env.FB_PAGE_TOKEN;

// Order numbers in sequence: renumber old orders by date, then new orders continue.
const oldBefore = sqlite.prepare("SELECT id, order_no FROM orders ORDER BY created_at, id").all().filter(o => !/^AHO-\d{4,}$/.test(o.order_no));
assert.ok(sqlite.prepare("SELECT order_no FROM orders WHERE order_no GLOB 'AHO-[0-9][0-9][0-9][0-9]'").all().length >= 1, 'orders made after the update already use AHO-####');
const oneOld = oldBefore[0];
sql(`INSERT INTO acc_entries (day, type, category_id, amount, account_id, ref, note, source, order_no) VALUES ('2026-01-10','in',?,100,?,?,?,'order',?)`,
  one("SELECT id FROM acc_categories WHERE kind='revenue' LIMIT 1").id, cashAcc, oneOld.order_no, 'Due collected ' + oneOld.order_no, oneOld.order_no);
const dry = await call('/api/admin/orders/renumber', 'POST', { dry: true });
assert.equal(dry.map.length, oldBefore.length);
assert.equal(one('SELECT order_no FROM orders WHERE id=?', oneOld.id).order_no, oneOld.order_no, 'dry run changes nothing');
const rn = await call('/api/admin/orders/renumber', 'POST', {});
assert.equal(rn.changed, oldBefore.length);
assert.equal(one('SELECT order_no FROM orders WHERE id=?', oneOld.id).order_no, 'AHO-0001', 'oldest order becomes AHO-0001');
assert.equal(one('SELECT old_order_no FROM orders WHERE id=?', oneOld.id).old_order_no, oneOld.order_no, 'old number kept');
const ent = one("SELECT ref, note, order_no FROM acc_entries WHERE note LIKE 'Due collected AHO-0001'");
assert.ok(ent && ent.ref === 'AHO-0001' && ent.order_no === 'AHO-0001', 'cash book entry follows the new number');
assert.equal(one("SELECT COUNT(*) AS n FROM lot_allocations a JOIN orders o ON o.id = a.order_id WHERE a.order_no != o.order_no").n, 0, 'allocations follow');
const again = await call('/api/admin/orders/renumber', 'POST', {});
assert.equal(again.changed, 0, 'second run does nothing');
const before = one('SELECT COUNT(*) AS n FROM orders').n;
const no1 = await call('/api/orders', 'POST', { name: 'Seq Test', phone: '01733333333', address: 'House 9, Road 9, Dhaka', area: 'inside', payment: 'cod', items: [{ sizeId: mtoM, qty: 1 }] });
assert.equal(no1.orderNo, 'AHO-' + String(before + 1).padStart(4, '0'), 'next website order continues the sequence');
const sale2 = await callRaw('/api/admin/sales', 'POST', { channel: 'shop', delivery_mode: 'handover', name: 'Shop buyer', phone: '01722222222', items: [{ sizeId: mtoM, qty: 1 }], payments: [] });
assert.ok(sale2.ok);
assert.equal(one('SELECT order_no FROM orders ORDER BY id DESC LIMIT 1').order_no, 'AHO-' + String(before + 2).padStart(4, '0'), 'shop sale uses the same sequence');
const searchOld = await call('/api/admin/orders?q=' + encodeURIComponent(oneOld.order_no));
assert.ok(searchOld.orders.some(o => o.id === oneOld.id), 'search by old number still finds the order');

// New sale types: hand cash, courier COD (with advance), courier prepaid, baki.
const saleMeta = await call('/api/admin/sales/meta');
assert.ok(saleMeta.deliveryRates && 'inside' in saleMeta.deliveryRates, 'sale form gets delivery charges');
assert.ok(saleMeta.products.find(x => x.code === 'AH-MTO').mto, 'sale form knows made-to-order');
const mkSale = async b => (await callRaw('/api/admin/sales', 'POST', { channel: 'facebook', name: 'Type Test', phone: '01744444444', items: [{ sizeId: mtoM, qty: 1, price: 2000 }], ...b }));
const sHand = await mkSale({ delivery_mode: 'handover', payments: [{ account_id: cashAcc, amount: 2000 }] });
assert.ok(sHand.ok && sHand.data.due === 0);
assert.equal(one('SELECT status FROM orders WHERE order_no=?', sHand.data.orderNo).status, 'delivered');
const sCod = await mkSale({ delivery_mode: 'courier', due_from: 'courier', address: 'House 1, Dhaka', area: 'inside', delivery: 80, payments: [{ account_id: bkashAcc, amount: 80 }] });
assert.ok(sCod.ok, JSON.stringify(sCod.data));
let oc = one('SELECT * FROM orders WHERE order_no=?', sCod.data.orderNo);
assert.deepEqual([oc.status, oc.delivery_mode, oc.paid_amount, oc.total], ['confirmed', 'courier', 80, 2080], 'COD keeps advance, courier collects the rest');
assert.equal(one("SELECT SUM(amount) AS v FROM acc_entries WHERE ref=?", sCod.data.orderNo).v, 80, 'only the advance is in the cash book');
const sPre = await mkSale({ delivery_mode: 'courier', due_from: 'courier', address: 'House 1, Dhaka', area: 'inside', delivery: 80, payments: [{ account_id: bkashAcc, amount: 2080 }] });
oc = one('SELECT * FROM orders WHERE order_no=?', sPre.data.orderNo);
assert.deepEqual([oc.status, oc.paid_amount, oc.payment], ['confirmed', 2080, 'bkash'], 'prepaid courier sale');
const sDue = await mkSale({ delivery_mode: 'handover', payments: [] });
assert.ok(sDue.ok && sDue.data.due === 2000, 'baki sale');
assert.equal(one('SELECT status FROM orders WHERE order_no=?', sDue.data.orderNo).status, 'delivered');

if (process.env.SHOW_AUDIT) console.log(JSON.stringify(ck.items.filter(i => i.area === 'investments').map(i => [i.level, i.title]), null, 1));
console.log('investment pool tests passed');
