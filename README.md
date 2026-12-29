# Al Hadaf — v15

Cloudflare Worker + D1 + KV দিয়ে চলা জুব্বার অনলাইন শপ ও আউটলেট।

## v15-এ নতুন যা এসেছে (Outlet)

- **Outlet › Sell**: বারকোড স্ক্যান, নাম/কোড/রং দিয়ে খোঁজা বা সাইজে চাপ দিয়ে বিক্রি। Cash, bKash, Nagad, Bank বা ভাগ করে পেমেন্ট, কত ফেরত দিতে হবে, বাকি, Hold, ৮০ মিমি রসিদ, WhatsApp রসিদ।
- **Outlet › Due (baki)**: বিক্রির সময় Due চাপলে কিছু টাকা এখন, বাকিটা পরে; কবে দেবে সেই তারিখও রাখা যায়। Due পাতায় কার কাছে কত বাকি, টাকা জমা নেওয়া (পুরনো বাকি আগে কাটে), WhatsApp-এ মনে করিয়ে দেওয়া। রাতের Telegram হিসাবে কার টাকা দেওয়ার তারিখ এসেছে তা আসে।
- **ইনভেস্টরের লট**: প্রোডাক্ট কোড `TZ-01-AH-2001` এভাবে দিলে স্টকের সংখ্যাটা নিজে থেকেই TZ-01 লটে যায় আর "বানানো বাকি" থেকে কমে। বিক্রি হলে সেই লটের লাভ আর ইনভেস্টরের ভাগ নিজে হিসাব হয়।
- **Outlet › Return / exchange**: রসিদ স্ক্যান বা অর্ডার নম্বর/মোবাইল দিয়ে খুঁজে আংশিক বা পুরো ফেরত, অথবা অন্য জিনিসের সাথে বদল। ছাড় অনুপাতে হিসাব হয়, স্টক আর Cash book নিজে মেলে।
- **Outlet › Day closing**: ড্রয়ারের টাকা গুনে লিখলে কম/বেশি হিসাবে জমা হয়। স্টাফ আগে গোনে, পরে সিস্টেমের হিসাব দেখে।
- **Outlet › Barcode labels**: ৫০×৩০ মিমি রোল বা A4।
- আউটলেটের ক্যাশ আলাদা অ্যাকাউন্টে থাকে: **Outlet cash** (প্রথমবার Outlet খুললে নিজে তৈরি হয়)।

ঠিক করা ভুল:

- ৫০% অগ্রিম অর্ডারে কুরিয়ার এখন বাকি অর্ধেক তোলে (আগে ০ যেত); আগে কিছু টাকা নেওয়া বিক্রিতে শুধু বাকিটা তোলে (আগে পুরোটা যেত)।
- ভুল বা মেয়াদ শেষ কুপনে অর্ডার না হলে স্টক আর কমে না।
- পণ্যের পেজ খোলা থাকা অবস্থায় বিক্রি হলে Save চাপলে সেই বিক্রির স্টক আর মুছে যায় না।
- একই মুহূর্তের দুই অর্ডার আলাদা নম্বর পায়; একই বিক্রি দুবার সেভ হয় না।
- Order staff অর্ডার মুছতে বা টাকা পাওয়া বিক্রি বাতিল করতে পারে না। স্ট্যাটাস বদল আর ডিলিট Activity log-এ থাকে।
- AI চ্যাট পণ্যের আসল দাম বলে।

আপলোড: `worker.js`, `admin.js`, `admin.html`, `admin.css`, `README.md`। নতুন D1/KV লাগবে না; নতুন টেবিল আর কলাম নিজে তৈরি হয়, পুরনো ডাটা যেমন আছে তেমন থাকে।

Local test: `node tests/outlet.test.mjs`

## Investments (pooled purchase batches)

Admin › **Investments** is for Mudaraba-style pooled funding. Goods are **not** assumed to be bought separately with one investor's money. A purchase pool/batch can contain several dated funding contributions: investor(s) plus the owners' own capital.

### How to use

1. Add each **Investor** with any capital amount, profit share %, loss share %, start date and status. Nothing is hardcoded to BDT 150,000; BDT 500,000, BDT 1,000,000 or any other amount works, and one investor can join several pools.
2. Create a **Purchase pool** and add every contribution with its date, including **Own capital**. Funding % is calculated from the contribution amounts. Each contribution has an account selector and **Post to account/Cash book** option: investor money posts **ON** by default as **Investment capital** joma (account balance increases; it is capital, never revenue/profit). Own capital posts **OFF** by default — already in account / do not post again — turn it on only if new own money enters. The statement shows Posted (with TX number) or Not posted for every contribution. Existing records are not backfilled automatically. Every investor and pool row has a direct **Edit** button; an old investor contribution that is not in Accounts yet opens with posting ON, so editing/saving the pool posts it exactly once (re-saving never duplicates the TX).
3. Open the pool and add **purchase lots** by existing product code + size, quantity, unit cost and purchase date. Lots are a sub-ledger only: adding a lot never changes total `product_sizes` stock. Total lot cost cannot exceed pool funding, and lots for a size are checked against current stock plus eligible orders since purchase date so the same stock is not claimed twice across pools.
4. Press **Sync allocations** after entering opening lots. Pending/delivered orders are allocated FIFO (oldest lot first) by product code/size. New orders, status changes, manual sales, order edits, due collection, courier-cost edits and Steadfast delivered updates also resync that order. Cancelled orders release allocations; returned parcels keep only courier-cost loss and do not consume lot stock.
5. Record only **direct pool expenses** in the pool, choosing the account paid from. Posting to Cash book is **ON** by default (expense khoroch, counted once in main profit and once in pool net); turn it off only if the same expense is already entered in Accounts. Do not enter courier or COD fee again; those are allocated from orders automatically. Expenses have **Edit** and Delete; editing updates the same linked Cash book entry, turning posting off deletes it, and turning it back on re-posts once.
6. Use **Settle period** to lock a period snapshot. Settled profit/loss is stored per contributor and later profit remains unsettled, so the same profit is not shared twice. Contributions in a settled pool are locked; create a new pool for new money. If a settlement was created by mistake, **Delete settlement snapshot** removes the latest settlement only (audit-logged, contributions unlock); it is blocked while payouts are linked to that settlement — delete/unlink those payouts first.
7. Record investor **payouts** from the investor statement, optionally linked to a pool/settlement and paid from a chosen account. Posting to Cash book is **ON** by default as **Investment profit payout** khoroch (account balance decreases; payout kind is not counted as a profit expense again). Turn it off only explicitly if the payout is already entered in Accounts. Payouts have **Edit** and Delete (date, amount, pool, settlement, account, posting and note are all editable; a settlement from a different pool is rejected). Editing a pool contribution, expense or payout updates its linked Cash book entry in place (no duplicates on re-save); removing a contribution, deleting a pool/payout/expense, or turning posting off deletes the linked entry. Linked entries are locked in the Cash book — change them from Investments.

### Formula

Pool net = delivered net revenue (item price − discount/bundle/coupon share + delivery-income share) − lot unit cost − allocated courier cost − allocated COD fee − direct pool expenses. Returned parcels charge courier cost only.

Each sale/expense event is attributed only among contributions dated on or before that event, so later money does not share earlier profit. Then the investor's profit % or loss % applies to their attributable part.

Example: investor BDT 150,000 + own capital BDT 250,000 = BDT 400,000 pool. Investor funding is 37.5%. Pool net profit BDT 40,000 → attributable profit BDT 15,000 → at 25% profit share, investor profit is BDT 3,750. If the attributable part is a loss, the configured loss % (which may be 100%) applies to that attributable loss.

Permissions: Super admin/Admin/Accountant can read and write; View only can read; Order staff has no access. Investment changes are written to the Activity log and included in backup.

Local test (in-memory database only, no live DB/credentials): `node tests/investments.test.mjs`.

---

## Steadfast tracking (manual + booked parcels)

Admin › **Orders** and Admin › **Courier** can now show live Steadfast status.

### How to use

1. **Parcels booked from the admin** ("Send to Steadfast"): the consignment and tracking code are saved automatically, as before. Open the order and press **Check Steadfast status**.
2. **Parcels booked in the Steadfast app** (e.g. consignment 330053456): open the order in Admin › Orders and use the **Steadfast tracking** form (or Edit order) to paste the consignment ID and/or tracking code, then press **Save tracking**. This only saves the number — it never books a new parcel. A numeric tracking code also fills the consignment ID; an alphanumeric tracking code (e.g. `15BAEB8A`) is looked up by tracking code instead.
3. Press **Check Steadfast status** on the order or on the Courier page. It calls Steadfast's status API (`status_by_cid` / `status_by_trackingcode`) and shows: live delivery status, derived COD status (delivered = COD collected by Steadfast; cancelled = not collected; earlier = pending; prepaid orders show "Prepaid — no COD"), and the checked time. The status, COD status and checked time are saved on the order. If Steadfast says delivered, a shipped order is marked delivered (same as before).
4. The **Courier** page shows tracking number, last Steadfast status, COD status and last-checked time per parcel, with a **Check status** button to refresh.
5. Customers can see the same saved status on the public track page (`/#/track`, order number + mobile number): tracking number, Steadfast status, COD status and last-checked time. The public page never calls Steadfast live and never shows other orders.
6. If Steadfast is not connected (no `STEADFAST_API_KEY` / `STEADFAST_SECRET_KEY` secrets), checking shows "Steadfast is not set up" instead of a fake status. Saving a tracking number still works.

Saving tracking is audit-logged. Status checks use Steadfast's `delivery_status` only — Steadfast's status endpoint does not return a COD-collected flag or an event timestamp, so COD state is derived from the delivery status and the order's due amount, and "last update" is the time the status was last checked.

Local test (in-memory database only, Steadfast API mocked, no live DB/credentials): `node tests/investments.test.mjs` (includes the Steadfast tracking cases).

---

## v14-এ নতুন যা এসেছে (Audit)

- **Audit (নতুন পাতা, সাইডবারে Profit & loss-এর নিচে):** এক চাপে পুরো ব্যবসার হিসাব মিলিয়ে দেখে আর বলে দেয় কোথায় ভুল, কেন ভুল, কীভাবে ঠিক করবেন। প্রতিটি সমস্যার পাশে "Open order", "Open TX-…" বাটন, আর কিছু সমস্যায় এক চাপে ঠিক করার বাটন। ভুল তিন ভাগে: **Must fix** (হিসাব ভুল আসছে), **Check** (ভুল হতে পারে), **Notes** (জানার জন্য)।
  - যা যা দেখে: অর্ডারে যত টাকা পাওয়া লেখা আর Cash book-এ যত জমা, দুটো মেলে কি না; ডেলিভারি হওয়া অর্ডারের বিক্রি Accounts-এ আছে কি না; বাতিল অর্ডারের টাকা থেকে গেছে কি না; মুছে ফেলা অর্ডারের টাকা; অর্ডারের যোগফল; কোনো অ্যাকাউন্টের ব্যালেন্স কোনো দিন মাইনাসে গেছে কি না; একই এন্ট্রি দুবার; শেয়ারহোল্ডার ছাড়া মূলধন; ভুল খাতে খরচ (যেমন ফ্যান "Accessories"-এ); একই নামের দুটো খাত; লাভের ভাগ ১০০% না হলে; মাইনাস স্টক; কেনা দাম ছাড়া পণ্য; এক মাসের বেশি পুরনো বাকি; অনেক দিন ধরে Shipped অর্ডার।
  - **ড্যাশবোর্ডে** উপরে Audit কার্ড: লাল = ঠিক করার মতো ভুল আছে, কমলা = দেখে নিন, সবুজ = সব ঠিক। সাইডবারে কয়টা সমস্যা তার সংখ্যা।
  - রাত ১০টার Telegram হিসাবেও Audit-এর সংখ্যা আসে।
  - এক চাপে ঠিক করা (শুধু Super admin/Admin): "Match the order" (Cash book অর্ডারের সাথে মিলিয়ে দেয়), "Remove empty entries", "Post the sale"। সব Activity log-এ লেখা থাকে।
- **অর্ডারের টাকা Cash book থেকে আর বদলানো যায় না:** অর্ডার থেকে আসা এন্ট্রির টাকা আর খাত লক। বদলাতে হলে Orders › Edit order বা Collect due। তারিখ, অ্যাকাউন্ট, নোট, রসিদ বদলানো যায়। (Al Amin-এর ১,৭০০/১,৫৫০ অমিল এভাবেই হয়েছিল।)
- **New sale-এ কুরিয়ার খরচ:** "Send by courier" বাছলে দুটো নতুন ঘর: **Courier cost** (কুরিয়ারকে আসলে কত দিলেন; এলাকার রেট নিজে বসে, বদলানো যায়) আর **Courier paid** ("Now, from Cash/bKash…" অথবা "Not yet, courier will cut it later")। এখনই দিলে Cash book-এ "Courier charge" খরচ নিজে জমা হয়। নিচে দেখায় কাস্টমার কত দিল, কুরিয়ার কত নিল, আপনার কাছে কত থাকল। লাভে কুরিয়ার খরচ একবারই গোনা হয়।
- **ঠিক করা ভুল:**
  - আগে পুরো টাকা নেওয়া কুরিয়ারের বিক্রিতেও পুরো টাকার উপর COD ফি ধরা হতো; এখন শুধু কুরিয়ার যে টাকা তোলে তার উপর।
  - পুরো টাকা আগেই পাওয়া বিক্রি ডেলিভারি হলে ০ টাকার ফাঁকা এন্ট্রি আর তৈরি হয় না।
  - কুরিয়ারে পাঠানো বিক্রি, যার বাকি টাকা কাস্টমার নিজে দেবে, তাতেও এখন কুরিয়ার খরচ ধরা হয় (আগে "হাতে হাতে" ধরে ০ হতো)। আগের এমন Confirmed/Shipped বিক্রিগুলো প্রথম আপলোডে নিজে ঠিক হয়ে যায়।
  - কুরিয়ারের বিক্রিতে Edit order দিয়ে শুধু ঠিকানা বা নাম বদলালেও সেটা "হাতে হাতে" হয়ে যেত; এখন শুধু টাকার পরিমাণ বদলালে হয়।

**আপলোড:** `worker.js`, `admin.js`, `admin.html`, `admin.css`, `README.md` বদলেছে। নতুন D1/KV লাগবে না, ডাটাবেসের নতুন কলাম নিজে তৈরি হয়।

---

# আগের সংস্করণ

## v13-এ নতুন যা এসেছে (final)

- **Courier (নতুন পাতা):** কয়টা পার্সেল গেল, কুরিয়ারকে মোট কত দিলেন, কাস্টমার ডেলিভারি চার্জ কত দিল, **ফ্রি ডেলিভারি আর ফেরত পার্সেলে দোকান নিজে কত দিল**। এলাকা আর মাস অনুযায়ী। কোনো পার্সেলের আসল খরচ আলাদা হলে ঘরে লিখে Enter।
  - খরচ ধরা হয় Profit & loss › Your costs-এর রেট দিয়ে (ঢাকা/ঢাকার বাইরে)।
  - দোকানে হাতে হাতে বিক্রিতে কুরিয়ার খরচ ধরা হয় না (আগে ভুল করে ধরা হতো, ঠিক করা হয়েছে)। ফেরত পার্সেলের খরচ লাভ থেকে বাদ যায়।
- **Stock count (Accounts › Stock count):** মাস শেষে কাপড় আর রেডি জুব্বার দাম লিখুন। Settings-এ "Monthly stock count" বাছলে লাভ হিসাব হয়: শুরুর স্টক + কেনা − শেষের স্টক।
- **অনেক অর্ডার একসাথে:** Orders-এ টিক দিয়ে Print labels (A4-এ ৮টা লেবেল, COD টাকাসহ), Send to Steadfast, Mark shipped।
- **ব্যাকআপ:** প্রতি শুক্রবার রাতে Telegram-এ পুরো ডাটার ফাইল। Shop info › Backup থেকে যেকোনো সময় ডাউনলোড।
- **অসম্পূর্ণ অর্ডারে SMS:** ১ ঘণ্টা পর একবার মনে করিয়ে দেয় (Shop info › SMS-এ টিক দিন, SMS সেটআপ লাগবে)।
- **রিভিউয়ে ছবি:** কাস্টমার ৩টা পর্যন্ত ছবি দিতে পারে। Admin › Reviews-এ "Add to gallery" দিলে গ্যালারির Customer photos-এ যায়।
- **ড্যাশবোর্ড:** এ মাসে কুরিয়ার খরচ (দোকান কত দিল), এখন স্টকের দাম, চ্যানেল অনুযায়ী বিক্রি।
- Cron এখন প্রতি ঘণ্টায় (রিমাইন্ডারের জন্য); রাতের হিসাব রাত ১০টায়, ব্যাকআপ শুক্রবার রাত ১০টায়।

## v12-এ আরও (গ্যালারি, রাতের হিসাব, ভেরিয়েবল)

- **নতুন গ্যালারি (লুকবুক):** উপরে বড় Featured স্লাইড, অ্যালবাম ট্যাব (Eid 2026, Customer photos…), সব ছবি এক মাপে গোছানো গ্রিড, মাঝে মাঝে বড় ছবি। চাপলে পুরো স্ক্রিন, আঙুলে সরানো, শেয়ার।
- **Shop the look:** Admin › Gallery-তে "Tag thobes" দিয়ে ছবির জুব্বার উপর চাপ দিয়ে প্রোডাক্ট কোড দিন। কাস্টমার ছবিতে বিন্দু আর নিচে দাম ও "Buy" দেখে।
- পণ্যের ছবি থেকে এখন প্রতিটি ডিজাইনের শুধু একটি ছবি আসে (Admin › Gallery-তে বন্ধও করা যায়)।
- **রাতের Telegram হিসাব:** প্রতিদিন রাত ১০টায় আজকের বিক্রি (চ্যানেল অনুযায়ী), লাভ, কনফার্ম/পাঠানো বাকি অর্ডার, বাকি টাকা, চ্যাট, স্টক কম, কাল কাকে ফোন। Admin › Shop info › "Send today’s summary now" দিয়ে পরীক্ষা।
- **ভেরিয়েবল আর মুছবে না:** wrangler.jsonc-এ `keep_vars: true`। তবুও টোকেনগুলো Cloudflare-এ **Secret** টাইপে রাখুন।

## v12-এ নতুন যা এসেছে (মোবাইল)

- **ফিল্টারের সমস্যা ঠিক:** মোবাইলে Colour/Size চাপলে তালিকা পেজের নিচে খুলত, কারণ ফিল্টার বার স্ক্রিনের চেয়ে চওড়া হয়ে যেত। এখন কোনো পেজ স্ক্রিনের চেয়ে চওড়া হয় না।
- **ফিল্টার আর সর্ট শিট:** মোবাইলে Filter/Sort চাপলে নিচ থেকে শিট উঠে আসে, সাথে সাথে কয়টা ফল দেখায়।
- **নিচে অ্যাপের মতো মেনু:** হোম, শপ, খুঁজুন, পছন্দ, কার্ট।
- **পণ্যের ছবি আঙুল দিয়ে সরানো** (নিচে বিন্দু), চাপলে বড় হয়।
- **দ্রুত ছবি:** নতুন ছবি আপলোড করলে নিজে থেকেই ৬০০ পিক্সেলের ছোট কপি হয়, কার্ডে সেটাই দেখায়। আগের ছবির জন্য **Admin › Products › "Speed up photos"** একবার চাপুন।
- **পুরো স্ক্রিনে চেকআউট**, আর এই ফোনে আগের বারের নাম, নম্বর, ঠিকানা নিজে বসে যায়।
- **WhatsApp-এ অর্ডার** বাটন: পণ্য, কোড, রং, সাইজ, দাম লিখে WhatsApp খোলে।
- **বাংলা আগে:** বাংলাদেশ থেকে এলে প্রথমে বাংলায় খোলে (একবার English বাছলে পরে English-এই খোলে)।
- মোবাইলে "Quick add" ও নিচ থেকে উঠে আসে।

## v11-এ নতুন যা এসেছে

- **Sales › + New sale:** দোকান, Facebook, WhatsApp, ফোনের বিক্রি। পণ্য খুঁজে চাপ দিলে যোগ হয়, সাইজ বাছাই, দাম, ছাড়। কাস্টমারের মোবাইল দিলে আগের কাস্টমার চিনে ফেলে। পেমেন্ট Cash/bKash/Nagad/Bank, ভাগ করে (কিছু ক্যাশ কিছু বিকাশ), বা **বাকি**। পুরনো তারিখ দিয়ে আগের বিক্রিও দেওয়া যায়। স্টক কমে, টাকা হিসাবে জমা হয়, কাস্টমারের ইতিহাসে যায়, লাভে কেনা দাম বাদ যায়।
- **বাকি:** অর্ডারে "Collect due" দিয়ে আদায়। ড্যাশবোর্ড, সেলস রিপোর্ট আর কাস্টমার পাতায় মোট বাকি।
- **ফেরত:** অর্ডার Cancelled করার সময় "বাতিল" না "ফেরত" জিজ্ঞেস করে। স্টক ফেরত যায়, টাকার এন্ট্রি মুছে যায়।
- **Edit order (Admin/Super admin):** নাম, মোবাইল, ঠিকানা, তারিখ, চ্যানেল, পণ্যের সংখ্যা ও দাম, ডেলিভারি, ছাড়। স্টক পার্থক্য অনুযায়ী ঠিক হয়, আগের-পরের সব Activity log-এ।
- **Sales রিপোর্ট:** আজ/মাস/বছর/নিজের তারিখ। মোট বিক্রি, কয়টা, গড়, আগের সময়ের তুলনা, বাতিল/ফেরতের হার, কোন চ্যানেল, কোন পণ্য, সাইজ, রং, পেমেন্ট, কে বিক্রি করল, কোন দিন ও কোন সময় বেশি বিক্রি, সেরা কাস্টমার, বাকির তালিকা।
- **কাস্টমার:** কতবার কিনেছে, বাতিল, ফেরত, বাকি, সাধারণ সাইজ ও রং, কোন চ্যানেলে কেনে, বিশ্বাসযোগ্যতা, পুরো টাইমলাইন (অর্ডার, বিক্রি, বাকি আদায়, চ্যাট, রিভিউ), আর **ফলো-আপ তারিখ**।
- **ড্যাশবোর্ড:** মাসের টার্গেট ও দিনে কত লাগবে, আজকের বিক্রি চ্যানেল অনুযায়ী, গত মাসের তুলনা, মোট বাকি, আজ কাকে ফোন করতে হবে, এ মাসের সেরা কাস্টমার।
- Profit & loss-এর খরচের তালিকায় **Edit** বাটন।

## v10-এ নতুন যা এসেছে

### হিসাব (Admin › Accounts) — Google Sheet-এর হিসাব এখন ওয়েবসাইটেই
- **Overview:** হাতে এখন কত টাকা (Cash, bKash, Nagad, Bank আলাদা), কুরিয়ারের কাছে কত পাওনা, জমা, খরচ, নেট লাভ, ১২ মাসের চার্ট, কোন খাতে খরচ।
- **Cash book:** জমা, খরচ আর **ট্রান্সফার** (Cash → bKash ইত্যাদি, এটা আর জমা-খরচ হিসেবে দুবার গোনা হয় না)। ভাউচার নম্বর, রসিদের ছবি, খোঁজা, ফিল্টার, CSV, প্রিন্ট। প্রতিটি এন্ট্রিতে কে যোগ করেছে, কে বদলেছে।
- **ওয়েবসাইটের বিক্রি নিজে থেকেই:** অর্ডার Delivered হলে "Sales" জমা হয় (bKash-এ পেমেন্ট হলে bKash-এ, নইলে "Courier (to receive)"-এ)। কুরিয়ার টাকা পাঠালে "Courier payment received" দিয়ে ব্যাংক/বিকাশে নিন, তাদের চার্জ খরচ হিসেবে যায়।
- **সঠিক লাভ:** কাপড়, সুতা, বোতাম কেনা = **স্টক** (জুব্বা বিক্রি হলে খরচ ধরা হয়), মেশিন = **সম্পদ**। তাই মাল কিনলেই লাভ মাইনাস দেখায় না।
- **Shareholders:** টার্গেট, জমা, বাকি, লাভের ভাগ, কে কত লাভ তুলেছে, আর কত তুলতে পারবে। প্রত্যেকের **Statement** প্রিন্ট।
- **টার্গেট বদলানো (শুধু Super admin):** একজনের বা সবার একসাথে (যেমন ২০,০০০ → ৫০,০০০)। প্রতিটি বদল তারিখ, কে করেছে আর কারণসহ "Target history"-তে থাকে।
- **লাভ ভাগের নিয়ম (Super admin › Accounts › Settings):** সমান ভাগ / যে যত মূলধন দিয়েছে সেই অনুযায়ী / নিজের ঠিক করা %।
- **Google Sheet থেকে আনা:** Entries ট্যাব CSV ডাউনলোড করে Accounts › Import-এ দিন। দুবার দিলেও ডুপ্লিকেট হয় না। "Capital" আর "Share Capital" এক হয়ে যায়।

### টিম আর লগইন (Admin › Team & access)
- প্রত্যেকের নিজের **username আর password**। রোল: **Super admin** (সব), **Admin** (টিম আর হিসাবের সেটিংস ছাড়া সব), **Accountant** (হিসাব আর রিপোর্ট), **Order staff** (অর্ডার, চ্যাট, কাস্টমার; টাকার পাতা দেখে না), **View only** (সব দেখে, কিছু বদলাতে পারে না; পার্টনারদের জন্য ভালো)।
- **মালিকের লগইন:** Username খালি রেখে আগের ADMIN_PASSWORD দিন। এটা সবসময় কাজ করবে, তাই কখনো আটকে যাবেন না।
- ভুল পাসওয়ার্ড বারবার দিলে শুধু সেই ডিভাইস ১৫ মিনিট আটকায়, সবাই না।
- পাসওয়ার্ড বদলালে বা কাউকে বন্ধ করলে তার পুরনো লগইন সাথে সাথে বাতিল।

### Activity log (Admin › Activity log)
কে কখন কী করেছে: লগইন, অর্ডার বদল, পণ্য, হিসাবের এন্ট্রি (আগে কী ছিল, পরে কী হলো), টার্গেট বদল। ব্যক্তি, অংশ আর লেখা দিয়ে খোঁজা যায়।

**আপডেটের পর একবার করুন:** সবাইকে নতুন করে লগইন করতে হবে। মালিক হিসেবে ঢুকে Team-এ পার্টনারদের অ্যাকাউন্ট খুলুন, Accounts › Settings-এ প্রতিটি অ্যাকাউন্টের শুরুর ব্যালেন্স দিন, তারপর Import দিয়ে Sheet-এর পুরনো হিসাব আনুন।

## v9-এ নতুন যা এসেছে

**কাস্টম জুব্বা, ছবিসহ**
1. দুটি তৈরি স্টাইল: **ক্লাসিক সৌদি** (শার্ট কলার, লুকানো বোতাম, কাফ হাতা) আর **বেল্ট কলার** (কলার ছাড়া, সোনালি খোলা বোতাম, কাফ হাতা)। এক চাপে সব অংশ বসে যায়।
2. প্রতিটি অংশ ছবিসহ কার্ডে: কলার (শার্ট/বেল্ট/গোল), সামনের বোতাম (লুকানো/খোলা/চেইন), পকেট (বাম বুকে/বাম বুকে + দুই পাশে/শুধু পাশে/ছাড়া), হাতা (কাফ/কাফলিংক/সাধারণ)।
3. বাম পাশে লাইভ ছবি: বাছাই বদলালে সাথে সাথে বদলায়, বাছাই করা কাপড়ের রঙে। বুকের পকেট সবসময় পরিধানকারীর বাম দিকে।
4. Admin › Tailoring-এ প্রতিটি অপশনের "Picture" বেছে দিন। আগের সেটিংস থাকলে **"Use recommended options with pictures"** চাপুন, তারপর Save।
5. অর্ডারে কাস্টম জুব্বার ছবি দেখা যায়, আর **"Print tailor sheet"**: ছবি, কাপড়, স্টাইল, পুরো মাপ এক পাতায় দর্জির জন্য।

**আমার সাইজ কত?** — পণ্যের পেজ, দ্রুত-কার্ট আর কাস্টম পেজে। উচ্চতা আর ওজন দিলে সাইজ চার্ট মিলিয়ে সাইজ বলে, "এই সাইজ নিন" চাপলে বেছে দেয়। পরে সব পণ্যে সেই সাইজে সবুজ চিহ্ন থাকে।

**অ্যাপ ইনস্টল (PWA)** — কাস্টমার ফোনের হোম স্ক্রিনে আল হাদাফ আইকন রাখতে পারে, অ্যাপ স্টোর ছাড়াই। দ্বিতীয়বার এলে নিচে "Install app" বার আসে; মেনু আর ফুটারেও আছে। আইফোনে Share › Add to Home Screen।

**লাভ-ক্ষতি (Admin › Profit & loss)**
- প্রতিটি পণ্যে **Cost price**, কাপড়ে **Cost per gaj**, আর রিপোর্ট পেজে সেলাই খরচ, কুরিয়ার খরচ, COD ফি দিন।
- বিক্রি, পণ্যের খরচ, গ্রস লাভ, খরচ (Facebook বিজ্ঞাপন, ভাড়া, বেতন…), **নেট লাভ** আর মার্জিন। দিনভিত্তিক চার্ট, কোন পণ্যে কত লাভ, টাকা কোথায় গেল।
- এই মাস / গত মাস / ৩০ দিন / এই বছর / নিজের তারিখ। "Delivered only" দিলে শুধু হাতে আসা টাকা।
- ড্যাশবোর্ডে "Profit this month"।

**নতুন ফাইল:** `thobe.js`, `sw.js`, `manifest.json`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` — সবগুলো আপলোড করবেন।

## v8-এ নতুন যা এসেছে

**কাপড় (Admin › Tailoring › Fabrics)**
1. কাপড়ের ছবি দিলেই রং নিজে থেকে বের হয়, সাথে ইংরেজি আর বাংলা নাম (যেমন Navy / নেভি) আর রঙের পরিবার। আলো-ছায়া আর ভাঁজ বাদ দিয়ে হিসাব হয়, নাম মেলানো হয় CIEDE2000 (ΔE00) দিয়ে।
2. রং ভুল মনে হলে ছবিতে কাপড়ের উপর চাপ দিন, সেখানকার রং বসে যাবে। হাতেও বদলানো যায়।
3. কাপড়ের তথ্য: কী দিয়ে তৈরি, কোন দেশের, কোন মৌসুমের।
4. **কাপড়ের স্টক (গজে)** আর এক জুব্বায় কত গজ লাগে। কাস্টম অর্ডারে স্টক নিজে কমে, বাতিল করলে ফেরত আসে, এক জুব্বার কম থাকলে কাস্টমার আর দেখে না। ড্যাশবোর্ডে "Fabric running low"।
5. কাস্টমারের দিকে: বড় ছবির কাপড়ের কার্ড, রঙের পরিবার দিয়ে ফিল্টার, জুম করে টেক্সচার দেখা, "আর মাত্র ২টির কাপড় আছে"।

**প্রিমিয়াম ছোঁয়া**
6. **ফ্রি ডেলিভারি** (Shop info): নির্দিষ্ট টাকার বেশি অর্ডারে ডেলিভারি ফ্রি, কার্টে "আর ৪৫০ টাকা কিনলে ফ্রি ডেলিভারি" বার।
7. পণ্যের পেজে **ডেলিভারির তারিখ**: "আজ অর্ডার করলে পাবেন শনি ২১ নভেম্বর" (শুক্রবার বাদ দিয়ে হিসাব)।
8. পণ্যের ছবিতে মাউস রাখলে **জুম**, মোবাইলে নিচে **স্থায়ী "কার্টে যোগ করুন" বার**।
9. স্ক্রল করলে **হেডার ছোট আর কাঁচের মতো** হয়, নিচে গেলে "উপরে যান" বাটন।
10. **ঘুরতে থাকা ঘোষণা বার**: Shop info-তে লেখাগুলো `|` দিয়ে আলাদা করুন, যেমন `Cash on delivery | Free delivery over 3000 | 7 days exchange`।
11. পেজ লোড হওয়ার সময় "Loading…" এর বদলে ঝিলমিল করা কার্ডের আকার, ছবিগুলো আলতো করে ভেসে ওঠে।

**ভালো ছবি তোলার নিয়ম:** দিনের আলোতে, ফ্ল্যাশ ছাড়া, কাপড় সমান করে, কাছ থেকে তুলুন। পাশে একটা সাদা কাগজ রাখলে রং সবচেয়ে ঠিক আসে।

## v7-এ নতুন যা এসেছে

1. **নতুন প্রোডাক্ট কার্ড** — উপরে ডানে লাল "Sale" (আগের দাম দিলে), নামের পাশে প্রোডাক্ট কোড, নিচে দাম, কাটা আগের দাম আর লাল "% OFF"। স্টক শেষ হলে ছবির উপর "Out of stock"।
2. **এক কার্ডে সব রং** — একই ডিজাইনের আলাদা রঙের পণ্যে Admin › Products-এ একই **Design group** দিন (যেমন `premium-saudi`)। তখন একটাই কার্ড হয়, "2 colours" চাপলে রঙের বৃত্ত আসে, চাপলে কার্ডের ছবি আর দাম বদলায়।
3. **দ্রুত কার্টে যোগ** — কার্ডের ব্যাগ বাটন চাপলে ছোট উইন্ডোতে রং আর সাইজ বেছে কার্টে যোগ, পণ্যের পেজে না গিয়েই।
4. **ফিল্টার বার** — ক্যাটাগরি পেজে Colour, Size, Price, In stock only আর Sort।
5. **মেনুর নিচে চলমান গ্যালারি** — হোম পেজে মেনুর ঠিক নিচে সব পণ্যের ছবি নিজে নিজে স্লাইড করে। মাউস রাখলে থামে, নাম আর দাম দেখায়, চাপলে পণ্যের পেজে যায়। নতুন পণ্যের ছবি নিজে থেকেই যোগ হয়।

## v6-এ নতুন যা এসেছে

1. **কাস্টমার লিস্ট (কে কতবার কিনেছে)** — Admin › Customers। প্রতিটি কাস্টমার কতবার কিনেছে, কত টাকা খরচ করেছে, শেষ কবে কিনেছে। গ্রুপ: VIP, ২+ বার কিনেছে, একবার কিনেছে, কাস্টম জুব্বার ক্রেতা, ৯০ দিন কেনেনি, বেশি বাতিল। নিজের ট্যাগ (যেমন "Eid buyer") দিতে পারবেন। নাম চাপলে পুরো ইতিহাস আর কী কী কিনেছে দেখায়।
2. **অফার পাঠানো** — কাস্টমারদের টিক দিয়ে "Send SMS offer"। মেসেজে {name} লিখলে প্রত্যেকের নাম বসে যায়, কুপন কোড এক ক্লিকে যোগ হয়। CSV ডাউনলোড করে Facebook বিজ্ঞাপনেও ব্যবহার করা যায়।
3. **হিরো ব্যানার স্লাইডার** — Admin › Banners থেকে ছবি, লেখা, বাটন দিন। হোম পেজে নিজে নিজে স্লাইড করে।
4. **ফেক অর্ডার ধরা** — প্রতিটি অর্ডারে কাস্টমার আগে কতবার নিয়েছে/বাতিল করেছে দেখায়। "Check customer record" চাপলে সব কুরিয়ারের রেকর্ড (BDCOURIER_API_KEY লাগবে)।
5. **Unfinished orders** — চেকআউটে মোবাইল নম্বর দিয়ে অর্ডার না করলে এখানে আসে, এক ক্লিকে কল বা WhatsApp।
6. **উইশলিস্ট আর সম্প্রতি দেখা পণ্য** — জুব্বায় হার্ট দিলে পছন্দের তালিকায় থাকে।
7. **সার্চ** — উপরে খোঁজার আইকন। নাম, রং, কাপড়, কোড দিয়ে খোঁজে।
8. **বান্ডেল অফার** — Shop info থেকে, যেমন "২টি নিলে ১০% ছাড়"। নিজে থেকেই কার্টে হিসাব হয়।
9. **স্টকে ফিরলে জানানো** — স্টক শেষ সাইজে চাপলে কাস্টমার নম্বর রেখে যায়। স্টক বাড়ালে নিজে থেকেই SMS যায়।
10. **কাস্টমার অ্যাকাউন্ট** — মোবাইল নম্বর + SMS কোড দিয়ে লগইন, আগের অর্ডার, আবার অর্ডার, ঠিকানা সেভ (SMS সেটআপ লাগবে)।
11. **SEO** — প্রতিটি পণ্যের নিজের লিংক (যেমন `/p/AH-1001`), Google আর Facebook শেয়ারে ছবি-দাম দেখায়, `sitemap.xml`। Google Search Console-এ sitemap জমা দিন।
12. **bKash অনলাইন পেমেন্ট** — কাস্টমার bKash পেজে সরাসরি পেমেন্ট করে, Transaction ID লাগে না।

## bKash অনলাইন পেমেন্ট চালু করা

1. bKash-এ মার্চেন্ট অ্যাকাউন্ট খুলে **Payment Gateway (Tokenized Checkout)** চান। ওরা App Key, App Secret, Username, Password দেবে।
2. প্রথমে **sandbox** (টেস্ট) চাবি দিয়ে Cloudflare-এ এই Secret-গুলো দিন: `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD`।
3. চেকআউটে "bKash (pay now)" বেছে টেস্ট করুন। bKash-এর টেস্ট ওয়ালেট: 01770618575, OTP 123456, PIN 12121।
4. ঠিক থাকলে আসল চাবিগুলো দিন আর আরেকটা Secret যোগ করুন: `BKASH_MODE` = `live`।

## কুরিয়ার ফ্রড চেক

bdcourier.com-এ অ্যাকাউন্ট খুলে API key নিন, Cloudflare-এ `BDCOURIER_API_KEY` নামে Secret দিন। শুধু নতুন অর্ডার যাচাইয়ের জন্য ব্যবহার করুন।

## v5-এ যা এসেছিল

1. **অ্যানিমেশন** — হোম পেজের শিরোনাম ধাপে ধাপে আসে, স্ক্রল করলে প্রোডাক্ট কার্ড আর সেকশন ভেসে ওঠে, ছবিতে মাউস রাখলে জুম, কার্টে যোগ করলে কার্ট আইকন লাফায়, কার্ট/চেকআউট স্লাইড করে খোলে। যাদের ফোনে "Reduce motion" চালু, তাদের জন্য অ্যানিমেশন বন্ধ থাকে।
2. **অটোমেটিক অ্যানিমেটেড গ্যালারি** — যত পণ্যের ছবি যোগ করবেন, সব নিজে থেকেই গ্যালারিতে চলে আসে। হোম পেজে দুই সারি ছবি উল্টো দিকে নিজে নিজে স্লাইড করে (মাউস রাখলে থামে)। গ্যালারি পেজে ক্যাটাগরি অনুযায়ী ফিল্টার। ছবিতে ক্লিক করলে বড় হয়, সেখান থেকে পণ্যে যাওয়া যায়।
3. **অর্ডার ডিলিট** — Orders-এ প্রতিটি অর্ডারে "Delete order"। New বা Confirmed অর্ডার মুছলে স্টক ফেরত যায়।
4. **কুপন** — Admin › Coupons। শতাংশ ছাড়, নির্দিষ্ট টাকা ছাড়, বা ফ্রি ডেলিভারি; সর্বনিম্ন অর্ডার, কতবার ব্যবহার, শেষ তারিখ। কাস্টমার চেকআউটে কোড দেয়।
5. **রিভিউ ও রেটিং** — প্রোডাক্ট পেজে স্টার রেটিং আর রিভিউ। Admin › Reviews থেকে Approve করলে তবেই দেখায়। যে নম্বরে ডেলিভারি পেয়েছে সেই নম্বর দিলে "Verified buyer" চিহ্ন।
6. **Facebook Pixel** — Admin › Shop info-তে Pixel ID দিন। PageView, ViewContent, AddToCart, InitiateCheckout, Purchase নিজে থেকেই যায়।
7. **Steadfast কুরিয়ার** — অর্ডারে "Send to Steadfast" ক্লিক করলে পার্সেল বুক হয়, ট্র্যাকিং নম্বর সেভ হয়, অর্ডার Shipped হয়। কাস্টমার Track order পেজে Steadfast লিংক পায়।
8. **SMS** — অর্ডার পেলে, কনফার্ম হলে, পাঠালে, ডেলিভারি হলে কাস্টমারকে SMS (bulksmsbd.net)। কোনটায় যাবে Admin › Shop info থেকে ঠিক করবেন।

## Steadfast চালু করা

1. Steadfast মার্চেন্ট প্যানেল বা সাপোর্ট থেকে **API Key** আর **Secret Key** নিন।
2. Cloudflare › Workers › al-hadaf › Settings › Variables and Secrets › Add (Type: Secret):
   - `STEADFAST_API_KEY`
   - `STEADFAST_SECRET_KEY`
3. Admin › Shop info › Courier-এ "Steadfast connected" দেখালে তৈরি।

## SMS চালু করা (bulksmsbd.net)

1. bulksmsbd.net-এ অ্যাকাউন্ট খুলে ব্যালেন্স রিচার্জ করুন, **API Key** আর **Sender ID** নিন।
2. ওদের ড্যাশবোর্ডে Phone Book › IP White List থেকে IP whitelisting **বন্ধ** করুন (Cloudflare-এর IP বদলায়, তাই এটা জরুরি)।
3. Cloudflare-এ দুটো Secret যোগ করুন: `SMS_API_KEY` আর `SMS_SENDER_ID`।
4. Admin › Shop info › SMS to customers-এ কোন কোন সময়ে SMS যাবে টিক দিয়ে Save করুন।

## v4-এ যা এসেছিল

1. **সোশ্যাল আইকন** — Facebook, Messenger, WhatsApp, Instagram, YouTube, TikTok, Email। Admin › Shop info থেকে লিংক দিলেই footer, মেনু আর Contact পেজে আইকন দেখাবে। খালি রাখলে লুকানো থাকবে।
2. **লাইভ চ্যাট** — ওয়েবসাইটের নিচে ডানে চ্যাট বাটন। কাস্টমারের মেসেজ Admin › Chats-এ আসে, সেখান থেকে উত্তর দেবেন। মেনুতে না-পড়া মেসেজের সংখ্যা দেখায়। চ্যাট কাস্টমারের ফোনে সেভ থাকে।
3. **নিজের মাপে জুব্বা** (`/#/custom`) — কাস্টমার কাপড় → স্টাইল (কলার, হাতা, পকেট, বোতাম) → সাইজ বা নিজের মাপ (ইঞ্চি) বেছে অর্ডার করে। দাম সার্ভারে হিসাব হয়। Admin › Tailoring থেকে কাপড়, অপশন আর দাম বদলাবেন। অর্ডারে পুরো মাপ দেখা যায়।
4. **গ্যালারি** — Admin › Gallery থেকে ছবি আপলোড। হোম পেজে আর `/#/gallery` পেজে দেখায়, ক্লিক করলে বড় হয় (lightbox)। প্রোডাক্ট পেজের ছবিতেও ক্লিক করে বড় দেখা যায়।
5. **প্রফেশনাল অ্যাডমিন** — সাইডবার, Dashboard (আজ/৭ দিন/৩০ দিনের বিক্রি, চার্ট, বেস্ট সেলার, লো স্টক, To do), Customers, অর্ডারে তারিখ ফিল্টার, CSV ডাউনলোড, ইনভয়েস প্রিন্ট, প্রাইভেট নোট।
6. **অর্ডার ট্র্যাক** (`/#/track`) — অর্ডার নম্বর + মোবাইল দিয়ে কাস্টমার নিজেই অবস্থা দেখতে পারে।
7. **Telegram নোটিফিকেশন** (ঐচ্ছিক) — নতুন অর্ডার আর চ্যাট আসলে মোবাইলে মেসেজ।

## আপলোড / ডেপ্লয়

GitHub রিপোতে পুরনো ফাইলগুলো এই ফাইলগুলো দিয়ে বদলে দিন (Add file › Upload files, একই নামে)। Cloudflare নিজেই নতুন ভার্সন চালু করবে।

- নতুন কোনো D1 বা KV লাগবে না। `wrangler.jsonc`-এ v12 থেকে `keep_vars` আর v13 থেকে প্রতি ঘণ্টার cron আছে, তাই রিপোতে এটাও সর্বশেষটা রাখুন।
- ডাটাবেসের নতুন টেবিল (fabrics, gallery, chats, messages) প্রথম ভিজিটে নিজে নিজেই তৈরি হয়। পুরনো অর্ডার, প্রোডাক্ট সব থাকবে।
- রিপোর পুরনো `products.js` আর লাগে না, চাইলে মুছে দিতে পারেন।

## Telegram নোটিফিকেশন চালু করা

1. Telegram-এ **@BotFather** খুলুন, `/newbot` লিখে একটি বট বানান। যে **token** দেবে সেটা কপি করুন।
2. নিজের নতুন বটকে একটা মেসেজ দিন (যেমন "hi")।
3. ব্রাউজারে খুলুন: `https://api.telegram.org/bot<TOKEN>/getUpdates` — সেখানে `"chat":{"id": 123456789` এই সংখ্যাটা আপনার **chat id**।
4. Cloudflare Dashboard › Workers › al-hadaf › Settings › Variables and Secrets › Add:
   - `TELEGRAM_BOT_TOKEN` = টোকেন
   - `TELEGRAM_CHAT_ID` = chat id
5. Save করুন। এখন থেকে নতুন অর্ডার আর চ্যাটের মেসেজ ফোনে আসবে।

## Cloudflare ফ্রি প্ল্যানে চ্যাট

চ্যাট উইন্ডো খোলা থাকলে প্রতি ৪ সেকেন্ডে, বন্ধ থাকলে প্রতি ৪৫ সেকেন্ডে নতুন মেসেজ চেক করে, শুধু যে কাস্টমার চ্যাট শুরু করেছে তার জন্য। ফ্রি প্ল্যানের দিনে ১ লাখ রিকোয়েস্ট ছোট দোকানের জন্য যথেষ্ট।
