# Let's Go language apps

Six free, gamified language apps on one shared engine. Each is a separate App Store product with its own brand, mascot, course and practice tools:

| App | Language | Mascot | Language-specific tools | Folder |
|---|---|---|---|---|
| **Signpal** | American Sign Language | Mallow the bunny | Sign cards, fingerspelling reader, camera mirror, alphabet & your name | `apps/asl` |
| **Bora** | Brazilian Portuguese | Caju the capybara | "How Brazilians really say it" drills, Fala de verdade | `apps/portuguese` |
| **Tara** | Tagalog (with Taglish) | Bibo the tarsier | Make-it-polite (po/opo) drills, Verb builder | `apps/tagalog` |
| **Đi Thôi** | Southern Vietnamese | Mít the cat | Tone-pick drills, Tone gym, Hanoi variants | `apps/vietnamese` |
| **Yalla** | Spoken Levantine Arabic | Fustu the golden hamster | Script + Arabizi matching, Letter sounds | `apps/arabic` |
| **Gaja** | Korean | Bori the tiger cub | Hangul block builder, speech-level switch, Hangul lab | `apps/korean` |

**The wedge:** the fastest way to your first real conversation with your person (your Lola, your partner's family, your Deaf son), in the way they actually talk. Three minutes a day. No paywall, no ads, no account, no energy limits. Every lesson ends with a "use it today" mission, and real-life wins become shareable cards. Full spec: [`docs/PRODUCT.md`](docs/PRODUCT.md). Research: [`docs/research/`](docs/research/).

## Repo layout

```
packages/engine/        shared engine: onboarding, journey map, lesson player, 10 exercise types,
                        streaks + shields, quests, achievements, missions + wins, sharing, reminders,
                        settings, privacy. Pure logic in src/logic (unit-tested).
apps/<language>/        one Expo app per language
  src/course/           course content (plain data; reviewed by native speakers)
  src/brand.ts          colors, fonts, mascot voice copy
  src/Mascot.tsx        SVG mascot with 6 moods
  src/exercises, tools  language-specific exercises and practice tools
  assets/brand/*.svg    source art for icons and splash (rendered by scripts/render-icons.cjs)
  store/listing.md      App Store copy
docs/                   product spec, research, privacy policy pages, agent brief
scripts/                icon renderer, web QA click-through, privacy page generator
```

## Run an app

```bash
npm install
```

```bash
cd apps/korean && npx expo start
```

Scan the QR code with a development build or Expo Go, or press `w` to open it in the browser.

## Checks

```bash
npm test
```

```bash
npm run typecheck
```

`npm test` runs the engine's logic tests and validates every course: ids, answer indexes, missions and review references. To check one course, run `cd packages/engine && npx vitest run test/courses.test.ts -t korean`.

### Store readiness

```bash
node scripts/check-store-ready.mjs
```

This checks every app against the App Store and Play basics: bundle ids, export compliance, privacy manifest, no background audio, camera purpose string, a 1024² icon with no alpha channel, adaptive icons, splash, privacy page, listing length limits and 1290×2796 screenshots.

### Visual QA in the browser

```bash
cd apps/korean && npx expo export --platform web --output-dir /tmp/korean-web
```

```bash
node scripts/qa-web.cjs /tmp/korean-web screenshots/korean --scale=2
```

This clicks through onboarding, a full lesson (every exercise type), lesson complete, streak, home, practice, quests, profile, settings, share and the unit guide. It saves a screenshot of each and prints any runtime errors.

To export, run QA, capture hi-res screens and compose App Store screenshots in one step (captions come from `store/screenshots.json`), run:

```bash
scripts/store-pipeline.sh korean
```

## Ship to the App Store and Google Play

Each app is its own EAS project.

```bash
npm install -g eas-cli
```

```bash
eas login
```

```bash
cd apps/korean && eas init
```

```bash
eas build --platform ios --profile production
```

```bash
eas submit --platform ios
```

Before you submit:

- [ ] **Native-speaker review** of the course (a Deaf ASL teacher for the ASL app). Content was drafted carefully but has not been reviewed by people yet.
- [ ] Set `links.supportEmail` (and optionally `links.appStoreUrl`) in `src/config.ts`.
- [ ] Host `docs/privacy/<app>.html` (e.g. GitHub Pages on `/docs`) and set `links.privacyUrl`. Regenerate the pages with `node scripts/make-privacy.mjs`.
- [ ] App Store Connect: App Privacy = **Data Not Collected**; age rating 4+; copy from `store/listing.md`.
- [ ] Screenshots: 6.9" and 6.5" iPhone (`supportsTablet` is false, so no iPad screenshots are needed).
- [ ] Optional: record native-speaker audio and add it to `audio` in `src/config.ts` (keyed by the exact text). Until then the phone's text-to-speech voice is used. iOS has no Filipino voice, so the Tagalog app shows audio only on Android.

What already meets App Store rules: no login, no purchases, no tracking, local-only data, a privacy policy in the app, permission pre-prompts, `ITSAppUsesNonExemptEncryption=false`, privacy manifest, no unused background modes, the camera only in the ASL app (with a purpose string), and real content in every app.

## Add another language

1. Copy an app folder (e.g. `apps/korean`) to `apps/<new>`. Rename the package, slug, bundle id and app name.
2. Replace `src/course`, `src/brand.ts`, `src/Mascot.tsx` and `assets/brand/*.svg`.
3. `node scripts/render-icons.cjs apps/<new>`, then `npm install` at the root.

The engine contract is [`packages/engine/src/types.ts`](packages/engine/src/types.ts); [`docs/AGENT_BRIEF.md`](docs/AGENT_BRIEF.md) explains it step by step.
