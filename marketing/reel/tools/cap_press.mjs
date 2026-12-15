// Real capture for the hydraulic-press reel (2026-12-15): /scholarships-for/pakistan on a phone
// (390 css px ×3), local server on origin/main data. Fixed bottom nav hidden (it would float mid-page).
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:4555/scholarships-for/pakistan', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 500) el.style.display = 'none'; } });
await p.screenshot({ path: 'public/press/pk.png', fullPage: true });
const y = await p.evaluate(() => [...document.querySelectorAll('h2,h3')].map((h) => [h.textContent.trim().slice(0, 40), Math.round(h.getBoundingClientRect().top + scrollY)]));
console.log(JSON.stringify(y));
await b.close();
