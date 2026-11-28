#!/usr/bin/env node
// Pre-submission check for every app: Expo config, icons, privacy page, listing limits, screenshots.
//   node scripts/check-store-ready.mjs
// Prints ✅ / ⚠️ / ❌ per check and exits non-zero on any ❌.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apps = fs.readdirSync(path.join(root, 'apps')).filter((d) => !d.startsWith('_') && fs.existsSync(path.join(root, 'apps', d, 'app.json')));

function png(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), colorType: b[25] };
}

function jpeg(file) {
  const b = fs.readFileSync(file);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}

function listingSections(md) {
  const out = {};
  let key = null;
  for (const line of md.split('\n')) {
    const m = /^##\s+([^(]+?)\s*(\(|$)/.exec(line);
    if (m) {
      key = m[1].trim().toLowerCase();
      out[key] = '';
    } else if (key) out[key] += line + '\n';
  }
  for (const k of Object.keys(out)) out[k] = out[k].trim();
  return out;
}

let failed = false;
for (const dir of apps) {
  const base = path.join(root, 'apps', dir);
  const results = [];
  const ok = (msg) => results.push(['✅', msg]);
  const warn = (msg) => results.push(['⚠️ ', msg]);
  const bad = (msg) => {
    results.push(['❌', msg]);
    failed = true;
  };
  const e = JSON.parse(fs.readFileSync(path.join(base, 'app.json'), 'utf8')).expo;
  const plugins = e.plugins ?? [];
  const plugin = (name) => plugins.find((p) => (Array.isArray(p) ? p[0] : p) === name);
  const opts = (name) => {
    const p = plugin(name);
    return Array.isArray(p) ? p[1] ?? {} : {};
  };

  e.name && e.name.length <= 30 ? ok(`name "${e.name}"`) : bad('app name missing or over 30 chars');
  e.ios?.bundleIdentifier ? ok(`bundle id ${e.ios.bundleIdentifier}`) : bad('ios.bundleIdentifier missing');
  e.android?.package === e.ios?.bundleIdentifier ? ok('android package matches') : warn('android.package differs from bundle id');
  e.ios?.infoPlist?.ITSAppUsesNonExemptEncryption === false ? ok('export compliance (no non-exempt encryption)') : bad('ITSAppUsesNonExemptEncryption not set to false');
  e.ios?.privacyManifests ? ok('iOS privacy manifest') : warn('no ios.privacyManifests');
  e.ios?.supportsTablet === false ? ok('iPhone only (no iPad screenshots needed)') : warn('supportsTablet is not false: iPad screenshots required');
  plugin('expo-audio') && opts('expo-audio').enableBackgroundPlayback === false ? ok('no background audio mode') : bad('expo-audio must set enableBackgroundPlayback: false');
  const cam = plugin('expo-camera');
  if (cam) opts('expo-camera').cameraPermission ? ok('camera purpose string') : bad('expo-camera without cameraPermission');

  const icon = path.join(base, e.icon ?? './assets/icon.png');
  if (fs.existsSync(icon)) {
    const i = png(icon);
    i && i.w === 1024 && i.h === 1024 ? ok('icon 1024×1024') : bad(`icon size ${i?.w}×${i?.h}`);
    i && i.colorType !== 6 && i.colorType !== 4 ? ok('icon has no alpha channel') : bad('icon has an alpha channel (App Store rejects it)');
  } else bad('icon missing');
  const splash = opts('expo-splash-screen').image;
  splash && fs.existsSync(path.join(base, splash)) ? ok('splash image') : bad('splash image missing');
  for (const k of ['foregroundImage', 'backgroundImage', 'monochromeImage']) {
    const f = e.android?.adaptiveIcon?.[k];
    if (!f || !fs.existsSync(path.join(base, f))) bad(`android adaptive icon ${k} missing`);
  }

  const cfg = fs.readFileSync(path.join(base, 'src/config.ts'), 'utf8');
  fs.existsSync(path.join(root, 'docs/privacy', `${dir}.html`)) ? ok('privacy page in docs/privacy') : bad('privacy page missing (run scripts/make-privacy.mjs)');
  /supportEmail:\s*''/.test(cfg) ? warn('supportEmail is empty: set one before submitting') : ok('support email set');

  const listingFile = path.join(base, 'store/listing.md');
  if (fs.existsSync(listingFile)) {
    const s = listingSections(fs.readFileSync(listingFile, 'utf8'));
    const lim = { name: 30, subtitle: 30, 'promotional text': 170, description: 4000, keywords: 100 };
    for (const [k, max] of Object.entries(lim)) {
      // Single-line fields: the first paragraph is the value; anything after is a note.
      const v = k === 'description' ? s[k] : s[k]?.split(/\n\s*\n/)[0].trim();
      if (v === undefined) warn(`listing has no "${k}"`);
      else if (v.length > max) bad(`listing ${k} is ${v.length} chars (max ${max})`);
    }
    if (s.keywords && /,\s/.test(s.keywords.split(/\n\s*\n/)[0])) warn('keywords have spaces after commas');
    ok('store listing within limits');
  } else bad('store/listing.md missing');

  const shotsDir = path.join(base, 'store/screenshots');
  const shots = fs.existsSync(shotsDir) ? fs.readdirSync(shotsDir).filter((f) => /\.(jpe?g|png)$/i.test(f)) : [];
  if (shots.length >= 3) {
    const dims = shots.map((f) => (/\.png$/i.test(f) ? png(path.join(shotsDir, f)) : jpeg(path.join(shotsDir, f))));
    dims.every((d) => d && d.w === 1290 && d.h === 2796) ? ok(`${shots.length} App Store screenshots at 1290×2796`) : bad('screenshots are not 1290×2796');
  } else warn('fewer than 3 App Store screenshots (run scripts/store-pipeline.sh)');

  console.log(`\n${e.name} (${dir})`);
  for (const [s, m] of results) console.log(`  ${s} ${m}`);
}
process.exit(failed ? 1 : 0);
