// Static site builder: node src/build.mjs  ->  dist/
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { serviceCard } from './assets/js/sermons.js';
import { CHANNEL_URL } from '../lib/youtube.mjs';
import { ministries, leaders, photoDescriptions } from './ministries.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'src/assets'), join(out, 'assets'), { recursive: true });

// Re-enable after replacing the sample calendar with confirmed upcoming events.
const EVENTS_ENABLED = false;

const SITE = {
  name: 'Willow Grove SDA Church',
  url: 'https://willowgrovesdachurch.org',
  phone: '(215) 657-8364',
  tel: '+12156578364',
  email: 'willowgrovesdaclerk@gmail.com',
  street: '1576 Fairview Ave',
  city: 'Willow Grove, PA 19090',
  give: 'https://adventistgiving.org/donate/ANB4LG',
  facebook: 'https://www.facebook.com/100069126146154/about/',
  map: 'https://www.google.com/maps/search/?api=1&query=1576+Fairview+Ave+Willow+Grove+PA+19090',
};

// Placeholder photography (Unsplash). Swap for real church photos later.
const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const P = {
  leader: '1500648767791-00dcc994a43e', plant: '1416879595882-3373a0480b5b', pulpit: '1491438590914-bc09fcaaf77a', light: '1516450360452-9312f5e86fc7',
  worship: '1438232992991-995b7058bbb3', greet: '1600880292203-757bb62b4baf', pews: '1519491050282-cf00c82424b4', smile: '1531123897727-8f129e1688ce', church: '1544928147-79a2dbc1f389', talk: '1522202176988-66273c2fd55f', hero: '1519491050282-cf00c82424b4', friends: '1529156069898-49953e39b3ac', young: '1523580494863-6f3031224c94',
  serve: '1593113598332-cd288d649433', bible: '1504052434569-70ad5836ab65', study: '1541339907198-e08756dedf3f',
  band: '1516450360452-9312f5e86fc7', give: '1469571486292-0ba58a3f068b', people: '1438232992991-995b7058bbb3',
  laugh: '1511632765486-a01980e01a18', group: '1541339907198-e08756dedf3f', hands: '1488521787991-ed7bbaae773c',
  kids: '1517486808906-6ca8b3f04846', sun: '1507003211169-0a1dd7228f2d', face1: '1544027993-37dbfe43562a', face2: '1582213782179-e0d53f98f2ca',
};
const img = (id, alt, w, h, o = {}) => {
  const ws = [...new Set([...[400, 800, 1200, 1800].filter(x => x < w), w])];
  const srcset = ws.map(x => `${U(id, x)} ${x}w`).join(', ');
  const sizes = w >= 1400 ? '100vw' : `(max-width: 820px) 100vw, ${w}px`;
  return `<img src="${U(id, w)}" srcset="${srcset}" sizes="${sizes}" alt="${alt}" width="${w}" height="${h}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} ${o.cls ? `class="${o.cls}"` : ''}>`;
};

const I = {
  chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16M4 16h16v3H4zM7.5 19v1.5M16.5 19v1.5"/><circle cx="8" cy="16" r=".6" fill="currentColor"/><circle cx="16" cy="16" r=".6" fill="currentColor"/>',
  shirt: '<path d="M8 4l-5 3 2.5 4L8 10v10h8V10l2.5 1L21 7l-5-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>',
  church: '<path d="M12 3v4M10 5h4M12 7l6 4v9H6v-9zM10 20v-4h4v4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9S14.5 18.3 12 21c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3z"/>',
  clock: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  heart: '<path d="M12 20s-7-4.4-9-9.2C1.8 7.6 3.8 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.2 0 5.2 3.1 4 6.3-2 4.8-9 9.2-9 9.2z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.6 3-5.5 6.5-5.5s6 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  fb: '<path d="M14 8h3V4.5h-3A4.5 4.5 0 0 0 9.5 9v2H7v3.5h2.5V21H13v-6.5h3L16.5 11H13V9a1 1 0 0 1 1-1z" fill="currentColor" stroke="none"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/>',
};
const ico = (n, c = '') => `<svg ${c ? `class="${c}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const arrow = ico('arrow');

const NAV = [
  ['/about/', 'About'], ['/ministries/', 'Ministries'],
  ...(EVENTS_ENABLED ? [['/events/', 'Events']] : []), ['/watch/', 'Watch'], ['/give/', 'Give'], ['/contact/', 'Contact'],
];

const loadGallery = key => JSON.parse(readFileSync(join(root, `src/assets/img/${key}/manifest.json`), 'utf8'));
const photos = loadGallery('young-adults');
const pathfinderPhotos = loadGallery('pathfinders');
const sabbathSchoolPhotos = loadGallery('sabbath-school');
const womensPhotos = loadGallery('womens-ministries');
const communityPhotos = loadGallery('community-service');
const lifePhotos = loadGallery('church-life');
const localImg = (photo, { eager = false, cls = '', sizes = '(max-width: 600px) calc(100vw - 40px), (max-width: 960px) 46vw, 380px', alt: altOverride, pos } = {}) => {
  const full = photo.variants.at(-1);
  const alt = altOverride ?? (photoDescriptions[photo.id]?.[0] || 'Church members spending time together');
  return `<img src="${photo.variants[1].src}" srcset="${photo.variants.map(v => `${v.src} ${v.width}w`).join(', ')}" sizes="${sizes}" width="${full.width}" height="${full.height}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} class="${cls}"${pos ? ` style="object-position:${pos}"` : ''}>`;
};
const galleries = { 'young-adults': photos, pathfinders: pathfinderPhotos, 'sabbath-school': sabbathSchoolPhotos, 'womens-ministries': womensPhotos, 'community-service': communityPhotos };
const youngAdultCover = () => localImg(photos.find(p => p.id === '9ab7bfa6-f180-42b4-8475-e549d67e7c6d'));
const pathfinderCover = () => localImg(pathfinderPhotos.find(p => p.id === 'pathfinders-01-group-on-steps'));
// Ministries with their own photography use a local cover; the rest show a branded placeholder until photos arrive.
const sabbathSchoolCover = () => localImg(sabbathSchoolPhotos.find(p => p.id === 'sabbath-school-01-volcano-experiment'));
const womensCover = () => localImg(womensPhotos[0]);
const communityCover = () => localImg(communityPhotos[0]);
// Pick a real church photo for a page slot: pic('pathfinders', 'pathfinders-01-group-on-steps', { ... }).
const allGalleries = { 'young-adults': photos, pathfinders: pathfinderPhotos, 'sabbath-school': sabbathSchoolPhotos, 'womens-ministries': womensPhotos, 'community-service': communityPhotos, 'church-life': lifePhotos };
const pic = (gallery, id, opts) => localImg(allGalleries[gallery].find(p => p.id === id), opts);
const band = (gallery, id, pos = '50% 40%', eager = false) => pic(gallery, id, { sizes: '100vw', alt: '', pos, eager });
const noPhoto = (w, h, cls = '') => `<img src="/assets/img/ministry-placeholder.svg" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
const ministryCover = (m, w, h) => m.id === 'young-adults' ? youngAdultCover() : m.id === 'pathfinders' ? pathfinderCover() : m.id === 'sabbath-school' ? sabbathSchoolCover() : m.id === 'womens-ministries' ? womensCover() : m.id === 'community-service' ? communityCover() : `<img src="/assets/img/ministry-placeholder.svg" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;
const portrait = () => `<div class="portrait-placeholder" aria-hidden="true"><svg viewBox="0 0 320 320" fill="none"><circle cx="160" cy="109" r="49" fill="currentColor"/><path d="M46 300v-28c0-62 51-102 114-102s114 40 114 102v28" fill="currentColor"/></svg><img src="/assets/img/logo-248.webp" alt="" width="248" height="166" loading="lazy"></div>`;
// Headshots for leaders who have supplied a photo; everyone else keeps the placeholder.
const leaderPhotos = { 'Elaine Williams': { file: 'elaine-williams', alt: 'Sis. Elaine Williams, Pathfinder Leader and Master Guide, speaking at the pulpit in her Pathfinder uniform and blue beret' } };
const leaderPortrait = name => {
  const ph = leaderPhotos[name];
  return ph ? `<div class="leader-photo"><img src="/assets/img/leaders/${ph.file}-640.webp" srcset="/assets/img/leaders/${ph.file}-320.webp 320w, /assets/img/leaders/${ph.file}-640.webp 640w" sizes="(max-width: 600px) 80vw, 320px" width="640" height="800" alt="${ph.alt}" loading="lazy" decoding="async"></div>` : portrait();
};
const pastorPortrait = () => `<div class="pastor-portrait"><img src="/assets/img/pastor-marleena-640.webp" srcset="/assets/img/pastor-marleena-320.webp 320w, /assets/img/pastor-marleena-640.webp 640w, /assets/img/pastor-marleena-960.webp 960w" sizes="(max-width: 820px) 80vw, 420px" width="960" height="960" alt="Portrait of Pastor Dr. Marleena Debrough smiling" loading="lazy" decoding="async"></div>`;
const leaderCards = () => leaders.filter(leader => leader.name !== 'Pastor Marleena').map(({ name, role, ministry }, i) => `<figure class="lead-card rv" style="--d:${i * .03}s">${leaderPortrait(name)}<figcaption><b>${name}</b><span>${role}</span>${ministry ? `<a href="/ministries/${ministry}/">Explore ministry <span class="sr">led by ${name}</span> →</a>` : ''}</figcaption></figure>`).join('');

const logo = (white = false) => `<a class="logo" href="/" aria-label="Willow Grove SDA Church home"><img class="logo-full" src="/assets/img/${white ? 'logo-white-360' : 'logo-248'}.webp" width="${white ? 360 : 248}" height="${white ? 240 : 166}" alt="Willow Grove SDA Church"></a>`;
const header = cur => `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap nav">
  ${logo()}
  <ul class="nav-list" id="nav">${NAV.map(([h, t]) => `<li><a class="nl" href="${h}"${(cur === h || (h === '/ministries/' && cur.startsWith(h))) ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
  <div class="nav-tools">
  <button class="icon-btn menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Open menu"><span></span><span></span><span></span></button></div>
</div></header>`;

const footer = () => `
<footer class="site-footer"><div class="wrap">
  <div class="foot-top">${logo()}<div class="social"><a href="${SITE.facebook}" aria-label="Facebook">${ico('fb')}</a><a href="${CHANNEL_URL}" aria-label="YouTube">${ico('yt')}</a></div></div>
  <div class="foot-info">
    <div class="it">${ico('pin')}<div><b>${SITE.street}</b>${SITE.city}</div></div>
    <div class="it">${ico('cal')}<div><b>Saturdays</b>Sabbath School · 9:30 AM<br>Divine Worship · 11:15 AM</div></div>
    <div class="it">${ico('phone')}<div><b>${SITE.phone}</b>Call or Text Us</div></div>
  </div>
  <nav class="foot-links" aria-label="Footer"><a href="/about/">About</a><a href="/ministries/">Ministries</a>${EVENTS_ENABLED ? '<a href="/events/">Events</a>' : ''}<a href="/watch/">Watch</a><a href="${SITE.give}" target="_blank" rel="noopener noreferrer">Give<span class="sr"> (opens in a new tab)</span></a><a href="/contact/">Contact</a></nav>
  <div class="legal">© ${new Date().getFullYear()} ${SITE.name}. A congregation of the worldwide Seventh-day Adventist Church.</div>
</div></footer>`;

const footerDark = () => `
<footer class="site-footer dark"><div class="wrap">
  <div class="fd-grid">
    <div>${logo(true)}</div>
    <div><b>Visit</b><p>${SITE.street}<br>${SITE.city}<br><a href="tel:${SITE.tel}">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p></div>
    <div><b>Worship</b><p>Saturdays<br>Sabbath School · 9:30 AM<br>Divine Worship · 11:15 AM</p></div>
    <div><b>Follow Us</b><div class="social"><a href="${SITE.facebook}" aria-label="Facebook">${ico('fb')}</a><a href="${CHANNEL_URL}" aria-label="YouTube">${ico('yt')}</a></div></div>
  </div>
  <div class="legal">© ${new Date().getFullYear()} ${SITE.name}. A congregation of the worldwide Seventh-day Adventist Church. <span><a href="/about/">About</a> · <a href="/contact/">Contact</a></span></div>
</div></footer>`;

const ld = (extra = {}) => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Church', name: SITE.name, url: SITE.url, telephone: SITE.tel,
  address: { '@type': 'PostalAddress', streetAddress: SITE.street, addressLocality: 'Willow Grove', addressRegion: 'PA', postalCode: '19090', addressCountry: 'US' },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:30' }],
  parentOrganization: { '@type': 'Organization', name: 'Seventh-day Adventist Church' }, ...extra,
});

const pages = [];
const page = (path, { title, desc, body, plain = true }) => pages.push({ path, title, desc, body, plain });

const layout = ({ path, title, desc, body, plain }) => `<!doctype html>
<html lang="en" class="no-js"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<meta name="theme-color" content="#1E4FD8"><link rel="canonical" href="${SITE.url}${path}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE.url}/assets/img/pathfinders/pathfinders-01-group-on-steps-960.webp">
<link rel="icon" href="/assets/img/favicon-32.png" type="image/png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-48.png" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="/assets/img/favicon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"></noscript>
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">${ld()}</script>
</head><body class="${plain ? 'page-plain' : ''}">
${header(path)}
<main id="main">${body}</main>
${path === '/' ? footer() : footerDark()}
<script src="/assets/js/main.js" defer></script>
</body></html>`;

const cta = (h = 'Your seat is saved.', p = 'No dress code, no pressure, no perfect résumé. Just show up as you are — we’ll save you a seat and a smile.') => `
<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta-band rv"><h2>${h}</h2><p>${p}</p>
<div class="cta-row"><a class="btn btn--white" href="/contact/">Service Times &amp; Directions ${arrow}</a><a class="btn btn--ghost" href="/watch/">Watch Online</a></div></div></div></section>`;

const faqs = [
  ['What time does worship start?', 'Worship is Saturdays at 11:15 AM. Arriving 10–15 minutes early gives you time to park, grab a seat, and meet a few people.'],
  ['What should I wear?', 'Whatever you’re comfortable in. You’ll see everything from jeans and sneakers to suits and dresses. Come as you are.'],
  ['Where do I park and where do I go?', `We’re at ${SITE.street}, ${SITE.city}. Free on-site parking is available — look for a greeter at the main entrance and they’ll point you in the right direction.`],
  ['Why Saturday?', 'Seventh-day Adventists observe the Sabbath — from Friday sunset to Saturday sunset — as a weekly gift of rest, worship, and community, just as described in the Bible. You can read more on our About page.'],
  ['What about my kids?', 'Children are warmly welcome. Ask a greeter about children’s programs and Pathfinders (our youth club for ages 10–15).'],
  ['Do I have to be Adventist to come?', 'Not at all. Whether you’re a lifelong believer, curious, or skeptical, there’s room for you and your questions.'],
  ['Is there anything I need to bring?', 'Just yourself. A Bible is nice but not required — we’ll have everything you need.'],
];
const faqHtml = `<div class="faq rv">${faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}</div>`;

/* ---------------- HOME ---------------- */
const mini = ministries;
page('/', {
  title: 'Willow Grove SDA Church — Come Worship. Grow in Christ.',
  desc: 'Join Sabbath School Saturdays at 9:30 AM and Divine Worship at 11:15 AM at 1576 Fairview Ave, Willow Grove, PA. A Christ-centered, Bible-based Seventh-day Adventist church family.',
  plain: false,
  body: `
<section class="hero"><div class="hero-bg"><img src="/assets/img/church-exterior-596.webp" srcset="/assets/img/church-exterior-400.webp 400w, /assets/img/church-exterior-596.webp 596w" sizes="100vw" alt="The brick facade and entrance of Willow Grove SDA Church" width="596" height="335" fetchpriority="high"></div>
<div class="wrap hero-inner"><h1>Come worship.<br>Grow in Christ.</h1>
  <p class="verse-line">“But grow in the grace and knowledge of our Lord and Savior Jesus Christ…”<small>2 Peter 3:18 (NKJV)</small></p>
  <div class="cta-row"><a class="btn" href="/contact/">Service Times &amp; Directions ${arrow}</a><a class="btn btn--ghost" href="/watch/">Watch Online ${ico('play')}</a></div>
</div></section>

<section class="info-bar" aria-label="Service details"><div class="wrap">
  <div class="it">${ico('cal')}<div><b>Saturdays</b><span>Sabbath School · 9:30 AM<br>Divine Worship · 11:15 AM</span></div></div>
  <a class="it" href="${SITE.map}" rel="noopener">${ico('pin')}<div><b>${SITE.street}<br>${SITE.city}</b></div></a>
  <a class="it" href="tel:${SITE.tel}">${ico('phone')}<div><b>${SITE.phone}</b><span>Call or Text Us</span></div></a>
</div></section>

<section class="sec tint start"><div class="wrap">
  <h2 class="rv">New here? Start here.</h2>
  <div class="grid g3">
    <a class="scard rv" href="/contact/"><div class="ph">${pic('community-service', 'community-service-01-service-team-on-steps', { sizes: '(max-width: 820px) 100vw, 640px' })}</div><div class="bd"><span class="ic">${ico('users')}</span><div><b>Service times &amp; directions</b><p>Everything you need to know before you arrive.</p></div><span class="go">${arrow}</span></div></a>
    <a class="scard rv" style="--d:.08s" href="/#expect"><div class="ph">${pic('pathfinders', 'pathfinders-02-standing-in-worship', { sizes: '(max-width: 820px) 100vw, 640px' })}</div><div class="bd"><span class="ic">${ico('book')}</span><div><b>What to expect</b><p>A friendly, Christ-centered worship experience.</p></div><span class="go">${arrow}</span></div></a>
    <a class="scard rv" style="--d:.16s" href="/contact/"><div class="ph">${pic('young-adults', 'img_5145', { sizes: '(max-width: 820px) 100vw, 640px' })}</div><div class="bd"><span class="ic">${ico('chat')}</span><div><b>Ask a question</b><p>We’re here to help. Get in touch any time.</p></div><span class="go">${arrow}</span></div></a>
  </div>
</div></section>

<section class="welcome" aria-labelledby="welcome-h">
  ${pic('young-adults', 'img_5144', { sizes: '(max-width: 820px) 100vw, 33vw' })}
  <div class="tx rv"><span class="eyebrow">A welcoming church family</span><h2 id="welcome-h">Growing together in faith, hope, and love.</h2>
    <p>We are a Christ-centered, Bible-based church committed to worship, discipleship, service, and community. No matter where you are on your spiritual journey, you’re welcome here.</p>
    <a class="link-arrow" href="/about/">Learn more about our church ${arrow}</a></div>
  ${pic('womens-ministries', 'womens-ministries-01-game-in-the-park', { sizes: '(max-width: 820px) 100vw, 33vw' })}
</section>

<section class="word word-home" aria-labelledby="word-h">
  <div class="wrap rv"><h2 id="word-h">The Word that leads, comforts, and transforms.</h2>
    <blockquote>“Your word is a lamp to my feet and a light to my path.”<cite>Psalm 119:105 (NKJV)</cite></blockquote>
    <a class="btn btn--gold" href="/watch/">Watch the latest sermon ${arrow}</a></div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head rv"><div><h2>Ministries</h2><p>Discover meaningful ways to serve, grow, and make a difference.</p></div><a class="link-arrow" href="/ministries/">View all ministries ${arrow}</a></div>
  <div class="mgrid">${mini.map(m => `<a class="mcard rv" href="/ministries/${m.id}/">${ministryCover(m, 480, 360)}<div><b>${m.title}</b><span>${m.summary}</span></div></a>`).join('')}</div>
</div></section>

<section class="sec tint" id="expect"><div class="wrap visit-grid">
  <div class="vcard rv"><div class="tx"><h2 style="font-size:1.6rem">What to expect in your first visit</h2><p>We want you to feel at home from the moment you arrive. Our worship is simple, Scripture-centered, and full of gratitude. Come as you are, and bring your questions.</p><a class="link-arrow" href="/contact/">Service times &amp; directions ${arrow}</a></div>${pic('young-adults', '9ab7bfa6-f180-42b4-8475-e549d67e7c6d', { sizes: '(max-width: 820px) 100vw, 640px' })}</div>
  <div class="faq-box rv" style="--d:.08s"><h3>Before you arrive <a class="link-arrow" href="/#expect">Common questions ${arrow}</a></h3>
    <div class="faq">${[['Is there parking available?', `Yes — free on-site parking at ${SITE.street}. A greeter at the main entrance will point you the right way.`], ['What should I wear?', 'Whatever you’re comfortable in. You’ll see everything from jeans to suits. Come as you are.'], ['Are children and youth welcome?', 'Absolutely. Ask a greeter about children’s programs and Pathfinders for ages 10–15.'], ['What time are the services?', 'Sabbath School begins Saturdays at 9:30 AM, followed by Divine Worship at 11:15 AM.']].map(([q, a]) => `<details><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}</div></div>
</div></section>

<section class="give"><div class="wrap"><div class="rv"><span class="eyebrow">Give with purpose</span><h2>Support a church that makes a difference.</h2>
  <p>Your generous giving helps us worship, serve, and share the hope of God’s Word in our community and beyond.</p><a class="btn" href="${SITE.give}" target="_blank" rel="noopener noreferrer">Give Online<span class="sr"> (opens in a new tab)</span> ${arrow}</a></div>
  <div class="seed" aria-hidden="true">${ico('heart')}</div></div></section>

<section class="close" aria-labelledby="close-h">${band('pathfinders', 'pathfinders-01-group-on-steps', '50% 35%')}
  <div class="wrap"><div class="in rv"><h2 id="close-h">You’re welcome here.</h2><p>Come as you are. Grow with us. Be part of what God is doing in our church and community.</p></div></div></section>`,
});

/* ---------------- INNER PAGES (match ChatGPT mockups) ---------------- */
const hero2 = (title, sub, imageHtml = '') => `
<section class="pg-hero">${imageHtml}<div class="wrap"><h1>${title}</h1><p>${sub}</p></div></section>`;
/* ABOUT */
const beliefs = [
  ['Holy Scriptures', 'The Bible is God’s inspired Word and the standard for faith and life.'], ['Trinity', 'One God: Father, Son, and Holy Spirit.'], ['God the Father', 'Creator, source, and sustainer of all, full of love and justice.'],
  ['God the Son', 'Jesus Christ is truly God and truly human, our Savior and Lord.'], ['God the Holy Spirit', 'Active in creation, inspiration, and in drawing us to Jesus.'], ['Creation', 'God created the world in a recent six-day creation and rested on the seventh.'],
  ['Nature of Humanity', 'Made in God’s image, free, and designed for relationship.'], ['Great Controversy', 'All of history is part of a cosmic conflict between good and evil.'], ['Life, Death & Resurrection of Christ', 'Jesus’ life, death, and resurrection provide the only way to salvation.'],
  ['Experience of Salvation', 'By grace through faith, we are made new in Christ.'], ['Growing in Christ', 'Daily walking with Jesus transforms our lives.'], ['The Church', 'A community of believers who confess Jesus as Lord and Savior.'],
  ['Remnant & Its Mission', 'A global movement called to share the everlasting gospel.'], ['Unity in the Body of Christ', 'One body, many people — every nation, culture, and background.'], ['Baptism', 'A public sign of faith, new life, and belonging.'],
  ['Lord’s Supper', 'Communion renews our connection to Christ and each other.'], ['Spiritual Gifts & Ministries', 'God gives every member gifts to serve others.'], ['Gift of Prophecy', 'Ellen G. White’s ministry is viewed as a continuing prophetic gift.'],
  ['Law of God', 'The Ten Commandments reveal God’s love and will.'], ['The Sabbath', 'A weekly gift of rest and worship from Friday to Saturday sunset.'], ['Stewardship', 'We’re caretakers of time, talents, and resources.'],
  ['Christian Behavior', 'A life shaped by purity, health, and wise choices.'], ['Marriage & Family', 'A lifelong, loving union and the foundation of family.'], ['Christ’s Ministry in the Sanctuary', 'Jesus ministers on our behalf in heaven.'],
  ['Second Coming', 'Christ will return personally and visibly.'], ['Death & Resurrection', 'Death is a sleep until the resurrection at Christ’s return.'], ['Millennium & End of Sin', 'A thousand years of peace, then the final end of evil.'], ['New Earth', 'God will make all things new — no more pain or tears.'],
];
page('/about/', {
  title: 'About — Willow Grove SDA Church',
  desc: 'Who we are, what we believe, and the story of Willow Grove Seventh-day Adventist Church.',
  body: `${hero2('About Us', 'A church family growing together in faith, hope and love.')}
<section class="sec"><div class="wrap split rv"><div><h2>Who We Are</h2><p>Willow Grove Seventh-day Adventist Church is a community of believers in Willow Grove, Pennsylvania, devoted to following Jesus, sharing His love, and serving our neighbors.</p><p>We gather every Sabbath to worship, to study God’s Word, and to encourage one another — and everyone is welcome.</p><a class="btn" href="/contact/">Service Times &amp; Directions ${arrow}</a></div>
  ${pic('community-service', 'community-service-01-service-team-on-steps', { cls: 'pic', sizes: '(max-width: 820px) 100vw, 560px' })}</div></section>
<section class="sec tint" id="beliefs-intro"><div class="wrap split rv">${noPhoto(800, 520, 'pic')}<div><h2>What We Believe</h2><p>We are part of the worldwide Seventh-day Adventist Church and hold the fundamental beliefs of the Adventist faith — grounded in Scripture, centered on Jesus, and lived out in everyday life.</p><a class="btn" href="#beliefs">Explore Our Beliefs ${arrow}</a></div></div></section>
<section class="sec" id="history"><div class="wrap split rv"><div>${pic('church-life', 'church-life-01-pulpit', { cls: 'pic', pos: '50% 15%', sizes: '(max-width: 820px) 100vw, 560px' })}</div><div><h2>Our History</h2><p>For decades, God has been faithful to this church and our community. Our full story is being gathered — founding year, milestones, and the people who shaped Willow Grove SDA Church.</p><p class="muted-note">History timeline coming soon.</p></div></div></section>
<section class="sec tint" id="leadership"><div class="wrap"><div class="sec-head rv"><div><h2>Our Leadership</h2><p class="muted">Meet the people serving our church family. Portraits coming soon.</p></div></div>
  <div class="pastor-feature rv">${pastorPortrait()}<div><span class="eyebrow">Our Pastor</span><h3>Pastor Dr. Marleena Debrough</h3><p class="pastor-role">Pastor &amp; Young Adult Ministry Leader</p>
    <div class="pastor-bio" tabindex="0" role="region" aria-label="Pastor Marleena’s biography (scrollable)">
    <p>Marleena Debrough was born in Portsmouth, VA. She has been a requested speaker for women’s ministry programs, youth ministry programs and divine services throughout the country and abroad, including England; the Philippines, where she joined a team of evangelists preaching nine days and baptizing 741 souls together; and Bermuda, where she was the featured guest speaker for a women’s conference.</p>
    <p>A physical therapist by profession, she earned a Master’s degree in Physical Therapy from Old Dominion University in 2000. Feeling God’s consistent call to ministry, she returned to academia and earned a Master’s degree in Pastoral Ministry from Andrews University in 2015. In May 2025 she received a Doctorate in Ministry from Emory University’s Candler School of Theology, with an emphasis on church leadership and community witnessing.</p>
    <p>She joined the Allegheny East Conference and was installed as a full-time pastor in May 2016. She pastored the Prentis Park SDA Church in Portsmouth, VA for four years, after serving as head elder of her former church for 11 years, and was ordained in July 2020. She was recognized in Marquis Who’s Who in America (2020–2021) for professional integrity and outstanding achievement in pastoral ministry, and she co-hosts the Upset Podcast for the Allegheny East Conference.</p>
    <p>Pastor Marleena is the pastor of the Willow Grove SDA Church, Director of Women and Prayer Ministries for the Allegheny East Conference, and Area Ministerial Leader for Delaware Valley. She has two sons, Jerrod and Keon, and one granddaughter, Storii. Her desire is to please God, take up her cross, and follow Him. She loves God and people, with a strong passion for soul winning and family coaching.</p>
    <blockquote class="pastor-verse"><p>“Finally, there is laid up for me a crown of righteousness, which the Lord, the righteous Judge, will give to me on that Day, and not to me only but also to all who have loved His appearing.”</p><cite>2 Timothy 4:8</cite></blockquote>
    </div>
    <a class="btn" href="/ministries/young-adults/">Explore Young Adult Ministry ${arrow}</a></div></div>
  <h3 class="team-heading">Our Ministry Leaders &amp; Church Clerk</h3><div class="grid g3 leaders">${leaderCards()}</div></div></section>
<section class="sec" id="beliefs"><div class="wrap"><div class="rv"><span class="eyebrow">Fundamental beliefs</span><h2>28 Beliefs, in brief</h2></div>
  <div class="cols rv">${beliefs.map(([t, d], i) => `<div class="belief"><b>${String(i + 1).padStart(2, '0')}</b><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></div></section>`,
});

/* MINISTRIES */
page('/ministries/', {
  title: 'Ministries — Willow Grove SDA Church',
  desc: 'Community Service, AY, Pathfinders, Women’s Ministries, Sabbath School, and Young Adult Ministry at Willow Grove SDA Church.',
  body: `${hero2('Ministries', 'Serving Christ. Serving People.', band('community-service', 'community-service-01-service-team-on-steps', '50% 30%', true))}
<section class="sec"><div class="wrap"><p class="lead center rv">Our ministries help us grow in Christ and make a practical difference in our church and community. There’s a place for you.</p>
<div class="grid g2 mlist">${ministries.map(m => `<article class="mrow rv" id="${m.id}">${ministryCover(m, 520, 360)}<div><h2>${m.title}</h2><p>${m.summary}</p><p class="ministry-leader">Led by ${m.leader}</p><a class="link-arrow" href="/ministries/${m.id}/">Explore ministry<span class="sr">: ${m.title}</span> ${arrow}</a></div></article>`).join('')}</div></div></section>`,
});

// Shared ministry detail template: galleries appear when a ministry has photos.
const ministryGallery = (items = [], title) => items.length ? `
<section class="sec tint" aria-labelledby="gallery-heading"><div class="wrap"><div class="sec-head rv"><div><span class="eyebrow">Life together</span><h2 id="gallery-heading">Faith, friendship &amp; fellowship</h2><p class="muted">A glimpse into our ${title}. Select a photo to view it larger.</p></div><span class="tag">${items.length} moments together</span></div>
<div class="ministry-gallery${items.length <= 3 ? ' ministry-gallery--few' : ''}">${items.map((photo, index) => `<figure class="gallery-photo rv"><a href="${photo.variants.at(-1).src}">${localImg(photo, { sizes: [0, 1, 2, 4, 9, 10].includes(index % 11) ? '(max-width: 600px) calc(100vw - 40px), (max-width: 1240px) 50vw, 600px' : '(max-width: 600px) 50vw, (max-width: 1240px) 25vw, 300px' })}<span class="sr">View larger photo</span></a></figure>`).join('')}</div></div></section>` : '';
for (const m of ministries) {
  page(`/ministries/${m.id}/`, {
    title: `${m.title} — Willow Grove SDA Church`, desc: `${m.summary} Led by ${m.leader} at Willow Grove SDA Church.`,
    body: `<section class="page-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/ministries/">Ministries</a> / <span aria-current="page">${m.title}</span></nav><span class="eyebrow">Find your community</span><h1>${m.title}</h1><p class="lead">${m.summary}</p></div></section>
<section class="sec"><div class="wrap ministry-intro"><div class="rv"><h2>${m.id === 'young-adults' ? 'A place to belong. A faith to share.' : 'Grow, connect, and serve.'}</h2><p class="lead">${m.description}</p><a class="btn" href="tel:${SITE.tel}">Call to Get Involved ${ico('phone')}</a><p class="muted-note ministry-contact">Ask about ${m.title}, upcoming gatherings, and how to join.</p></div><aside class="ministry-contact-card rv" aria-label="Ministry leader">${m.leader === 'Pastor Marleena' ? pastorPortrait() : leaderPortrait(m.leader)}<div><span class="eyebrow">Meet your ministry leader</span><h2>${m.leader}</h2><p>${m.role}</p><a class="link-arrow" href="/about/#leadership">Meet our leadership ${arrow}</a></div></aside></div></section>
${ministryGallery(galleries[m.gallery] || [], m.title)}
<section class="sec"><div class="wrap ministry-next"><h2>There’s a place for you.</h2><p class="lead">Come worship with us, meet our church family, and discover where you can get involved.</p><div class="cta-row"><a class="btn" href="/contact/">Service Times &amp; Directions ${arrow}</a><a class="btn btn--outline" href="/ministries/">Explore All Ministries</a></div></div></section>`,
  });
}

/* EVENTS — sample entries; replace with the real calendar */
const upcoming = [['Nov', '7', 'Church Fellowship Lunch', 'After Divine Worship', 'Everyone is invited to a time of food and fellowship.'], ['Nov', '14', 'Community Food Distribution', 'Time to be confirmed', 'Helping local families with groceries and essentials.'], ['Nov', '21', 'Pathfinder Club Meeting', 'Time to be confirmed', 'For ages 10–15. Activities, service and more.'], ['Nov', '28', 'Young Adults Bible Study', 'Time to be confirmed', 'A time to study, connect, and grow together.']];
if (EVENTS_ENABLED) page('/events/', {
  title: 'Events — Willow Grove SDA Church',
  desc: 'Upcoming events and recurring gatherings at Willow Grove SDA Church.',
  body: `${hero2('Events', 'Worship. Learn. Serve. Belong.')}
<section class="sec"><div class="wrap" style="max-width:960px">
  <div class="tabs" aria-label="Events"><a class="on" href="#upcoming">Upcoming Events</a><a href="#recurring">Recurring Gatherings</a></div>
  <div class="stack" id="upcoming">${upcoming.map(([m, d, t, when, p]) => `<div class="event"><div class="date"><span>${m}</span><b>${d}</b></div><div><h2>${t} <span class="tag">Sample</span></h2><p>${when}</p><p>${p}</p></div><span class="go-ic" aria-hidden="true">${arrow}</span></div>`).join('')}
    <p><a class="btn" href="/contact/">Ask About Upcoming Events ${arrow}</a></p></div>
  <h2 id="recurring" style="margin-top:3.5rem">Recurring Gatherings</h2>
  <div class="grid g3" style="margin-top:1rem">
    <div class="card"><span class="ic">${ico('book')}</span><h3>Sabbath School</h3><p>Saturdays · 9:30 AM</p></div>
    <div class="card"><span class="ic">${ico('cal')}</span><h3>Divine Worship</h3><p>Saturdays · 11:15 AM</p></div>
    <div class="card"><span class="ic">${ico('users')}</span><h3>Prayer Meeting</h3><p>Midweek · Time to be confirmed</p></div>
  </div>
</div></section>`,
});

/* WATCH */
const sermonFeed = JSON.parse(readFileSync(join(root, 'data/sermons.json'), 'utf8'));
const latestService = sermonFeed.videos[0];
page('/watch/', {
  title: 'Watch — Willow Grove SDA Church',
  desc: 'Watch Willow Grove SDA Church worship on YouTube and catch up on recent church service recordings.',
  body: `${hero2('Watch', 'Worship with us, wherever you are.')}
<section class="sec"><div class="wrap"><span class="eyebrow">Sabbath worship</span><h2>Join Us Online</h2>
<div class="live-grid"><a class="vid" data-latest-link href="${latestService.url}" aria-label="${latestService.live ? 'Watch the Willow Grove SDA Church livestream now' : 'Watch the latest Willow Grove SDA Church service'} on YouTube"><img data-latest-thumb src="https://i.ytimg.com/vi/${latestService.id}/hqdefault.jpg" alt="Willow Grove SDA Church service recording" width="480" height="360" loading="lazy"><span class="play" aria-hidden="true"><i>▶</i></span></a><div class="panel"><h3>Worship from wherever you are.</h3><p>Join our church family for Divine Worship, Saturdays at 11:15 AM. We stream live on YouTube, and the recording appears below afterward.</p><a class="btn" data-latest-link href="${latestService.url}"><span data-latest-label>${latestService.live ? 'Watch Live Now' : 'Watch the Latest Service'}</span> ${ico('yt')}</a><p class="muted-note watch-note">Missed a service? Explore our recent recordings below.</p></div></div></div></section>
<section class="sec tint" aria-labelledby="sermons-heading"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Be encouraged</span><h2 id="sermons-heading">Recent Church Services</h2><p class="muted">Catch up on worship and the Word from our church family.</p></div><a class="link-arrow" href="${CHANNEL_URL}/streams">View Live Archive ${arrow}</a></div>
<div class="grid g3" data-sermons>${sermonFeed.videos.map(serviceCard).join('')}</div></div></section>
<script type="module" src="/assets/js/sermons.js"></script>`,
});

/* GIVE */
const gifts = [['church', 'Local Church Ministry', 'Supports worship, discipleship, and daily operations.'], ['heart', 'Community Outreach', 'Helps fund our feeding and community programs.'], ['users', 'Youth & Young Adults', 'Invests in the next generation of leaders.'], ['globe', 'Missions', 'Supports local and global Seventh-day Adventist mission work.']];
page('/give/', {
  title: 'Give — Willow Grove SDA Church',
  desc: 'Support the mission of Willow Grove SDA Church with a secure online gift through Adventist Giving.',
  body: `${hero2('Give', 'A cheerful heart. A lasting impact.')}
<section class="sec"><div class="wrap split rv"><div><p class="lead">Your generosity helps advance the mission of Christ through our church and community.</p><a class="btn" href="${SITE.give}" target="_blank" rel="noopener noreferrer">Give Online<span class="sr"> (opens in a new tab)</span> ${arrow}</a><p class="muted-note" style="margin-top:1rem">You’ll complete your gift securely on adventistgiving.org.</p></div>
  ${noPhoto(800, 440, 'pic')}</div></section>
<section class="sec tint"><div class="wrap"><h2 class="rv">Where Your Gifts Go</h2>
  <div class="grid g2">${gifts.map(([ic, t, d], i) => `<div class="card gift rv" style="--d:${(i % 2) * .06}s"><span class="ic">${ico(ic)}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></div></section>
<section class="word" aria-label="Scripture on giving"><div class="wrap rv" style="margin:0 auto;padding-left:0"><blockquote style="font:500 clamp(1.3rem,1rem + 1.4vw,2rem)/1.35 var(--font-display);color:#fff">“Each one must give as he has decided in his heart, not reluctantly or under compulsion, for God loves a cheerful giver.”<cite>2 Corinthians 9:7</cite></blockquote></div></section>`,
});

/* CONTACT */
page('/contact/', {
  title: 'Contact — Willow Grove SDA Church',
  desc: 'Contact Willow Grove SDA Church: address, phone, email, and directions.',
  body: `${hero2('Contact Us', 'We’d love to hear from you.')}
<section class="sec"><div class="wrap grid g2" style="align-items:start;gap:3rem">
  <div class="rv"><h2>Get in Touch</h2><p class="muted">Have a question, prayer request, or want to learn more? Send us an email and we’ll get back to you.</p>
    <div class="email-card"><span class="ic">${ico('mail')}</span><div><b>Email us</b><a class="email-addr" href="mailto:${SITE.email}">${SITE.email}</a></div></div>
    <div class="cta-row"><a class="btn" href="mailto:${SITE.email}?subject=${encodeURIComponent('Message from the Willow Grove SDA website')}">Send an Email ${ico('mail')}</a><button class="btn btn--outline" type="button" data-copy="${SITE.email}">Copy address</button></div>
    <p class="copy-status" role="status" aria-live="polite"></p>
    <p class="muted-note">Prefer to call? Reach us at <a href="tel:${SITE.tel}">${SITE.phone}</a>.</p></div>
  <div class="rv" style="--d:.08s"><h2>Our Information</h2>
    <ul class="info-list"><li><span class="ic">${ico('pin')}</span><div><b>${SITE.street}</b><a href="${SITE.map}" rel="noopener">${SITE.city}</a></div></li><li><span class="ic">${ico('phone')}</span><div><b>Phone</b><a href="tel:${SITE.tel}">${SITE.phone}</a></div></li><li><span class="ic">${ico('mail')}</span><div><b>Email</b><a href="mailto:${SITE.email}">${SITE.email}</a></div></li><li><span class="ic">${ico('cal')}</span><div><b>Service Times</b><span>Saturdays<br>Sabbath School · 9:30 AM<br>Divine Worship · 11:15 AM</span></div></li></ul>
    <div class="map" style="margin-top:1.6rem"><iframe title="Map to Willow Grove SDA Church" loading="lazy" src="https://maps.google.com/maps?q=1576%20Fairview%20Ave%2C%20Willow%20Grove%2C%20PA%2019090&z=14&output=embed"></iframe></div>
    <p style="margin-top:1rem"><a class="btn btn--outline" href="${SITE.map}" rel="noopener">View on Google Maps ${arrow}</a></p></div>
</div></section>`,
});

/* ---------------- WRITE ---------------- */
for (const p of pages) {
  const dir = p.path === '/' ? out : join(out, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), layout(p));
}
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${SITE.url}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'llms.txt'), `# ${SITE.name}\n> A welcoming Seventh-day Adventist church in Willow Grove, PA. Sabbath School Saturdays at 9:30 AM; Divine Worship at 11:15 AM, ${SITE.street}, ${SITE.city}. Phone ${SITE.phone}.\n\n## Pages\n${pages.map(p => `- [${p.title}](${SITE.url}${p.path}): ${p.desc}`).join('\n')}\n`);
console.log(`Built ${pages.length} pages → dist/`);
