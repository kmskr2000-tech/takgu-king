// 스토어용 1080×2160 스크린샷. 사용: python3 -m http.server 8123 을 켜 둔 뒤 node tools/store-shots.mjs <저장 폴더>  (Playwright 필요)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] ?? 'store-shots'; mkdirSync(out, { recursive: true });
const shots = ['title', 'match', 'rival-card', 'survival', 'dex', 'goals'];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 360, height: 720 }, deviceScaleFactor: 3 });
for (const [i, route] of shots.entries()) {
  const page = await ctx.newPage();
  await page.goto(`http://localhost:8123/index.html#qa-${route}`);
  await page.locator('.screen').waitFor(); await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${i + 1}-${route}.png` }); await page.close();
}
await browser.close();
