import { chromium } from 'playwright-core';
const browser = await chromium.launch({ args: ['--no-sandbox'] });
for (const [name, vp, mobile] of [['phone375-mobile', { width: 375, height: 667 }, true], ['phone375-desktopmode', { width: 375, height: 667 }, false]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3000/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const vw = window.innerWidth;
    const clipped = (el) => { let n = el.parentElement; while (n && n !== document.body) { const o = getComputedStyle(n).overflowX; if (o === 'hidden' || o === 'auto' || o === 'scroll' || o === 'clip') return o + ':' + n.tagName; n = n.parentElement; } return null; };
    const out = [];
    document.querySelectorAll('*').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && r.width > 0 && r.left < vw) {
        const c = clipped(el);
        if (!c) out.push({ tag: el.tagName, cls: String(el.className).slice(0, 100), right: Math.round(r.right), width: Math.round(r.width), left: Math.round(r.left) });
      }
    });
    return { vw, dpr: window.devicePixelRatio, docScroll: document.documentElement.scrollWidth, bodyScroll: document.body.scrollWidth, unclipped: out.slice(0, 15) };
  });
  console.log(name, JSON.stringify(info, null, 2));
  await ctx.close();
}
await browser.close();
