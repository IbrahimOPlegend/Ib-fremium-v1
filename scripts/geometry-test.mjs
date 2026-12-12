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
let failures = 0;
const check = (cond, label, detail) => { if (!cond) { failures++; console.log(`  FAIL ${label} ${detail ?? ''}`); } return cond; };
for (const vp of VIEWPORTS) {
  for (const pg of PAGES) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.isMobile, ignoreHTTPSErrors: true, userAgent: vp.isMobile ? 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' : undefined });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 150)));
    const resp = await page.goto(BASE + pg.path, { waitUntil: 'load', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => {
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }; };
      const h1 = document.querySelector('h1');
      const cards = [...document.querySelectorAll('article')].slice(0, 4).map(box);
      const sugBtns = [...document.querySelectorAll('button')].filter(b => b.querySelector('img')).slice(0, 4).map(box);
      return {
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        h1: h1 ? { text: h1.innerText.trim().slice(0, 60), fontSize: getComputedStyle(h1).fontSize, box: box(h1) } : null,
        header: box(document.querySelector('header')),
        textarea: box(document.querySelector('textarea[placeholder*="Describe"]')),
        generateBtn: (() => { const b = [...document.querySelectorAll('button')].find(x => /Generate Image/.test(x.innerText)); return box(b); })(),
        searchInput: box(document.querySelector('input[placeholder*="Search"]')),
        mainImg: box(document.querySelector('main img') || document.querySelector('article img')),
        cards, sugBtns,
      };
    });
    console.log(`\n${pg.name} @ ${vp.name} (${vp.width}px) status=${resp?.status()}`);
    const within = (b, label) => b && check(b.left >= -1 && b.right <= vp.width + 1, label, JSON.stringify(b));
    check(m.scrollWidth <= vp.width + 1, 'no-horizontal-overflow', `scrollWidth=${m.scrollWidth}`);
    within(m.header, 'header-in-viewport');
    within(m.h1?.box, 'h1-in-viewport');
    console.log(`  h1 font-size=${m.h1?.fontSize} box=${JSON.stringify(m.h1?.box)}`);
    if (pg.name === 'home') {
      within(m.textarea, 'prompt-textarea-in-viewport');
      within(m.generateBtn, 'generate-btn-in-viewport');
      check(m.textarea.width >= Math.min(320, vp.width * 0.8), 'textarea-usable-width', `w=${m.textarea.width}`);
      if (m.sugBtns.length >= 2) console.log(`  suggestion cards: #1=${JSON.stringify(m.sugBtns[0])} #2=${JSON.stringify(m.sugBtns[1])} (desktop/tablet: side-by-side expected)`);
    }
    if (pg.name === 'explore' && vp.width >= 768) within(m.searchInput, 'search-in-viewport');
    if (pg.name === 'image-detail') { within(m.mainImg, 'main-img-in-viewport'); check(m.mainImg && m.mainImg.width <= vp.width, 'main-img-fits'); if (m.cards[0]) console.log(`  detail card=${JSON.stringify(m.cards[0])}`); }
    if (pg.name === 'explore' && m.cards.length >= 2) console.log(`  gallery cards: #1=${JSON.stringify(m.cards[0])} #2=${JSON.stringify(m.cards[1])}`);
    check(errors.length === 0, 'no-pageerrors', JSON.stringify(errors));
    const file = `${OUT}/${pg.name}-${vp.name}.png`;
    await page.screenshot({ path: file });
    results.push({ page: pg.name, viewport: vp.name, width: vp.width, status: resp?.status(), metrics: m, pageErrors: errors, screenshot: file });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(`${OUT}/geometry-results.json`, JSON.stringify(results, null, 2));
console.log(`\nGEOMETRY CHECKS DONE failures=${failures}`);
process.exit(failures ? 1 : 0);
