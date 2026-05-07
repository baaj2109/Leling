// Drives a headless Chromium against the running client (3002) + admin (3001)
// stacks and saves PNGs into ../../docs/screenshots/.
//
// Assumes `make run` is already up on the host.

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const CLIENT = 'http://localhost:3002';
const ADMIN = 'http://localhost:3001';
const API = 'http://localhost:3000/api';

const OUT = path.resolve(__dirname, '../../docs/screenshots');

async function loginToken() {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'demo@leling.local',
      password: 'demo1234',
    }),
  });
  if (!res.ok) throw new Error(`login: ${res.status}`);
  const j = await res.json();
  return j.token;
}

async function seedSampleEvent(token) {
  // Make sure there's at least one event so the events page isn't empty.
  const list = await fetch(`${API}/events`).then((r) => r.json());
  if (Array.isArray(list) && list.length > 0) return;
  const startsAt = new Date(Date.now() + 7 * 86400_000).toISOString();
  await fetch(`${API}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: '週六大安森林公園散步',
      description: '緩慢步行一小時，會有規劃師同行協助。雨天順延一週。',
      category: 'walking',
      startsAt,
      location: '大安森林公園 4 號出口',
      maxParticipants: 8,
    }),
  });
  await fetch(`${API}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: '春日讀書會：銀光時代',
      description: '一起讀同一本書，分享對退休生活的看法。',
      category: 'reading',
      startsAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
      location: '社區活動中心 2 樓',
      maxParticipants: 12,
    }),
  });
}

async function shoot(page, url, file, opts = {}) {
  const target = path.join(OUT, file);
  console.log(`→ ${file}  (${url})`);
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30_000 });
  if (opts.wait) await new Promise((r) => setTimeout(r, opts.wait));
  await page.screenshot({ path: target, fullPage: opts.fullPage ?? false });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const token = await loginToken();
  await seedSampleEvent(token);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1280, height: 820, deviceScaleFactor: 2 },
  });

  // ----- desktop: authed client web -----
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();

  // Inject token + locale before any client JS runs.
  await page.evaluateOnNewDocument(
    (tok) => {
      window.localStorage.setItem('leling_token', tok);
    },
    token,
  );

  // Public-ish: login screen (no auth)
  const noAuth = await ctx.newPage();
  await shoot(noAuth, `${CLIENT}/login`, 'client-login.png');

  // Authed pages
  await shoot(page, `${CLIENT}/`, 'client-home.png', { wait: 800 });
  await shoot(page, `${CLIENT}/services`, 'client-services.png', { wait: 800 });
  await shoot(page, `${CLIENT}/events`, 'client-events.png', { wait: 800 });
  await shoot(page, `${CLIENT}/events/new`, 'client-events-new.png', { wait: 600 });
  await shoot(page, `${CLIENT}/orders`, 'client-orders.png', { wait: 600 });
  await shoot(page, `${CLIENT}/wallet`, 'client-wallet.png', { wait: 600 });
  await shoot(page, `${CLIENT}/profile`, 'client-profile.png', { wait: 600 });

  // ----- mobile viewport for one shot to show responsive feel -----
  const mobile = await ctx.newPage();
  await mobile.evaluateOnNewDocument(
    (tok) => window.localStorage.setItem('leling_token', tok),
    token,
  );
  await mobile.setViewport({ width: 414, height: 896, deviceScaleFactor: 2 });
  await shoot(mobile, `${CLIENT}/`, 'client-home-mobile.png', { wait: 800 });
  await shoot(mobile, `${CLIENT}/events`, 'client-events-mobile.png', { wait: 600 });

  // ----- admin (no auth required) -----
  const adminPage = await ctx.newPage();
  await shoot(adminPage, `${ADMIN}/services`, 'admin-services.png', { wait: 600 });
  await shoot(adminPage, `${ADMIN}/events`, 'admin-events.png', { wait: 600 });
  await shoot(adminPage, `${ADMIN}/collections`, 'admin-collections.png', { wait: 600 });
  await shoot(adminPage, `${ADMIN}/catalog`, 'admin-catalog.png', { wait: 800 });
  await shoot(adminPage, `${ADMIN}/users`, 'admin-users.png', { wait: 600 });

  await browser.close();
  console.log(`\n✓ Saved ${fs.readdirSync(OUT).length} screenshots to ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
