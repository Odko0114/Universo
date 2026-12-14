// Real capture for the envelope reel: /scholarship-deadlines on a phone (local server on origin/main data).
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:4555/scholarship-deadlines', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 500) el.style.display = 'none'; } });
await p.screenshot({ path: 'public/env/deadlines.png', fullPage: true });
console.log((await p.evaluate(() => document.body.innerText)).slice(0, 2500));
console.log('H', await p.evaluate(() => document.documentElement.scrollHeight));
await b.close();
