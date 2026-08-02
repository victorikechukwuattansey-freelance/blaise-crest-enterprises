import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';

const ROOT = join(process.cwd(), 'blaise-crest-enterprises');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

// ⚠️ IMPORTANT: set the client's live domain here before deploying.
// Single source of truth for canonical URLs, Open Graph tags, robots.txt and the sitemap.
const SITE_URL = 'https://www.blaisecrestenterprises.com.ng';

// ⚠️ PLACEHOLDER: replace with the real Google Form link before launch.
// Used by the waitlist page ("join the waitlist" card).
const WAITLIST_FORM = 'https://forms.gle/QCA4jD4dfAg7467v8';

// ⚠️ PLACEHOLDER promo codes: client to confirm before launch. Used in page copy and promo JSON-LD.
const PROMO_CODES = {
  ramadan: 'RAMPACK25',
  launch: 'LAUNCH10',
  referral: 'FRIENDS5',
};

const BRAND = {
  name: 'Blaise Crest Enterprises',
  slogan: 'Freshness Delivered, Convenience Guaranteed',
  phoneIntl: '+2348128260665',
  phoneDisplay: '0812 826 0665',
  whatsapp: 'https://wa.me/2348128260665',
  ogImage: `${SITE_URL}/assets/og-image.png`,
};

const PAGES = {
  'index.html': {
    active: 'home',
    title: 'Blaise Crest Enterprises — Foodstuff & Grocery Delivery in Nigeria',
    description: 'Why stress yourself going to the market? Blaise Crest Enterprises delivers fresh vegetables, fruits, rice, beans, garri, yam, fish, meat and everyday groceries straight to your doorstep — across Niger State, Abuja (FCT) and anywhere in Nigeria. Order on WhatsApp.',
    type: 'home',
  },
  'about.html': {
    active: 'about',
    title: 'About Us — Blaise Crest Enterprises',
    description: 'Learn about Blaise Crest Enterprises — your foodstuff and grocery shopping partner. We shop carefully, price honestly and deliver fresh, quality groceries to your doorstep.',
    type: 'about',
  },
  'services.html': {
    active: 'services',
    title: 'Grocery & Foodstuff Delivery Services — Blaise Crest Enterprises',
    description: 'Home grocery delivery, bulk and wholesale supply, weekly market runs, event shopping and office supplies across Niger State, Abuja (FCT) and anywhere in Nigeria — retail and bulk orders welcome.',
    type: 'services',
  },
  'how-it-works.html': {
    active: 'how-it-works',
    title: 'How It Works: Order in 5 Steps — Blaise Crest Enterprises',
    description: 'Order foodstuffs and groceries in five simple steps: send your list on WhatsApp, approve the prices, we shop and quality-check, then deliver fast to your doorstep.',
    type: 'how-it-works',
  },
  'contact.html': {
    active: 'contact',
    title: 'Contact & Order on WhatsApp — Blaise Crest Enterprises',
    description: 'Order foodstuffs and groceries on WhatsApp at 0812 826 0665 — we confirm prices before we shop and deliver across Niger State, Abuja (FCT) and anywhere in Nigeria.',
    type: 'contact',
  },
  'waitlist.html': {
    active: 'none',
    title: 'Join the Waitlist — Blaise Crest Enterprises',
    description: 'Be first in line for Blaise Crest Enterprises\' new delivery zones and mobile app. Join the waitlist for early-access offers and launch announcements — across Niger State, Abuja (FCT) and beyond.',
    type: 'waitlist',
  },
  'for-home.html': {
    active: 'none',
    title: 'Home Grocery Delivery in Nigeria — Blaise Crest Enterprises',
    description: 'Skip the market stress. Blaise Crest Enterprises shops, quality-checks and delivers fresh vegetables, staples, fish, meat and groceries to your home — across Niger State, Abuja (FCT) and anywhere in Nigeria.',
    type: 'landing',
    breadcrumb: ['Home', 'Home delivery'],
  },
  'for-offices.html': {
    active: 'none',
    title: 'Office & Event Grocery Delivery — Blaise Crest Enterprises',
    description: 'Stock your office kitchen, staff room and events without leaving your desk. Weekly grocery deliveries, bulk supplies and event shopping from Blaise Crest Enterprises — Niger State, Abuja (FCT) and nationwide.',
    type: 'landing',
    breadcrumb: ['Home', 'Offices & events'],
  },
  'for-restaurants.html': {
    active: 'none',
    title: 'Bulk Foodstuff Supply for Restaurants — Blaise Crest Enterprises',
    description: 'Wholesale-friendly foodstuff supply for restaurants, food vendors and caterers — bulk pricing, quality-checked produce and reliable weekly schedules. Niger State, Abuja (FCT) and nationwide.',
    type: 'landing',
    breadcrumb: ['Home', 'Restaurants & vendors'],
  },
  'promos/ramadan.html': {
    active: 'none',
    title: 'Ramadan Promo: Foodstuff Bundles & Discounts — Blaise Crest Enterprises',
    description: 'Stock your kitchen for iftar and sahur with Blaise Crest Enterprises Ramadan foodstuff bundles. Use promo code RAMPACK25 on WhatsApp for a limited-period discount — Niger State, Abuja (FCT) and nationwide.',
    type: 'promo',
    promo: 'ramadan',
    breadcrumb: ['Home', 'Ramadan promo'],
  },
  'promos/launch.html': {
    active: 'none',
    title: 'Launch Offer: First-Order Discount — Blaise Crest Enterprises',
    description: 'Blaise Crest Enterprises is expanding to new zones. Be an early customer and get a discount on your first order with promo code LAUNCH10 on WhatsApp.',
    type: 'promo',
    promo: 'launch',
    breadcrumb: ['Home', 'Launch offer'],
  },
  'promos/referral.html': {
    active: 'none',
    title: 'Referral Rewards: Refer a Friend, Both Save — Blaise Crest Enterprises',
    description: 'Refer a friend to Blaise Crest Enterprises and you both get rewarded. Share promo code FRIENDS5 on WhatsApp — shopping discounts for you and your friend.',
    type: 'promo',
    promo: 'referral',
    breadcrumb: ['Home', 'Referral rewards'],
  },
};

const FAQ = [
  { q: 'How do I place an order?', a: 'Message your shopping list to 0812 826 0665 on WhatsApp. We confirm prices and delivery before we shop.' },
  { q: 'Do you deliver nationwide?', a: 'Yes. We deliver across Niger State, Abuja (FCT) and anywhere in Nigeria. Delivery times and charges depend on your location.' },
  { q: 'Do you take bulk or wholesale orders?', a: 'Absolutely — bulk and retail orders are both welcome. Restaurants, offices, hostels and events get wholesale-friendly prices.' },
  { q: 'How do I pay?', a: 'We confirm the preferred payment method on WhatsApp — usually on delivery or via bank transfer before dispatch, as agreed.' },
  { q: "What if an item isn't available?", a: "We'll let you know before we shop and suggest quality alternatives. You only approve what you want." },
];

const SERVICES_LIST = [
  'Home grocery delivery',
  'Bulk & wholesale supply',
  'Weekly market runs',
  'Event & party shopping',
  'Office & business supplies',
  'Fresh fish & meat sourcing',
];

const header = readFileSync(join(SRC, 'partials', 'header.html'), 'utf8');
const footer = readFileSync(join(SRC, 'partials', 'footer.html'), 'utf8');

function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const srcPath = join(from, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, join(to, entry));
    } else {
      copyFileSync(srcPath, join(to, entry));
    }
  }
}

function pageUrl(file) {
  return file === 'index.html' ? `${SITE_URL}/` : `${SITE_URL}/${file}`;
}

function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'GroceryStore',
    name: BRAND.name,
    description: PAGES['index.html'].description,
    url: pageUrl('index.html'),
    telephone: BRAND.phoneIntl,
    image: BRAND.ogImage,
    priceRange: '₦',
    slogan: BRAND.slogan,
    areaServed: [
      { '@type': 'State', name: 'Niger State' },
      { '@type': 'Place', name: 'Abuja (FCT)' },
      { '@type': 'Country', name: 'Nigeria' },
    ],
    contactPoint: { '@type': 'ContactPoint', telephone: BRAND.phoneIntl, contactType: 'sales', availableLanguage: 'en' },
    potentialAction: { '@type': 'OrderAction', target: `${BRAND.whatsapp}?text=${encodeURIComponent('Hello Blaise Crest Enterprises! I\'d like to place an order.')}` },
  };
}

function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: pageUrl(item.file) })),
  };
}

function promoJsonLd(promo, file) {
  const details = {
    ramadan: {
      name: 'Ramadan foodstuff bundles',
      description: 'Limited-period Ramadan foodstuff and grocery bundles with a discount on WhatsApp.',
    },
    launch: {
      name: 'Launch offer — first-order discount',
      description: 'Launch discount for early customers in newly served zones, applied on your first WhatsApp order.',
    },
    referral: {
      name: 'Referral rewards',
      description: 'Rewards for both you and your friend when they place their first order with your promo code.',
    },
  };
  const d = details[promo];
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: d.name,
    description: d.description,
    image: BRAND.ogImage,
    url: pageUrl(file),
    brand: { '@type': 'Brand', name: BRAND.name },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'NGN',
      url: `${BRAND.whatsapp}?text=${encodeURIComponent(`Hello Blaise Crest Enterprises! I'd like to use promo code ${PROMO_CODES[promo]}.`)}`,
      availability: 'https://schema.org/LimitedAvailability',
      promoCode: PROMO_CODES[promo],
    },
  };
}

function jsonLdFor(type, file, meta) {
  const crumbs = [{ name: 'Home', file: 'index.html' }];
  if (meta.breadcrumb) crumbs.push({ name: meta.breadcrumb[meta.breadcrumb.length - 1], file });
  switch (type) {
    case 'home':
      return [
        localBusinessJsonLd(),
        { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND.name, url: pageUrl(file) },
      ];
    case 'about':
      return [localBusinessJsonLd(), breadcrumbJsonLd([{ name: 'Home', file: 'index.html' }, { name: 'About Us', file }])];
    case 'services':
      return [
        localBusinessJsonLd(),
        breadcrumbJsonLd([{ name: 'Home', file: 'index.html' }, { name: 'Services', file }]),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Blaise Crest Enterprises delivery services',
          itemListElement: SERVICES_LIST.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })),
        },
      ];
    case 'how-it-works':
      return [localBusinessJsonLd(), breadcrumbJsonLd([{ name: 'Home', file: 'index.html' }, { name: 'How It Works', file }])];
    case 'contact':
      return [
        localBusinessJsonLd(),
        breadcrumbJsonLd([{ name: 'Home', file: 'index.html' }, { name: 'Contact & Order', file }]),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
      ];
    case 'waitlist':
      return [localBusinessJsonLd(), breadcrumbJsonLd([{ name: 'Home', file: 'index.html' }, { name: 'Join the Waitlist', file }])];
    case 'landing':
      return [localBusinessJsonLd(), breadcrumbJsonLd(crumbs)];
    case 'promo':
      return [localBusinessJsonLd(), breadcrumbJsonLd(crumbs), promoJsonLd(meta.promo, file)];
    default:
      return [];
  }
}

function headExtra(file, meta, prefix) {
  const url = pageUrl(file);
  const jsonLd = jsonLdFor(meta.type, file, meta);
  const jsonLdHtml = jsonLd.map((block) => `<script type="application/ld+json">${JSON.stringify(block)}</script>`).join('\n  ');
  return [
    `<link rel="icon" type="image/x-icon" href="${prefix}assets/favicon.ico">`,
    `<link rel="apple-touch-icon" href="${prefix}assets/apple-touch-icon.png">`,
    `<meta name="theme-color" content="#1f7a4d">`,
    `<link rel="canonical" href="${url}">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${BRAND.name}">`,
    `<meta property="og:locale" content="en_NG">`,
    `<meta property="og:title" content="${meta.title}">`,
    `<meta property="og:description" content="${meta.description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${BRAND.ogImage}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${BRAND.name} — foodstuff and grocery delivery">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${meta.title}">`,
    `<meta name="twitter:description" content="${meta.description}">`,
    `<meta name="twitter:image" content="${BRAND.ogImage}">`,
    jsonLdHtml,
  ].filter(Boolean).join('\n  ');
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });

for (const [file, meta] of Object.entries(PAGES)) {
  const source = readFileSync(join(SRC, 'pages', file), 'utf8');
  const depth = file.split('/').length - 1;
  const prefix = '../'.repeat(depth);
  const relPartial = (partial) =>
    prefix
      ? partial
          .replace(/href="(?!https?:|#|mailto:|tel:)/g, `href="${prefix}`)
          .replace(/src="assets\//g, `src="${prefix}assets/`)
      : partial;
  const html = source
    .replace('{{header}}', relPartial(header))
    .replace('{{footer}}', relPartial(footer))
    .replace('{{head-extra}}', headExtra(file, meta, prefix))
    .replace('{{page-title}}', meta.title)
    .replace('{{page-description}}', meta.description)
    .replaceAll('{{waitlist-form}}', WAITLIST_FORM)
    .replaceAll('{{promo-ramadan}}', PROMO_CODES.ramadan)
    .replaceAll('{{promo-launch}}', PROMO_CODES.launch)
    .replaceAll('{{promo-referral}}', PROMO_CODES.referral)
    .replace(/\{\{active-([\w-]+)\}\}/g, (_, page) => (page === meta.active ? ' aria-current="page"' : ''));
  const outPath = join(DIST, file);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
  console.log(`built ${file}`);
}

copyDir(join(SRC, 'assets'), join(DIST, 'assets'));

console.log('generating robots.txt + sitemap.xml...');
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.entries(PAGES)
  .map(([file]) => `  <url>\n    <loc>${pageUrl(file)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${file === 'index.html' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${file === 'index.html' ? '1.0' : '0.8'}</priority>\n  </url>`)
  .join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
console.log('written robots.txt + sitemap.xml');

console.log('generating social images...');
try {
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#1f7a4d"/>
  <circle cx="960" cy="80" r="220" fill="#a9d96b" opacity="0.18"/>
  <circle cx="150" cy="590" r="260" fill="#0d4228" opacity="0.30"/>
  <circle cx="330" cy="315" r="165" fill="#faf7ef"/>
  <text x="330" y="395" font-family="Georgia, 'Times New Roman', serif" font-size="190" font-weight="bold" fill="#1f7a4d" text-anchor="middle">B</text>
  <path d="M212 198c-12 8-10 28 7 30 30 5 68 30 80 62 5 12 26 7 24-8-9-46-54-78-111-84Z" fill="#a9d96b"/>
  <text x="560" y="252" font-family="'Trebuchet MS', Arial, sans-serif" font-size="58" font-weight="bold" fill="#ffffff">Blaise Crest Enterprises</text>
  <text x="560" y="334" font-family="'Trebuchet MS', Arial, sans-serif" font-size="30" fill="#a9d96b">Freshness Delivered, Convenience Guaranteed</text>
  <text x="560" y="404" font-family="'Trebuchet MS', Arial, sans-serif" font-size="26" fill="#faf7ef">Foodstuff &amp; Grocery Delivery — Order on WhatsApp ${BRAND.phoneDisplay}</text>
  <text x="560" y="460" font-family="'Trebuchet MS', Arial, sans-serif" font-size="22" fill="#d7ecd0">Niger State • Abuja (FCT) • Anywhere in Nigeria</text></svg>`;
  await sharp(Buffer.from(ogSvg)).png().toFile(join(DIST, 'assets', 'og-image.png'));

  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" rx="40" fill="#1f7a4d"/>
  <circle cx="90" cy="90" r="62" fill="#faf7ef"/>
  <text x="90" y="130" font-family="Georgia, 'Times New Roman', serif" font-size="88" font-weight="bold" fill="#1f7a4d" text-anchor="middle">B</text>
</svg>`;
  await sharp(Buffer.from(iconSvg)).png().toFile(join(DIST, 'assets', 'apple-touch-icon.png'));

  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#1f7a4d"/>
  <text x="16" y="23" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="bold" fill="#faf7ef" text-anchor="middle">B</text>
</svg>`;
  await sharp(Buffer.from(faviconSvg)).png().toFile(join(DIST, 'assets', 'favicon.ico'));
  console.log('written og-image.png + apple-touch-icon.png + favicon.ico');
} catch (err) {
  console.warn('skipped social image generation:', err.message);
}

console.log('compiling CSS...');
execSync(`npx @tailwindcss/cli -i "${join(SRC, 'input.css')}" -o "${join(DIST, 'assets', 'styles.css')}" --minify`, {
  cwd: ROOT,
  stdio: 'inherit',
});

console.log('done ->', DIST);
