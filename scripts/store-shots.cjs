#!/usr/bin/env node
/**
 * Composes App Store screenshots (1290×2796, accepted for the 6.9" iPhone slot) from raw
 * screen captures: brand background, a large caption, and the screen in a rounded frame.
 *
 *   node scripts/store-shots.cjs <rawDir> <outDir> <spec.json>
 *
 * spec.json: { "background": "#hex", "background2": "#hex", "text": "#hex",
 *              "shots": [ { "file": "18-home.png", "caption": "Talk with your family" } ] }
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const [rawDir, outDir, specPath] = process.argv.slice(2);
if (!rawDir || !outDir || !specPath) {
  console.error('usage: node scripts/store-shots.cjs <rawDir> <outDir> <spec.json>');
  process.exit(2);
}
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1290, height: 2796 }, deviceScaleFactor: 1 });
  let i = 0;
  for (const s of spec.shots) {
    i += 1;
    // `file` may be an exact name or a screen label such as "home" or "lesson-custom".
    let file = path.join(rawDir, s.file);
    if (!fs.existsSync(file)) {
      const hit = fs.readdirSync(rawDir).find((f) => f.endsWith(`-${s.file}.png`));
      if (hit) file = path.join(rawDir, hit);
    }
    if (!fs.existsSync(file)) {
      console.warn('missing', file);
      continue;
    }
    const b64 = fs.readFileSync(file).toString('base64');
    const bg1 = spec.background || '#333';
    const bg2 = spec.background2 || bg1;
    const fg = spec.text || '#fff';
    const html = `<!doctype html><html><head><style>
      html,body{margin:0;width:1290px;height:2796px;overflow:hidden}
      body{background:linear-gradient(160deg, ${bg1} 0%, ${bg2} 100%);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;display:flex;flex-direction:column;align-items:center}
      .cap{color:${fg};font-weight:900;font-size:112px;line-height:1.08;text-align:center;letter-spacing:-1px;margin:190px 90px 0;}
      .sub{color:${fg};opacity:.85;font-weight:600;font-size:52px;text-align:center;margin:28px 110px 0}
      .frame{margin-top:110px;width:1010px;height:2190px;border-radius:120px;background:#111;padding:26px;box-shadow:0 60px 120px rgba(0,0,0,.35)}
      .screen{width:100%;height:100%;border-radius:96px;overflow:hidden;background:#fff}
      .screen img{width:100%;height:100%;object-fit:cover;object-position:top}
      .blob{position:absolute;border-radius:50%;background:rgba(255,255,255,.09)}
    </style></head><body>
      <div class="blob" style="width:900px;height:900px;top:-380px;right:-360px"></div>
      <div class="blob" style="width:600px;height:600px;bottom:200px;left:-330px"></div>
      <div class="cap">${esc(s.caption)}</div>
      ${s.sub ? `<div class="sub">${esc(s.sub)}</div>` : ''}
      <div class="frame"><div class="screen"><img src="data:image/png;base64,${b64}"></div></div>
    </body></html>`;
    await page.setContent(html);
    await page.waitForTimeout(150);
    const out = path.join(outDir, `${String(i).padStart(2, '0')}.jpg`);
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
    console.log('wrote', out);
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
