// Real capture for the scratch-card reel (2026-12-18): /study-in/germany on a phone
// (390 css px ×3), local server on origin/main data. Fixed bottom nav hidden (it would float mid-page).
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
await p.goto('http://localhost:4555/study-in/germany', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 500) el.style.display = 'none'; } });
await p.screenshot({ path: 'public/scr/de.png', fullPage: true, clip: { x: 0, y: 0, width: 390, height: 3200 } });
const r = await p.evaluate(() => {
  const out = {};
  const find = (re) => [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && re.test(e.textContent.trim()));
  const box = (e) => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top + scrollY), Math.round(q.width), Math.round(q.height)]; };
  out.half = find(/^half true$/i).map(box);
  out.q = find(/^Is it free to study in Germany/).map(box);
  out.bw = find(/^€1,500 per semester$/).map(box);
  out.visa = find(/^€11,904 for one year$/).map(box);
  out.pub = find(/^No general tuition fee$/).map(box);
  out.checked = find(/^Last checked/).map(box);
  out.h = document.documentElement.scrollHeight;
  return out;
});
console.log(JSON.stringify(r));
await b.close();
