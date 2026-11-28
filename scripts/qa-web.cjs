#!/usr/bin/env node
/**
 * Clicks through an app's web export and screenshots every main screen.
 *
 *   npx expo export --platform web --output-dir /tmp/dist   (inside apps/<app>)
 *   node scripts/qa-web.cjs /tmp/dist ./screenshots/<app> [--scale=2] [--viewport=430x932]
 *
 * Flow: welcome → onboarding → first lesson (answers every exercise) → lesson complete →
 * streak → home → practice → quests → profile → settings → share → unit guide.
 * Prints page errors; exits non-zero if the flow breaks.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const [distDir, outDir] = process.argv.slice(2);
const scale = Number((process.argv.find((a) => a.startsWith('--scale=')) || '--scale=1').split('=')[1]);
const [vw, vh] = (process.argv.find((a) => a.startsWith('--viewport=')) || '--viewport=390x844').split('=')[1].split('x').map(Number);
if (!distDir || !outDir) {
  console.error('usage: node scripts/qa-web.cjs <distDir> <outDir> [--scale=2]');
  process.exit(2);
}
fs.mkdirSync(outDir, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.css': 'text/css' };

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent((req.url || '/').split('?')[0]);
      let file = path.join(root, url);
      if (!file.startsWith(path.resolve(root))) file = path.join(root, 'index.html');
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const server = await serve(path.resolve(distDir));
  const port = server.address().port;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300));
  });
  let n = 0;
  const shot = async (name) => {
    n += 1;
    const file = path.join(outDir, `${String(n).padStart(2, '0')}-${name}.png`);
    await page.waitForTimeout(450);
    await page.screenshot({ path: file });
    console.log('shot', path.basename(file));
  };
  const tid = (id) => page.locator(`[data-testid="${id}"]:visible`).first();
  const has = async (sel) => (await page.locator(`${sel}:visible`).count()) > 0;
  const click = async (sel) => {
    await page.locator(`${sel}:visible`).first().click();
    await page.waitForTimeout(250);
  };

  try {
    await page.goto(`http://127.0.0.1:${port}/`);
    await tid('onboarding-start').waitFor({ timeout: 45000 });
    await shot('welcome');
    await tid('onboarding-start').click();

    await page.locator('[data-testid^="who-"]').first().waitFor();
    await shot('onboarding-who');
    await click('[data-testid^="who-"]');
    await tid('onboarding-continue').click();

    await tid('level-new').waitFor();
    await shot('onboarding-level');
    await tid('level-new').click();
    await tid('onboarding-continue').click();

    await page.locator('[data-testid^="goal-"]').first().waitFor();
    await shot('onboarding-goal');
    await tid('onboarding-continue').click();
    await page.waitForTimeout(300);
    await shot('onboarding-reminder');
    await tid('onboarding-continue').click();
    await page.waitForTimeout(300);
    await shot('onboarding-plan');
    await tid('onboarding-continue').click();

    // Lesson loop.
    const seen = new Set();
    let finished = false;
    for (let step = 0; step < 90; step++) {
      await page.waitForTimeout(350);
      if (await has('[data-testid="complete-continue"]')) {
        finished = true;
        break;
      }
      if (await has('[data-testid="feedback-continue"]')) {
        const correct = (await page.locator('[data-testid="feedback-continue"]').first().innerText()).length > 0;
        const key = 'feedback';
        if (!seen.has(key + correct)) {
          seen.add(key + correct);
          await shot('lesson-feedback');
        }
        await click('[data-testid="feedback-continue"]');
        continue;
      }
      if (await has('[data-testid="lesson-continue"]')) {
        if (!seen.has('intro')) {
          seen.add('intro');
          await shot('lesson-intro');
        }
        await click('[data-testid="lesson-continue"]');
        continue;
      }
      if (await has('[data-testid="lesson-said-it"]')) {
        if (!seen.has('speak')) {
          seen.add('speak');
          await shot('lesson-speak');
        }
        await click('[data-testid="lesson-said-it"]');
        continue;
      }
      if (await has('[data-testid^="match-l-"]')) {
        if (!seen.has('match')) {
          seen.add('match');
          await shot('lesson-match');
        }
        const count = await page.locator('[data-testid^="match-l-"]:visible').count();
        for (let i = 0; i < count; i++) {
          await click(`[data-testid="match-l-${i}"]`);
          await click(`[data-testid="match-r-${i}"]`);
        }
        await page.waitForTimeout(600);
        continue;
      }
      let kind = null;
      if (await has('[data-testid^="picture-"]')) kind = 'picture';
      else if (await has('[data-testid^="option-"]')) kind = 'option';
      else if (await has('[data-testid^="chip-"]')) kind = 'chip';
      else if (await has('[data-testid^="tile-"]')) kind = 'tile';
      if (kind) {
        const label = kind === 'option' ? ((await page.getByText('Tap what you hear').count()) ? 'listen' : 'choice') : kind;
        if (!seen.has(label)) {
          seen.add(label);
          await shot('lesson-' + label);
        }
        if (kind === 'tile') {
          await click('[data-testid="tile-0"]');
          if (await has('[data-testid="tile-1"]')) await click('[data-testid="tile-1"]');
        } else {
          await click(`[data-testid="${kind}-0"]`);
        }
        await click('[data-testid="lesson-check"]');
        continue;
      }
      // A language-specific (custom) exercise: tap its buttons one by one until Check
      // enables or the exercise finishes itself, then submit.
      if (await has('[data-testid="lesson-check"]')) {
        if (!seen.has('custom')) {
          seen.add('custom');
          await shot('lesson-custom');
        }
        const buttons = page.locator('[role="button"]:visible:not([aria-label="Leave lesson"]):not([data-testid^="lesson-"]):not([aria-label^="Play audio"])');
        const total = Math.min(await buttons.count(), 24);
        let progressed = false;
        for (let b = 0; b < total && !progressed; b++) {
          await buttons.nth(b).click({ timeout: 2000 }).catch(() => undefined);
          await page.waitForTimeout(200);
          if (await has('[data-testid="feedback-continue"]')) progressed = true;
          else if (await has('[data-testid="lesson-check"]:not([aria-disabled="true"])')) {
            await click('[data-testid="lesson-check"]');
            progressed = true;
          }
        }
        if (!progressed) {
          await shot('lesson-stuck');
          throw new Error('Could not answer a custom exercise');
        }
        continue;
      }
    }
    if (!finished) throw new Error('Lesson did not finish');
    await shot('lesson-complete');
    await tid('complete-continue').click();
    if (await tid('streak-continue').isVisible({ timeout: 4000 }).catch(() => false)) {
      await shot('streak-celebration');
      await tid('streak-continue').click();
    }
    await page.waitForTimeout(600);
    await shot('home');
    await page.mouse.move(195, 600);
    await page.mouse.wheel(0, 700);
    await shot('home-journey');
    await page.mouse.wheel(0, 900);
    await shot('home-journey-2');

    for (const tab of ['Practice', 'Quests', 'Profile']) {
      await page.locator(`[role="tab"][aria-label="${tab}"]:visible`).first().click();
      await shot('tab-' + tab.toLowerCase());
    }
    await page.locator('[aria-label="Settings"]:visible').first().click();
    await shot('settings');
    await page.locator('[aria-label="Back"]:visible').first().click();
    await page.waitForTimeout(300);
    await page.locator('text=Share my progress >> visible=true').first().click();
    await shot('share');
    await page.locator('[aria-label="Close"]:visible').first().click();
    await page.locator('[role="tab"][aria-label="Learn"]:visible').first().click();
    await page.waitForTimeout(300);
    await page.locator('[aria-label$=" guide"]:visible').first().click();
    await shot('unit-guide');
    console.log('QA flow complete');
  } catch (e) {
    console.error('QA FAILED:', e.message);
    await page.screenshot({ path: path.join(outDir, 'zz-failure.png') }).catch(() => undefined);
    process.exitCode = 1;
  } finally {
    if (errors.length) {
      console.log('--- page errors ---');
      for (const e of [...new Set(errors)].slice(0, 30)) console.log(e);
    }
    await browser.close();
    server.close();
  }
})();
