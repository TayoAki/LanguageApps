#!/usr/bin/env node
// Writes a public privacy policy page per app to docs/privacy/<app>.html.
// Host the docs/ folder (e.g. GitHub Pages) and use the URL in App Store Connect.
//   node scripts/make-privacy.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'privacy');
fs.mkdirSync(outDir, { recursive: true });

const apps = fs
  .readdirSync(path.join(root, 'apps'))
  .filter((d) => !d.startsWith('_') && fs.existsSync(path.join(root, 'apps', d, 'app.json')));

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

for (const dir of apps) {
  const appJson = JSON.parse(fs.readFileSync(path.join(root, 'apps', dir, 'app.json'), 'utf8'));
  const name = appJson.expo?.name ?? dir;
  const plugins = JSON.stringify(appJson.expo?.plugins ?? []);
  const camera = plugins.includes('expo-camera');
  const sections = [
    ['The short version', `${name} doesn’t collect, store or share any personal data. There’s no account, no ads, no analytics and no tracking.`],
    ['What stays on your device', 'Your progress (lessons, streak, XP, saved words, wins and settings) is saved only on your phone. Deleting the app deletes it. You can also erase it any time in Settings → Reset all progress.'],
    ['Notifications', 'If you turn on reminders, they are scheduled on your device. No server sends them, and you can turn them off in the app or in your phone’s settings.'],
    ['Audio', 'Pronunciation uses audio bundled with the app or your phone’s built-in text-to-speech. The app never records your voice.'],
    ...(camera ? [['Camera', 'Mirror practice shows your front camera live on screen so you can watch your own signing. Nothing is recorded, saved or sent anywhere.']] : []),
    ['Sharing', 'When you share a card, your phone’s share sheet sends it to the app you choose. We never see what you share.'],
    ['Children', `${name} is suitable for all ages and collects no data from anyone, including children.`],
    ['Changes', 'If this policy changes, we’ll update this page and the date below.'],
  ];
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)} privacy policy</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 17px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 680px; margin: 0 auto; padding: 32px 20px 64px; color: #1f1f24; background: #fff; }
  h1 { font-size: 28px; margin: 0 0 4px; }
  h2 { font-size: 19px; margin: 28px 0 6px; }
  p { margin: 0; }
  .muted { color: #6b6b75; font-size: 14px; }
  @media (prefers-color-scheme: dark) { body { color: #ececf1; background: #141418; } .muted { color: #9a9aa6; } }
</style>
</head>
<body>
<h1>${esc(name)} privacy policy</h1>
<p class="muted">Last updated: November 28, 2026</p>
${sections.map(([h, b]) => `<h2>${esc(h)}</h2>\n<p>${esc(b)}</p>`).join('\n')}
<h2>Contact</h2>
<p>Questions about privacy? Contact us through the app’s App Store page.</p>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, `${dir}.html`), html);
  console.log('wrote', path.relative(root, path.join(outDir, `${dir}.html`)), camera ? '(camera)' : '');
}
