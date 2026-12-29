// ===== ওয়েবসাইটের সব লেখা: English (en) আর বাংলা (bn) =====
// লেখা বদলাতে শুধু উদ্ধৃতির ভেতরের অংশ বদলান।
const STR = {
  en: {
    langSwitch: 'বাংলা',
    loading: 'Loading…', onlyLeft: n => `Only ${n} left`, emptyList: 'New products are coming soon.',
    errStock: 'Some items in your cart just sold out. Please check your cart.', errServer: 'Could not place the order. Check your connection and try again.',
    placing: 'Placing order…', alsoWa: 'Also send on WhatsApp',
    announce: 'Cash on delivery all over Bangladesh. Easy size exchange within 7 days.',
    menu: 'Menu', close: 'Close', home: 'Home', items: 'items',
    sortDefault: 'Featured', sortLow: 'Price: low to high', sortHigh: 'Price: high to low',
    heroTitle: 'Premium Arabian Jubba & Thobe in Bangladesh',
    heroText: 'Ready-made jubba for Jumu’ah, Eid and every day — Saudi, Omani, Kuwaiti and Moroccan cuts, cash on delivery all over Bangladesh.',
    shopThobe: 'Shop jubba', shopBy: 'Shop by category',
    newArrivals: 'New arrivals', viewAll: 'View all', allThobes: 'Arabian Jubba & Thobe Collection',
    promoTitle: 'Father and son, matching for Eid',
    promoText: 'The same Saudi Classic in two sizes, sold together as one set.',
    promoBtn: 'Shop the set',
    trust: [
      ['Cash on delivery', 'Pay when the parcel reaches you'],
      ['7-day exchange', 'Size not right? Swap it'],
      ['Fast delivery', '1–2 days inside Dhaka'],
      ['Checked by hand', 'Every piece inspected before dispatch']
    ],
    code: 'Product code', color: 'Colour', size: 'Size', sizeGuide: 'Size guide',
    pickSize: 'Select a size to continue.', soldOut: 'Sold out',
    addToCart: 'Add to cart', buyNow: 'Buy now', orderWa: 'Ask about this on WhatsApp',
    materials: 'Materials', care: 'Care', deliveryExchange: 'Delivery and exchange',
    careList: ['Wash separately in cool water', 'Do not bleach', 'Do not tumble dry', 'Iron on medium heat', 'Do not iron over buttons'],
    deliveryText: (a, b) => `Inside Dhaka ${a}, 1–2 days. Outside Dhaka ${b}, 2–4 days. Unused items can be exchanged for another size within 7 days.`,
    related: 'You may also like', allProducts: 'All products', currentProduct: 'Viewing',
    added: n => `${n} added to cart`,
    cartTitle: 'Your cart', cartEmpty: 'Your cart is empty.', continueShopping: 'Continue shopping',
    subtotal: 'Subtotal', deliveryCharge: 'Delivery charge', total: 'Total',
    deliveryLater: 'Delivery charge is added at checkout.', checkout: 'Checkout', remove: 'Remove',
    sizeIs: s => `Size ${s}`,
    checkoutTitle: 'Place your order', name: 'Full name', phone: 'Mobile number',
    address: 'Full address', addressPh: 'House, road, area, thana, district',
    area: 'Delivery area', inside: 'Inside Dhaka', outside: 'Outside Dhaka',
    chargeIs: m => `Delivery charge ${m}`,
    payment: 'Payment', cod: 'Cash on delivery', codNote: 'Pay when you receive it',
    bkash: 'bKash / Nagad', bkashNote: 'Send Money now and enter the Transaction ID',
    sendTo: (m, n) => `Send ${m} to <strong>${n}</strong> with Send Money, then enter the Transaction ID below.`,
    trx: 'Transaction ID', note: 'Note (optional)', notePh: 'For example, your son’s age for the father and son set',
    confirm: 'Confirm order',
    errName: 'Enter your name.', errPhone: 'Enter a valid mobile number, like 01712345678.',
    errAddress: 'Enter your full address so the courier can find you.', errTrx: 'Enter the bKash/Nagad Transaction ID.',
    thanks: 'Jazakallahu khairan!', orderNo: 'Your order number',
    thanksText: 'We have received your order and will call you soon to confirm it.',
    sendWa: 'Send order on WhatsApp',
    wa: { order: 'New order', name: 'Name', phone: 'Mobile', address: 'Address', area: 'Area', items: 'Items', pay: 'Payment', note: 'Note' },
    legal: 'Legal', information: 'Information', company: 'Company', service: 'Customer service', payBy: 'You can pay by',
    rights: 'All rights reserved.', notFound: 'This page could not be found.', backHome: 'Back to home',
    pages: {
      'size-guide': 'Size guide', shipping: 'Shipping policy', exchange: 'Exchange and refund',
      privacy: 'Privacy policy', about: 'About', contact: 'Contact'
    },
    sizeIntro: 'Our thobe sizes are based on length in inches (measured from shoulder to hem) and garment chest. Designed in a comfortable Relaxed Arabian Fit. Find your height and weight below to pick your ideal size. Custom size (made to measure) is BDT 2,100.',
    sizeCols: ['Size', 'Length', 'Chest (garment)', 'Collar', 'Sleeve', 'Your height', 'Approx. weight'],
    sizeNotes: '<h2>Important sizing notes</h2><ul><li><strong>Garment chest:</strong> chest measurements are the actual garment (full round), not your body size. For a comfortable Arabian fit, choose a size about 4" larger than your body chest.</li><li><strong>Ankle-length fit:</strong> if you prefer your jubba strictly above the ankles, consider sizing down in length or ordering Custom Size (made to measure, BDT 2,100).</li><li><strong>Need 50" length?</strong> For height 5\'0"–5\'2", 50-inch length is custom-made (made to measure, BDT 2,100).</li><li><strong>Between sizes?</strong> If you have a broader build or prefer a looser drape, choose the larger size.</li></ul>',
    pageText: {
      shipping: '<p>We deliver all over Bangladesh through trusted courier partners. Orders inside Dhaka usually arrive in 1–2 days, and outside Dhaka in 2–4 days.</p><p>After you order, we call to confirm before dispatch. Delivery charge is shown at checkout.</p>',
      exchange: '<p>If the size does not fit, you can exchange an unused item with its tags within 7 days of delivery. Contact us on WhatsApp with your order number.</p><p>If an item arrives damaged or wrong, tell us within 48 hours and we will replace it at no cost.</p><h2>Courier cost</h2><ul><li>If the return is because of our mistake (wrong item, wrong size sent or damaged item), we pay the courier cost.</li><li>If the size does not fit, you change your mind or you have another personal reason, the customer pays the courier cost.</li></ul><h2>Refund</h2><p>With cash on delivery, you do not pay in advance. If you return the parcel at the time of delivery, you do not pay for the product, only the courier cost. If the return is because of our mistake, we pay that cost too.</p>',
      privacy: '<p>We use your name, phone number and address only to deliver your order and contact you about it. We never sell or share your information with anyone except our courier partner.</p>',
      about: '<p>Al Hadaf means “the goal”. We make thobes for Bangladeshi men who want clothing for prayer and celebration that is comfortable, modest and made with care.</p><p>Every piece is checked by hand before it leaves us.</p>',
      contact: '<p>Call or message us, we usually reply within an hour.</p>'
    }
  },

  bn: {
    langSwitch: 'English',
    loading: 'লোড হচ্ছে…', onlyLeft: n => `মাত্র ${n}টি বাকি`, emptyList: 'নতুন পণ্য শিগগিরই আসছে।',
    errStock: 'কার্টের কিছু পণ্য এইমাত্র শেষ হয়ে গেছে। কার্ট দেখে নিন।', errServer: 'অর্ডার করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।',
    placing: 'অর্ডার হচ্ছে…', alsoWa: 'WhatsApp-এও পাঠান',
    announce: 'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি। ৭ দিনের মধ্যে সহজ সাইজ এক্সচেঞ্জ।',
    menu: 'মেনু', close: 'বন্ধ করুন', home: 'হোম', items: 'টি পণ্য',
    sortDefault: 'বাছাই করা', sortLow: 'দাম: কম থেকে বেশি', sortHigh: 'দাম: বেশি থেকে কম',
    heroTitle: 'বাংলাদেশে প্রিমিয়াম আরবিয়ান জুব্বা',
    heroText: 'জুমা, ঈদ আর প্রতিদিনের জন্য রেডিমেড জুব্বা — সৌদি, ওমানি, কুয়েতি আর মরোক্কান কাট, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
    shopThobe: 'জুব্বা দেখুন', shopBy: 'ক্যাটাগরি',
    newArrivals: 'নতুন এসেছে', viewAll: 'সব দেখুন', allThobes: 'আরবিয়ান জুব্বা কালেকশন',
    promoTitle: 'বাবা-ছেলে, ঈদে একই সাজে',
    promoText: 'একই সৌদি ক্লাসিক, দুই সাইজে, এক সেটে।',
    promoBtn: 'সেটটি দেখুন',
    trust: [
      ['ক্যাশ অন ডেলিভারি', 'পার্সেল হাতে পেয়ে টাকা দিন'],
      ['৭ দিনে এক্সচেঞ্জ', 'সাইজ না মিললে বদলে নিন'],
      ['দ্রুত ডেলিভারি', 'ঢাকায় ১–২ দিনে'],
      ['হাতে যাচাই করা', 'পাঠানোর আগে প্রতিটি পিস চেক করা হয়']
    ],
    code: 'প্রোডাক্ট কোড', color: 'রং', size: 'সাইজ', sizeGuide: 'সাইজ গাইড',
    pickSize: 'আগে একটি সাইজ বেছে নিন।', soldOut: 'স্টক শেষ',
    addToCart: 'কার্টে যোগ করুন', buyNow: 'এখনই কিনুন', orderWa: 'WhatsApp-এ জিজ্ঞেস করুন',
    materials: 'কাপড়', care: 'যত্ন', deliveryExchange: 'ডেলিভারি ও এক্সচেঞ্জ',
    careList: ['আলাদা করে ঠান্ডা পানিতে ধুয়ে নিন', 'ব্লিচ ব্যবহার করবেন না', 'ড্রায়ারে শুকাবেন না', 'মাঝারি তাপে ইস্ত্রি করুন', 'বোতামের উপর ইস্ত্রি করবেন না'],
    deliveryText: (a, b) => `ঢাকার ভেতরে ${a}, ১–২ দিনে। ঢাকার বাইরে ${b}, ২–৪ দিনে। অব্যবহৃত পণ্য ৭ দিনের মধ্যে অন্য সাইজে বদলানো যাবে।`,
    related: 'আরও দেখুন', allProducts: 'সব প্রোডাক্ট', currentProduct: 'এটি দেখছেন',
    added: n => `${n} কার্টে যোগ হয়েছে`,
    cartTitle: 'আপনার কার্ট', cartEmpty: 'আপনার কার্ট খালি।', continueShopping: 'কেনাকাটা চালিয়ে যান',
    subtotal: 'সাবটোটাল', deliveryCharge: 'ডেলিভারি চার্জ', total: 'মোট',
    deliveryLater: 'ডেলিভারি চার্জ চেকআউটে যোগ হবে।', checkout: 'চেকআউট', remove: 'বাদ দিন',
    sizeIs: s => `সাইজ ${s}`,
    checkoutTitle: 'অর্ডার করুন', name: 'আপনার নাম', phone: 'মোবাইল নম্বর',
    address: 'পুরো ঠিকানা', addressPh: 'বাসা, রোড, এলাকা, থানা, জেলা',
    area: 'ডেলিভারি এলাকা', inside: 'ঢাকার ভেতরে', outside: 'ঢাকার বাইরে',
    chargeIs: m => `ডেলিভারি চার্জ ${m}`,
    payment: 'পেমেন্ট', cod: 'ক্যাশ অন ডেলিভারি', codNote: 'পণ্য হাতে পেয়ে টাকা দিন',
    bkash: 'bKash / Nagad', bkashNote: 'এখনই Send Money করে Transaction ID দিন',
    sendTo: (m, n) => `${m} এই নম্বরে Send Money করুন: <strong>${n}</strong>, তারপর নিচে Transaction ID লিখুন।`,
    trx: 'Transaction ID', note: 'নোট (ঐচ্ছিক)', notePh: 'যেমন: বাবা-ছেলে সেটে ছেলের বয়স',
    confirm: 'অর্ডার কনফার্ম করুন',
    errName: 'আপনার নাম লিখুন।', errPhone: 'সঠিক মোবাইল নম্বর দিন, যেমন 01712345678।',
    errAddress: 'পুরো ঠিকানা লিখুন, যাতে কুরিয়ার সহজে খুঁজে পায়।', errTrx: 'bKash/Nagad-এর Transaction ID দিন।',
    thanks: 'জাযাকাল্লাহু খাইরান!', orderNo: 'আপনার অর্ডার নম্বর',
    thanksText: 'আপনার অর্ডার পেয়েছি। শিগগিরই ফোন করে কনফার্ম করব।',
    sendWa: 'WhatsApp-এ অর্ডার পাঠান',
    wa: { order: 'নতুন অর্ডার', name: 'নাম', phone: 'মোবাইল', address: 'ঠিকানা', area: 'এলাকা', items: 'পণ্য', pay: 'পেমেন্ট', note: 'নোট' },
    legal: 'নীতিমালা', information: 'তথ্য', company: 'আমাদের সম্পর্কে', service: 'গ্রাহক সেবা', payBy: 'পেমেন্ট করতে পারবেন',
    rights: 'সর্বস্বত্ব সংরক্ষিত।', notFound: 'পেজটি খুঁজে পাওয়া যায়নি।', backHome: 'হোমে ফিরে যান',
    pages: {
      'size-guide': 'সাইজ গাইড', shipping: 'ডেলিভারি নীতি', exchange: 'এক্সচেঞ্জ ও রিফান্ড',
      privacy: 'গোপনীয়তা নীতি', about: 'আমাদের কথা', contact: 'যোগাযোগ'
    },
    sizeIntro: 'আমাদের জুব্বার সাইজ মানে লম্বা (ইঞ্চি, কাঁধ থেকে নিচ পর্যন্ত) ও জুব্বার বুকের মাপ। আরামদায়ক Relaxed Arabian Fit। নিচে উচ্চতা ও ওজন মিলিয়ে সাইজ বেছে নিন। কাস্টম সাইজ (নিজের মাপে) ২,১০০ টাকা।',
    sizeCols: ['সাইজ', 'লম্বা', 'বুক (জুব্বা)', 'কলার', 'হাতা', 'আপনার উচ্চতা', 'আনুমানিক ওজন'],
    sizeNotes: '<h2>জরুরি নোট</h2><ul><li><strong>জুব্বার বুক:</strong> বুকের মাপ জুব্বার আসল মাপ (পুরো ঘের), শরীরের মাপ নয়। আরামদায়ক ফিটের জন্য শরীরের বুকের চেয়ে প্রায় ৪ ইঞ্চি বড় সাইজ নিন।</li><li><strong>টাখনুর উপরে:</strong> জুব্বা টাখনুর উপরে পরতে চাইলে লম্বায় এক সাইজ ছোট নিন, অথবা কাস্টম সাইজ (নিজের মাপে, ২,১০০ টাকা) অর্ডার করুন।</li><li><strong>৫০ ইঞ্চি লম্বা লাগবে?</strong> উচ্চতা ৫\'০"–৫\'২" হলে ৫০ ইঞ্চি লম্বা কাস্টম বানাতে হবে (নিজের মাপে, ২,১০০ টাকা)।</li><li><strong>দুই সাইজের মাঝামাঝি?</strong> শরীর ভারী হলে বা ঢিলেঢালা পছন্দ হলে বড় সাইজটা নিন।</li></ul>',
    pageText: {
      shipping: '<p>বিশ্বস্ত কুরিয়ারের মাধ্যমে সারা বাংলাদেশে ডেলিভারি দিই। ঢাকার ভেতরে সাধারণত ১–২ দিনে, ঢাকার বাইরে ২–৪ দিনে পৌঁছায়।</p><p>অর্ডারের পর পাঠানোর আগে আমরা ফোন করে কনফার্ম করি। ডেলিভারি চার্জ চেকআউটে দেখানো হয়।</p>',
      exchange: '<p>সাইজ না মিললে ডেলিভারির ৭ দিনের মধ্যে ট্যাগসহ অব্যবহৃত পণ্য বদলে নিতে পারবেন। অর্ডার নম্বর দিয়ে WhatsApp-এ যোগাযোগ করুন।</p><p>পণ্য ক্ষতিগ্রস্ত বা ভুল এলে ৪৮ ঘণ্টার মধ্যে জানান, আমরা বিনা খরচে বদলে দেব।</p><h2>কুরিয়ার খরচ</h2><ul><li>আমাদের ভুলে (ভুল পণ্য, ভুল সাইজ বা নষ্ট পণ্য) ফেরত এলে কুরিয়ার খরচ আমরা দেব।</li><li>সাইজ না মেলা, পছন্দ না হওয়া বা অন্য কোনো ব্যক্তিগত কারণে হলে কুরিয়ার খরচ গ্রাহক দেবেন।</li></ul><h2>রিফান্ড</h2><p>ক্যাশ অন ডেলিভারিতে আগে কোনো টাকা দিতে হয় না। ডেলিভারির সময় পার্সেল ফেরত দিলে পণ্যের দাম দিতে হবে না, শুধু কুরিয়ার খরচ দিতে হবে। আমাদের ভুলে ফেরত হলে সেই খরচও আমরা দেব।</p>',
      privacy: '<p>আপনার নাম, ফোন নম্বর আর ঠিকানা শুধু অর্ডার ডেলিভারি আর যোগাযোগের জন্য ব্যবহার করি। কুরিয়ার ছাড়া কারও সাথে আপনার তথ্য শেয়ার বা বিক্রি করি না।</p>',
      about: '<p>আল হাদাফ মানে “লক্ষ্য”। নামাজ আর উৎসবের জন্য আরামদায়ক, শালীন আর যত্নে তৈরি জুব্বা আমরা বানাই বাংলাদেশের মানুষের জন্য।</p><p>পাঠানোর আগে প্রতিটি পিস হাতে যাচাই করা হয়।</p>',
      contact: '<p>ফোন বা মেসেজ দিন, সাধারণত এক ঘণ্টার মধ্যে উত্তর দিই।</p>'
    }
  }
};

// ===== সাইজ গাইড টেবিল — নিজের মাপ দিয়ে বদলে নিন =====
const SIZE_CHART = [
  ['XS/52', '52"', '40"', '15.5"', '23"', '5\'3" – 5\'4"', '53–62 kg'],
  ['S/54', '54"', '42"', '16"', '24"', '5\'5" – 5\'6"', '62–72 kg'],
  ['M/56', '56"', '44"', '16.5"', '25"', '5\'7" – 5\'8"', '72–82 kg'],
  ['L/58', '58"', '46"', '17"', '25.5"', '5\'9" – 5\'10"', '82–92 kg'],
  ['XL/60', '60"', '48"', '17.5"', '26"', '5\'11" – 6\'0"', '92–102 kg'],
  ['2XL/62', '62"', '50"', '18"', '26.5"', '6\'1" – 6\'2"', '102–112 kg']
];

// ===== v4: নতুন ফিচারের লেখা (নিজের মাপে জুব্বা, গ্যালারি, চ্যাট, অর্ডার ট্র্যাক) =====
Object.assign(STR.en, {
  customNav: 'Custom size', customBadge: 'Made to measure', galleryNav: 'Gallery', trackNav: 'Track order', followUs: 'Follow us',
  customTitle: 'Make a thobe to your measurements',
  customIntro: 'Choose the fabric and style, give us your size, and our tailors make it for you.',
  stepFabric: 'Fabric', stepStyle: 'Style', stepFit: 'Size', stepReview: 'Review',
  fitStandard: 'Standard size', fitStandardNote: 'Pick from our size chart, made in your chosen fabric and style.',
  fitMeasure: 'My own measurements', fitMeasureNote: 'Measure a thobe or kurta that fits you well, in inches.',
  meas: { length: 'Length', chest: 'Chest', shoulder: 'Shoulder', sleeve: 'Sleeve', neck: 'Neck', cuff: 'Sleeve opening', waist: 'Waist', height: 'Your height' },
  measHelp: {
    length: 'Back of the neck down to where the hem should end',
    chest: 'All the way round, under the arms, at the widest part',
    shoulder: 'Across the back, from one shoulder edge to the other',
    sleeve: 'Shoulder edge down to the wrist',
    neck: 'Round the base of the neck, with one finger of room',
    cuff: 'Round the wrist, plus the room you like',
    waist: 'Round the belly at the navel',
    height: 'For example 5\'8"'
  },
  inches: 'in', optional: 'optional', fitPref: 'How do you like it to fit?',
  fits: { regular: 'Regular', slim: 'Slim', loose: 'Loose' },
  customNote: 'Anything else for the tailor? (optional)', customNotePh: 'For example: keep the sleeves a little short',
  tailoring: 'Tailoring', fabricL: 'Fabric', extras: 'Style extras', perPiece: 'Price per thobe',
  saveMeas: 'Remember these measurements on this device',
  customAdd: 'Add to cart', customErrFabric: 'Choose a fabric.', customErrSize: 'Choose a size.',
  customErrMeas: 'Fill in the measurements marked in bold, in inches.',
  customLead: n => `Ready to ship about ${n} days after we confirm your order by phone.`,
  customNoReturn: 'Made-to-measure thobes cannot be returned, but we will alter it for free if the fit is not right.',
  customOff: 'Custom orders are paused right now. Please check back soon.',
  customAdded: 'Your custom thobe is in the cart',
  madeToMeasure: 'Made to measure', customItem: 'Custom thobe', edit: 'Edit',
  customPromoTitle: 'Your size, your fabric, your style',
  customPromoText: 'Choose from our fabrics and cuts, send your measurements, and we tailor the thobe for you.',
  customPromoBtn: 'Design your thobe',
  customFromProduct: 'Need a different length or fit? Have it made to your measurements.',
  next: 'Next', back: 'Back', from: 'from',
  galleryTitle: 'Gallery', galleryIntro: 'Our customers, our workshop and our latest pieces.',
  galleryEmpty: 'Photos are coming soon.', viewProduct: 'See this product', prev: 'Previous', nextPhoto: 'Next', photo: 'Photo',
  chatTitle: 'Chat with us', chatIntro: 'Ask about sizes, fabric or your order. We usually reply within an hour.',
  chatName: 'Your name', chatPhone: 'Mobile number (optional)', chatMsgPh: 'Write your message…',
  chatStart: 'Start chat', chatSend: 'Send', chatShop: 'Al Hadaf', chatOr: 'Or message us on',
  chatErr: 'Message not sent. Check your connection and try again.',
  chatWait: 'Thanks! We will reply here soon. You can close this window, your chat is saved on this device.',
  chatClosed: 'This chat was closed. Send a message to open it again.', chatOpen: 'Chat', chatEnd: 'Start a new chat',
  trackTitle: 'Track your order', trackIntro: 'Enter the order number from your confirmation and the mobile number you used.',
  trackNo: 'Order number', trackPhone: 'Mobile number', trackBtn: 'Track order', trackPlaced: 'Placed on',
  trackErr: 'Could not find the order. Check both numbers and try again.',
  statuses: { new: 'Received', confirmed: 'Confirmed', shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' },
  trackLater: 'You can follow your order any time from “Track order”.'
});

Object.assign(STR.bn, {
  customNav: 'নিজের মাপে জুব্বা', customBadge: 'কাস্টম সাইজ', galleryNav: 'গ্যালারি', trackNav: 'অর্ডার ট্র্যাক', followUs: 'আমাদের ফলো করুন',
  customTitle: 'নিজের মাপে জুব্বা বানান',
  customIntro: 'কাপড় আর স্টাইল বেছে নিন, মাপ দিন, আমাদের দর্জি আপনার জন্য বানিয়ে দেবে।',
  stepFabric: 'কাপড়', stepStyle: 'স্টাইল', stepFit: 'সাইজ', stepReview: 'রিভিউ',
  fitStandard: 'স্ট্যান্ডার্ড সাইজ', fitStandardNote: 'সাইজ চার্ট থেকে বেছে নিন, আপনার পছন্দের কাপড় আর স্টাইলে বানানো হবে।',
  fitMeasure: 'আমার নিজের মাপ', fitMeasureNote: 'আপনার গায়ে ঠিকঠাক লাগে এমন জুব্বা বা পাঞ্জাবি মেপে ইঞ্চিতে লিখুন।',
  meas: { length: 'লম্বা', chest: 'বুক', shoulder: 'কাঁধ', sleeve: 'হাতা', neck: 'গলা', cuff: 'হাতার মুখ', waist: 'কোমর', height: 'আপনার উচ্চতা' },
  measHelp: {
    length: 'ঘাড়ের পেছন থেকে যেখানে জুব্বা শেষ হবে',
    chest: 'বগলের নিচে, বুকের সবচেয়ে চওড়া জায়গায় চারপাশে',
    shoulder: 'পিঠের দিকে এক কাঁধের কিনারা থেকে অন্য কাঁধ',
    sleeve: 'কাঁধের কিনারা থেকে কবজি পর্যন্ত',
    neck: 'গলার গোড়ায় চারপাশে, এক আঙুল ঢিলা রেখে',
    cuff: 'কবজির চারপাশে, যতটা ঢিলা চান',
    waist: 'নাভি বরাবর পেটের চারপাশে',
    height: 'যেমন ৫ ফুট ৮ ইঞ্চি'
  },
  inches: 'ইঞ্চি', optional: 'ঐচ্ছিক', fitPref: 'কেমন ফিট পছন্দ করেন?',
  fits: { regular: 'রেগুলার', slim: 'স্লিম', loose: 'ঢিলা' },
  customNote: 'দর্জির জন্য আর কিছু? (ঐচ্ছিক)', customNotePh: 'যেমন: হাতা একটু ছোট রাখবেন',
  tailoring: 'সেলাই', fabricL: 'কাপড়', extras: 'স্টাইলের বাড়তি', perPiece: 'প্রতি জুব্বার দাম',
  saveMeas: 'এই মাপগুলো এই ডিভাইসে মনে রাখুন',
  customAdd: 'কার্টে যোগ করুন', customErrFabric: 'একটি কাপড় বেছে নিন।', customErrSize: 'একটি সাইজ বেছে নিন।',
  customErrMeas: 'বোল্ড করা মাপগুলো ইঞ্চিতে লিখুন।',
  customLead: n => `ফোনে অর্ডার কনফার্ম করার প্রায় ${n} দিন পর পাঠানো হবে।`,
  customNoReturn: 'নিজের মাপের জুব্বা ফেরত নেওয়া হয় না, তবে ফিট ঠিক না হলে বিনা খরচে ঠিক করে দেব।',
  customOff: 'এই মুহূর্তে নিজের মাপের অর্ডার বন্ধ আছে। শিগগিরই আবার দেখুন।',
  customAdded: 'আপনার মাপের জুব্বা কার্টে যোগ হয়েছে',
  madeToMeasure: 'নিজের মাপে', customItem: 'নিজের মাপের জুব্বা', edit: 'বদলান',
  customPromoTitle: 'আপনার মাপ, আপনার কাপড়, আপনার স্টাইল',
  customPromoText: 'আমাদের কাপড় আর কাট থেকে বেছে নিন, মাপ পাঠান, আমরা আপনার জন্য জুব্বা বানিয়ে দেব।',
  customPromoBtn: 'জুব্বা ডিজাইন করুন',
  customFromProduct: 'অন্য লম্বা বা ফিট দরকার? নিজের মাপে বানিয়ে নিন।',
  next: 'পরের ধাপ', back: 'আগের ধাপ', from: 'শুরু',
  galleryTitle: 'গ্যালারি', galleryIntro: 'আমাদের কাস্টমার, কারখানা আর নতুন কালেকশনের ছবি।',
  galleryEmpty: 'ছবি শিগগিরই আসছে।', viewProduct: 'পণ্যটি দেখুন', prev: 'আগের', nextPhoto: 'পরের', photo: 'ছবি',
  chatTitle: 'আমাদের সাথে চ্যাট করুন', chatIntro: 'সাইজ, কাপড় বা অর্ডার নিয়ে জিজ্ঞেস করুন। সাধারণত এক ঘণ্টার মধ্যে উত্তর দিই।',
  chatName: 'আপনার নাম', chatPhone: 'মোবাইল নম্বর (ঐচ্ছিক)', chatMsgPh: 'আপনার মেসেজ লিখুন…',
  chatStart: 'চ্যাট শুরু করুন', chatSend: 'পাঠান', chatShop: 'আল হাদাফ', chatOr: 'অথবা মেসেজ দিন',
  chatErr: 'মেসেজ যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।',
  chatWait: 'ধন্যবাদ! শিগগিরই এখানেই উত্তর দেব। উইন্ডো বন্ধ করলেও চ্যাট এই ডিভাইসে থেকে যাবে।',
  chatClosed: 'এই চ্যাটটি বন্ধ করা হয়েছে। মেসেজ পাঠালে আবার চালু হবে।', chatOpen: 'চ্যাট', chatEnd: 'নতুন চ্যাট শুরু করুন',
  trackTitle: 'অর্ডার ট্র্যাক করুন', trackIntro: 'কনফার্মেশনে পাওয়া অর্ডার নম্বর আর যে মোবাইল নম্বর দিয়েছিলেন সেটা লিখুন।',
  trackNo: 'অর্ডার নম্বর', trackPhone: 'মোবাইল নম্বর', trackBtn: 'ট্র্যাক করুন', trackPlaced: 'অর্ডারের তারিখ',
  trackErr: 'অর্ডার পাওয়া যায়নি। দুটো নম্বর দেখে আবার চেষ্টা করুন।',
  statuses: { new: 'পেয়েছি', confirmed: 'কনফার্মড', shipped: 'পথে আছে', delivered: 'ডেলিভারি হয়েছে', cancelled: 'বাতিল' },
  trackLater: '“অর্ডার ট্র্যাক” থেকে যেকোনো সময় অর্ডারের অবস্থা দেখতে পারবেন।'
});

// ===== v5: রিভিউ, কুপন, অ্যানিমেটেড গ্যালারি =====
Object.assign(STR.en, {
  reviews: 'Customer reviews', reviewsCount: n => `${n} review${n === 1 ? '' : 's'}`, noReviews: 'No reviews yet. Bought this thobe? Be the first to review it.',
  writeReview: 'Write a review', yourRating: 'Your rating', reviewName: 'Your name', reviewPhone: 'Mobile number you ordered with (optional)',
  reviewPhoneNote: 'We use it only to mark you as a verified buyer. It is never shown.',
  reviewBody: 'Your review', reviewBodyPh: 'How is the fabric, the fit, the delivery?', reviewSend: 'Send review',
  reviewThanks: 'Thank you! Your review will appear after we check it.', reviewErr: 'Choose a star rating and write your name.',
  verified: 'Verified buyer', stars: n => `${n} out of 5 stars`,
  coupon: 'Coupon code', couponPh: 'Enter code', couponApply: 'Apply', couponRemove: 'Remove',
  couponOk: c => `Coupon ${c} applied`, discount: 'Discount', freeShip: 'Free delivery',
  galleryAll: 'All', galleryOurs: 'Our photos', galleryHomeTitle: 'From our collection'
});
Object.assign(STR.bn, {
  reviews: 'কাস্টমার রিভিউ', reviewsCount: n => `${n}টি রিভিউ`, noReviews: 'এখনো কোনো রিভিউ নেই। জুব্বাটি কিনে থাকলে প্রথম রিভিউটি আপনিই দিন।',
  writeReview: 'রিভিউ লিখুন', yourRating: 'আপনার রেটিং', reviewName: 'আপনার নাম', reviewPhone: 'যে নম্বরে অর্ডার করেছিলেন (ঐচ্ছিক)',
  reviewPhoneNote: 'শুধু "ভেরিফায়েড ক্রেতা" চিহ্ন দেওয়ার জন্য। নম্বরটি কাউকে দেখানো হয় না।',
  reviewBody: 'আপনার রিভিউ', reviewBodyPh: 'কাপড়, ফিটিং, ডেলিভারি কেমন লাগল?', reviewSend: 'রিভিউ পাঠান',
  reviewThanks: 'ধন্যবাদ! যাচাই করার পর আপনার রিভিউ দেখানো হবে।', reviewErr: 'স্টার রেটিং দিন আর আপনার নাম লিখুন।',
  verified: 'ভেরিফায়েড ক্রেতা', stars: n => `৫-এর মধ্যে ${n} স্টার`,
  coupon: 'কুপন কোড', couponPh: 'কোড লিখুন', couponApply: 'প্রয়োগ করুন', couponRemove: 'বাদ দিন',
  couponOk: c => `কুপন ${c} যোগ হয়েছে`, discount: 'ছাড়', freeShip: 'ফ্রি ডেলিভারি',
  galleryAll: 'সব', galleryOurs: 'আমাদের ছবি', galleryHomeTitle: 'আমাদের কালেকশন থেকে'
});

// ===== v6: সার্চ, উইশলিস্ট, অ্যাকাউন্ট, bKash, বান্ডেল অফার =====
Object.assign(STR.en, {
  search: 'Search', searchPh: 'Search thobes, colours, fabrics…', searchNone: q => `Nothing found for “${q}”. Try another word, like a colour or style.`,
  searchHint: 'Try “white”, “Saudi” or a product code',
  wishlist: 'Wishlist', wishAdd: 'Save to wishlist', wishRemove: 'Remove from wishlist', wishSaved: 'Saved to your wishlist', wishEmpty: 'Nothing saved yet. Tap the heart on a thobe to keep it here.',
  recent: 'Recently viewed',
  bundleNote: (n, p) => `Buy ${n} or more pieces and save ${p}%`, bundleOff: p => `Bundle offer (${p}%)`, bundleMore: (k, p) => `Add ${k} more to save ${p}%`,
  notifyTitle: s => `Size ${s} is sold out`, notifyText: 'Leave your mobile number and we will send an SMS when it is back.',
  notifyBtn: 'Notify me', notifyDone: 'Done! We will send you an SMS when this size is back.',
  account: 'My account', login: 'Log in', loginIntro: 'Log in with your mobile number to see your orders and fill checkout faster. We send a 6-digit code by SMS.',
  sendCode: 'Send code', codeLabel: 'Code from SMS', codeSent: p => `We sent a code to ${p}.`, verify: 'Log in', changeNumber: 'Use another number',
  logout: 'Log out', myOrders: 'My orders', noOrders: 'You have no orders yet.', myDetails: 'My delivery details', saveDetails: 'Save details', detailsSaved: 'Details saved',
  reorder: 'Order again', loginOff: 'Login is not available right now. You can still order and track your order with its number.',
  payOnline: 'bKash (pay now)', payOnlineNote: 'Pay instantly on the bKash page, no Transaction ID needed',
  payGoing: 'Opening bKash…', payNow: 'Pay with bKash', payRetry: 'Try bKash payment again',
  paySuccess: 'Payment received. Jazakallahu khairan!', payFailed: 'The payment did not go through. No money was taken. You can try again or pay cash on delivery.',
  payCancelled: 'You cancelled the payment. Your order is saved, you can pay now or on delivery.', paid: 'Paid',
  share: 'Share', copyLink: 'Copy link', linkCopied: 'Link copied'
});
Object.assign(STR.bn, {
  search: 'খুঁজুন', searchPh: 'জুব্বা, রং, কাপড় খুঁজুন…', searchNone: q => `“${q}” দিয়ে কিছু পাওয়া যায়নি। রং বা স্টাইলের নাম দিয়ে খুঁজুন।`,
  searchHint: '“সাদা”, “সৌদি” বা প্রোডাক্ট কোড লিখে দেখুন',
  wishlist: 'পছন্দের তালিকা', wishAdd: 'পছন্দের তালিকায় রাখুন', wishRemove: 'তালিকা থেকে সরান', wishSaved: 'পছন্দের তালিকায় রাখা হয়েছে', wishEmpty: 'এখনো কিছু রাখেননি। জুব্বার উপর হার্টে চাপ দিলে এখানে থাকবে।',
  recent: 'সম্প্রতি দেখেছেন',
  bundleNote: (n, p) => `${n} বা তার বেশি পিস নিলে ${p}% ছাড়`, bundleOff: p => `বান্ডেল অফার (${p}%)`, bundleMore: (k, p) => `আর ${k}টি নিলে ${p}% ছাড়`,
  notifyTitle: s => `সাইজ ${s} স্টকে নেই`, notifyText: 'মোবাইল নম্বর দিন, স্টকে এলে SMS-এ জানাব।',
  notifyBtn: 'জানাবেন', notifyDone: 'ঠিক আছে! এই সাইজ এলে SMS পাঠাব।',
  account: 'আমার অ্যাকাউন্ট', login: 'লগইন', loginIntro: 'মোবাইল নম্বর দিয়ে লগইন করে আপনার অর্ডার দেখুন আর দ্রুত অর্ডার করুন। SMS-এ ৬ সংখ্যার কোড পাঠাব।',
  sendCode: 'কোড পাঠান', codeLabel: 'SMS-এর কোড', codeSent: p => `${p} নম্বরে কোড পাঠানো হয়েছে।`, verify: 'লগইন', changeNumber: 'অন্য নম্বর দিন',
  logout: 'লগআউট', myOrders: 'আমার অর্ডার', noOrders: 'এখনো কোনো অর্ডার নেই।', myDetails: 'ডেলিভারির তথ্য', saveDetails: 'সেভ করুন', detailsSaved: 'তথ্য সেভ হয়েছে',
  reorder: 'আবার অর্ডার করুন', loginOff: 'এই মুহূর্তে লগইন বন্ধ আছে। অর্ডার নম্বর দিয়ে অর্ডার ট্র্যাক করতে পারবেন।',
  payOnline: 'bKash (এখনই পেমেন্ট)', payOnlineNote: 'bKash পেজে সরাসরি পেমেন্ট, Transaction ID লাগবে না',
  payGoing: 'bKash খুলছে…', payNow: 'bKash-এ পেমেন্ট করুন', payRetry: 'আবার bKash-এ চেষ্টা করুন',
  paySuccess: 'পেমেন্ট পেয়েছি। জাযাকাল্লাহু খাইরান!', payFailed: 'পেমেন্ট হয়নি, কোনো টাকা কাটা হয়নি। আবার চেষ্টা করুন বা ক্যাশ অন ডেলিভারিতে দিন।',
  payCancelled: 'আপনি পেমেন্ট বাতিল করেছেন। অর্ডার সেভ আছে, এখন বা ডেলিভারির সময় টাকা দিতে পারবেন।', paid: 'পেমেন্ট হয়েছে',
  share: 'শেয়ার', copyLink: 'লিংক কপি', linkCopied: 'লিংক কপি হয়েছে'
});

// ===== v7: নতুন কার্ড, ফিল্টার, উপরের গ্যালারি =====
Object.assign(STR.en, {
  sale: 'Sale', off: 'OFF', outOfStock: 'Out of stock', quickAdd: 'Quick add', colorsN: n => n === 1 ? '1 colour' : `${n} colours`,
  chooseSize: 'Choose your size', viewDetails: 'See full details',
  fColor: 'Colour', fSize: 'Size', fPrice: 'Price', fClear: 'Clear all', fApply: 'Show results', sortNew: 'Newest first',
  priceUnder: n => `Under BDT ${n.toLocaleString('en-IN')}`, priceBetween: (a, b) => `BDT ${a.toLocaleString('en-IN')} to ${b.toLocaleString('en-IN')}`, priceOver: n => `Over BDT ${n.toLocaleString('en-IN')}`,
  inStockOnly: 'In stock only', noMatch: 'No thobes match these filters.'
});
Object.assign(STR.bn, {
  sale: 'সেল', off: 'ছাড়', outOfStock: 'স্টকে নেই', quickAdd: 'দ্রুত কার্টে', colorsN: n => `${n}টি রং`,
  chooseSize: 'সাইজ বেছে নিন', viewDetails: 'বিস্তারিত দেখুন',
  fColor: 'রং', fSize: 'সাইজ', fPrice: 'দাম', fClear: 'সব মুছুন', fApply: 'ফলাফল দেখুন', sortNew: 'নতুনগুলো আগে',
  priceUnder: n => `${n.toLocaleString('en-IN')} টাকার কম`, priceBetween: (a, b) => `${a.toLocaleString('en-IN')} থেকে ${b.toLocaleString('en-IN')} টাকা`, priceOver: n => `${n.toLocaleString('en-IN')} টাকার বেশি`,
  inStockOnly: 'শুধু স্টকে আছে', noMatch: 'এই ফিল্টারে কোনো জুব্বা নেই।'
});

// ===== v8: কাপড় বাছাই, ফ্রি ডেলিভারি, ডেলিভারির তারিখ =====
Object.assign(STR.en, {
  famAll: 'All colours', fam: { white: 'White', cream: 'Cream & beige', brown: 'Brown', grey: 'Grey', black: 'Black', blue: 'Blue', green: 'Green', red: 'Red & maroon', other: 'Other' },
  fewLeft: n => `Only ${n} left`, zoomFabric: 'See the fabric up close', madeOf: 'Made of', from: 'from', bestFor: 'Best for',
  freeShipGot: 'You get free delivery', freeShipMore: m => `Add ${m} more for free delivery`,
  arrives: (d1, d2) => `Order today, get it ${d1}${d2 ? ' to ' + d2 : ''}`, insideDhaka: 'inside Dhaka', outsideDhaka: 'outside Dhaka',
  backTop: 'Back to top'
});
Object.assign(STR.bn, {
  famAll: 'সব রং', fam: { white: 'সাদা', cream: 'ক্রিম ও বেইজ', brown: 'বাদামি', grey: 'ছাই', black: 'কালো', blue: 'নীল', green: 'সবুজ', red: 'লাল ও মেরুন', other: 'অন্যান্য' },
  fewLeft: n => `আর মাত্র ${n}টির কাপড় আছে`, zoomFabric: 'কাপড়টি কাছ থেকে দেখুন', madeOf: 'উপাদান', from: 'দেশ', bestFor: 'উপযুক্ত',
  freeShipGot: 'আপনি ফ্রি ডেলিভারি পাচ্ছেন', freeShipMore: m => `আর ${m} কিনলে ফ্রি ডেলিভারি`,
  arrives: (d1, d2) => `আজ অর্ডার করলে পাবেন ${d1}${d2 ? ' থেকে ' + d2 : ''}`, insideDhaka: 'ঢাকার ভেতরে', outsideDhaka: 'ঢাকার বাইরে',
  backTop: 'উপরে যান'
});

// ===== v9: কাস্টম স্টাইল, সাইজ হেল্পার, অ্যাপ ইনস্টল =====
Object.assign(STR.en, {
  presetsTitle: 'Start from a style', presetSaudi: 'Classic Saudi', presetSaudiNote: 'Shirt collar, hidden buttons, cuff sleeves',
  presetBand: 'Band collar', presetBandNote: 'No collar, gold buttons on show, cuff sleeves', presetOr: 'or choose each part below',
  pocketNote: 'The chest pocket is always on your left side.',
  findSize: 'Find my size', fsTitle: 'Find your size', fsIntro: 'Tell us your height and weight. We match it with our size chart.',
  fsHeight: 'Height', fsFeet: 'feet', fsInch: 'inches', fsWeight: 'Weight (kg)', fsFit: 'How do you like it?', fsGo: 'Show my size',
  fsResult: s => `Your size is ${s}`, fsLength: (l, c) => `Thobe length about ${l}″, chest ${c}″.`,
  fsRoomy: 'You are broader than average for your height, so we went one size up for comfort at the chest.',
  fsBetween: s => `If you like it a little longer, ${s} also works.`, fsUse: 'Use this size', fsOut: 'This size is sold out in this colour. Tap “Notify me” on it or try another colour.',
  fsCustom: 'Between sizes? Get it made to your measurements.', fsErr: 'Enter your height and weight.', fsYour: s => `Your size: ${s}`,
  installApp: 'Install the Al Hadaf app', installShort: 'Install app', installIos: 'On iPhone: tap the Share button, then “Add to Home Screen”.', installDone: 'Al Hadaf is on your home screen now.'
});
Object.assign(STR.bn, {
  presetsTitle: 'একটি স্টাইল দিয়ে শুরু করুন', presetSaudi: 'ক্লাসিক সৌদি', presetSaudiNote: 'শার্ট কলার, লুকানো বোতাম, কাফ হাতা',
  presetBand: 'বেল্ট কলার', presetBandNote: 'কলার ছাড়া, সোনালি খোলা বোতাম, কাফ হাতা', presetOr: 'অথবা নিচে প্রতিটি অংশ বেছে নিন',
  pocketNote: 'বুকের পকেট সবসময় আপনার বাম দিকে থাকবে।',
  findSize: 'আমার সাইজ কত?', fsTitle: 'আপনার সাইজ খুঁজুন', fsIntro: 'উচ্চতা আর ওজন দিন, আমাদের সাইজ চার্টের সাথে মিলিয়ে দেব।',
  fsHeight: 'উচ্চতা', fsFeet: 'ফুট', fsInch: 'ইঞ্চি', fsWeight: 'ওজন (কেজি)', fsFit: 'কেমন ফিট পছন্দ?', fsGo: 'সাইজ দেখুন',
  fsResult: s => `আপনার সাইজ ${s}`, fsLength: (l, c) => `জুব্বার লম্বা প্রায় ${l}″, বুক ${c}″।`,
  fsRoomy: 'উচ্চতার তুলনায় আপনার গড়ন একটু চওড়া, তাই বুকে আরামের জন্য এক সাইজ বড় দিলাম।',
  fsBetween: s => `একটু লম্বা পছন্দ হলে ${s}-ও হবে।`, fsUse: 'এই সাইজ নিন', fsOut: 'এই রঙে সাইজটি স্টকে নেই। সাইজে চাপ দিয়ে "জানাবেন" দিন বা অন্য রং দেখুন।',
  fsCustom: 'দুই সাইজের মাঝামাঝি? নিজের মাপে বানিয়ে নিন।', fsErr: 'উচ্চতা আর ওজন লিখুন।', fsYour: s => `আপনার সাইজ: ${s}`,
  installApp: 'আল হাদাফ অ্যাপ ইনস্টল করুন', installShort: 'অ্যাপ ইনস্টল', installIos: 'আইফোনে: শেয়ার বাটনে চাপ দিন, তারপর "Add to Home Screen"।', installDone: 'আল হাদাফ এখন আপনার হোম স্ক্রিনে।'
});

// ===== v12: মোবাইলের ফিল্টার শিট =====
Object.assign(STR.en, { filter: 'Filter', sortBy: 'Sort', showResults: n => `Show ${n} result${n === 1 ? '' : 's'}`, filtersTitle: 'Filter thobes' });
Object.assign(STR.bn, { filter: 'ফিল্টার', sortBy: 'সাজান', showResults: n => `${n}টি ফলাফল দেখুন`, filtersTitle: 'জুব্বা ফিল্টার করুন' });

// ===== v12: নিচের মেনু, WhatsApp অর্ডার =====
Object.assign(STR.en, { navHome: 'Home', navShop: 'Shop', navSearch: 'Search', navSaved: 'Saved', navCart: 'Cart',
  waOrder: 'Order on WhatsApp', waOrderMsg: (n, code, color, size, price, link) => `Assalamu alaikum, I want to order:\n${n} (${code})\nColour: ${color}\nSize: ${size}\nPrice: ${price}\n${link}`,
  pickSizeFirst: 'Choose your size first', savedDetails: 'Your details from last time are filled in.' });
Object.assign(STR.bn, { navHome: 'হোম', navShop: 'শপ', navSearch: 'খুঁজুন', navSaved: 'পছন্দ', navCart: 'কার্ট',
  waOrder: 'WhatsApp-এ অর্ডার করুন', waOrderMsg: (n, code, color, size, price, link) => `আসসালামু আলাইকুম, আমি অর্ডার করতে চাই:\n${n} (${code})\nরং: ${color}\nসাইজ: ${size}\nদাম: ${price}\n${link}`,
  pickSizeFirst: 'আগে সাইজ বেছে নিন', savedDetails: 'আগের বারের তথ্য বসিয়ে দেওয়া হয়েছে।' });

// ===== v12: নতুন গ্যালারি =====
Object.assign(STR.en, { galAll: 'All', galProducts: 'Our thobes', shopLook: 'Shop the look', buyThis: 'Buy', galShare: 'Share', galCount: n => `${n} photo${n === 1 ? '' : 's'}`, inThisPhoto: 'In this photo' });
Object.assign(STR.bn, { galAll: 'সব', galProducts: 'আমাদের জুব্বা', shopLook: 'ছবির জুব্বা কিনুন', buyThis: 'কিনুন', galShare: 'শেয়ার', galCount: n => `${n}টি ছবি`, inThisPhoto: 'এই ছবিতে' });

// ===== v13: রিভিউয়ে ছবি =====
Object.assign(STR.en, { rvPhotos: 'Add photos (up to 3)', rvPhotoHint: 'Photos of you wearing it help other customers a lot.', rvUploading: 'Uploading photos…' });
Object.assign(STR.bn, { rvPhotos: 'ছবি দিন (৩টি পর্যন্ত)', rvPhotoHint: 'জুব্বা পরা আপনার ছবি অন্য কাস্টমারদের খুব সাহায্য করে।', rvUploading: 'ছবি আপলোড হচ্ছে…' });
