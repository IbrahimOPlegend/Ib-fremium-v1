import { chromium } from 'playwright-core';
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36' });
const page = await ctx.newPage();
await page.goto('http://localhost:3000/', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1500);
const culprits = await page.evaluate(() => {
  const vw = window.innerWidth;
  const out = [];
  document.querySelectorAll('*').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 && r.width > 0) {
      out.push({ tag: el.tagName, cls: (el.className && String(el.className).slice(0, 120)) || '', right: Math.round(r.right), width: Math.round(r.width), left: Math.round(r.left) });
    }
  });
  return { vw, docScroll: document.documentElement.scrollWidth, culprits: out.slice(0, 25) };
});
console.log(JSON.stringify(culprits, null, 2));
await browser.close();
