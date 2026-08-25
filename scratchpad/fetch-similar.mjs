import { chromium } from '@playwright/test';
import fs from 'node:fs';
const base = 'https://airbnb-clone-umber-two.vercel.app';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(base, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(3000);
fs.mkdirSync('public/images/similar', { recursive: true });
for (let i = 1; i <= 6; i++) {
  const r = await p.request.get(`${base}/assets/images/similar/s${i}.jpeg`);
  const body = await r.body();
  const ct = r.headers()['content-type'] || '';
  console.log(`s${i}`, r.status(), ct, body.length);
  if (r.ok() && ct.startsWith('image/')) fs.writeFileSync(`public/images/similar/s${i}.jpeg`, body);
}
await b.close();
