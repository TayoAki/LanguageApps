#!/usr/bin/env node
/**
 * Renders an app's brand SVGs into every PNG Expo needs.
 *
 *   node scripts/render-icons.cjs apps/korean
 *
 * Reads from <app>/assets/brand/:
 *   icon.svg        full-bleed, opaque App Store icon (no transparency, no rounded corners: iOS rounds it)
 *   foreground.svg  Android adaptive icon foreground on transparent, artwork inside the central 66%
 *   background.svg  Android adaptive icon background (optional; falls back to brand.json "background")
 *   monochrome.svg  single-color white silhouette on transparent (Android themed icons)
 *   splash.svg      splash artwork on transparent (shown ~200px wide on the splash color)
 *   brand.json      { "background": "#RRGGBB", "splash": "#RRGGBB" }
 * Writes to <app>/assets/: icon.png, android-icon-foreground.png, android-icon-background.png,
 *   android-icon-monochrome.png, splash-icon.png, favicon.png
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

async function render(page, svgPath, size, outPath, { opaque = false, fallbackColor } = {}) {
  let html;
  if (svgPath && fs.existsSync(svgPath)) {
    const b64 = fs.readFileSync(svgPath).toString('base64');
    html = `<img src="data:image/svg+xml;base64,${b64}" style="width:${size}px;height:${size}px;display:block">`;
  } else if (fallbackColor) {
    html = `<div style="width:${size}px;height:${size}px;background:${fallbackColor}"></div>`;
  } else {
    throw new Error(`Missing ${svgPath}`);
  }
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${html}</body></html>`);
  await page.waitForTimeout(50);
  await page.screenshot({ path: outPath, omitBackground: !opaque, clip: { x: 0, y: 0, width: size, height: size } });
  console.log('wrote', path.relative(process.cwd(), outPath));
}

(async () => {
  const appDir = path.resolve(process.argv[2] || '.');
  const brand = path.join(appDir, 'assets', 'brand');
  const out = path.join(appDir, 'assets');
  const meta = fs.existsSync(path.join(brand, 'brand.json')) ? JSON.parse(fs.readFileSync(path.join(brand, 'brand.json'), 'utf8')) : {};
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  try {
    await render(page, path.join(brand, 'icon.svg'), 1024, path.join(out, 'icon.png'), { opaque: true });
    await render(page, path.join(brand, 'foreground.svg'), 1024, path.join(out, 'android-icon-foreground.png'));
    await render(page, path.join(brand, 'background.svg'), 1024, path.join(out, 'android-icon-background.png'), { opaque: true, fallbackColor: meta.background || '#FFFFFF' });
    await render(page, path.join(brand, 'monochrome.svg'), 1024, path.join(out, 'android-icon-monochrome.png'));
    await render(page, path.join(brand, 'splash.svg'), 1024, path.join(out, 'splash-icon.png'));
    await render(page, path.join(brand, 'icon.svg'), 48, path.join(out, 'favicon.png'), { opaque: true });
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
