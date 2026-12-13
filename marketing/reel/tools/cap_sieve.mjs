// Real captures for the sieve reel: Discover filtered to CS & IT · Master · Italy (all listings).
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const shots = {
  
  disc_it: '/discover?scope=all&field=Computer+Science+%26+IT&degree=Master&country=Italy',
};
for (const [k, path] of Object.entries(shots)) {
  await p.goto('http://localhost:4555' + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1800);
  await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (cs.position === 'fixed' && el.getBoundingClientRect().top > 500) el.style.display = 'none'; } for (const el of document.querySelectorAll('[class*=cookie],[id*=cookie]')) el.style.display='none'; });
  await p.screenshot({ path: `public/sv/${k}.png`, fullPage: true });
  const txt = await p.evaluate(() => document.body.innerText.slice(0, 1500));
  console.log('=== ' + k + '\n' + txt);
}
await b.close();
