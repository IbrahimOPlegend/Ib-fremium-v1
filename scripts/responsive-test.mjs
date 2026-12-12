import { chromium } from 'playwright-core';
import fs from 'fs';

const BASE = process.env.BASE || 'http://localhost:3000';
const IMG_ID = process.env.IMG_ID || 'img_89a6340fefbb4ac5';
const OUT = process.env.OUT || '/artifacts/responsive';
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: 'phone-375', width: 375, height: 667, isMobile: true },
  { name: 'tablet-768', width: 768, height: 1024, isMobile: false },
  { name: 'desktop-1440', width: 1440, height: 900, isMobile: false },
];
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'explore', path: '/explore' },
  { name: 'image-detail', path: `/image/${IMG_ID}` },
];

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const results = [];
for (const vp of VIEWPORTS) {
  for (const pg of PAGES) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.isMobile, ignoreHTTPSErrors: true, userAgent: vp.isMobile ? 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' : undefined });
    const page = await ctx.newPage();
    const consoleErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => consoleErrors.push('PAGEERROR: ' + String(e).slice(0, 200)));
    const url = BASE + pg.path;
    let status = 0;
    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
      status = resp ? resp.status() : 0;
    } catch (e) { consoleErrors.push('NAV: ' + String(e).slice(0, 160)); }
    await page.waitForTimeout(1200);
    const metrics = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      hOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      title: document.title,
      h1: (document.querySelector('h1')?.innerText || '').trim().slice(0, 80),
      navVisible: !!document.querySelector('header'),
      promptVisible: !!document.querySelector('textarea[placeholder*="Describe"]'),
      imgsLoaded: [...document.images].filter(i => i.complete && i.naturalWidth > 0).length,
      imgsTotal: document.images.length,
    })).catch((e) => ({ error: String(e).slice(0, 160) }));
    const file = `${OUT}/${pg.name}-${vp.name}.png`;
    await page.screenshot({ path: file, fullPage: false });
    const rec = { page: pg.name, viewport: vp.name, width: vp.width, status, file, ...metrics, consoleErrors };
    results.push(rec);
    console.log(`${pg.name.padEnd(13)} ${vp.name.padEnd(13)} status=${status} overflow=${metrics.hOverflow} h1="${metrics.h1}" imgs=${metrics.imgsLoaded}/${metrics.imgsTotal} consoleErrors=${consoleErrors.length} ${file}`);
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
const fails = results.filter(r => r.status >= 400 || r.hOverflow || (r.consoleErrors || []).length > 0);
console.log(`\nTOTAL=${results.length} FAILS=${fails.length}`);
for (const f of fails) console.log('FAIL:', f.page, f.viewport, 'status=' + f.status, 'overflow=' + f.hOverflow, JSON.stringify(f.consoleErrors));
process.exit(fails.length ? 1 : 0);
