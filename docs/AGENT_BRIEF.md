# Language app team brief

You own **one app** in this monorepo. A lead engineer owns the shared engine (`packages/engine`) and is finishing its screens while you work. Read `docs/PRODUCT.md` (wedge, loops, flows) first. Your app's research is in `docs/research/`.

## Hard rules

- Only create or edit files inside **your** `apps/<your-app>/` folder. Never edit `packages/engine`, other apps, root files or `scripts/`. If you need an engine change, put it in your final report.
- **No `npm install`, and no git commands that change state** (no add, commit, stash, checkout or reset). The lead commits. Every dependency is already installed: see your `package.json`.
- Don't run `expo start`, `expo export` or Metro; the lead does device and web QA. Use the fast checks below.
- **Content accuracy beats volume.** Only write language you are highly confident is correct, natural and current. Prefer common, high-frequency phrases. If you're unsure about a word, leave it out. A native speaker (or, for ASL, a Deaf teacher) will review before launch. Make that review easy: keep content in plain data files.
- Original brand only. Don't imitate any existing app's name, mascot, colors or look (no green owls).
- No AI-generated images. Mascots and icons are hand-built SVG shapes.

## Engine contract

The full contract is `packages/engine/src/types.ts`; read it carefully. In short:

- `Course` → `Unit[]` → `Lesson[]` → `Item[]` (word, phrase or sign) + optional hand-written `Exercise[]`, plus a `mission`.
- The engine **generates** most exercises from items: intro card, picture choice (needs `emoji`), meaning choice, reverse choice, listening, word tiles (multi-word items), match pairs, and say/sign it yourself. **You add** the exercises that teach real usage: `dialogue` (a short real-life exchange with one blank; strongly encouraged, about one per lesson from unit 2 on), `fill`, `choice` (e.g. "Which one is polite to Lola?"), `build`, `custom` (your language-specific exercise).
- `mission` on most lessons: one phrase to use **today** with the learner's person. `prompt` uses `{person}` (filled from the chosen motivation's `person`, e.g. "your Lola"), e.g. `"Ask {person} if they've eaten yet."`
- `variants` on items: other regional words, accents or gendered forms, shown as "Also heard".
- Distinct meanings matter: generated multiple choice picks distractors by meaning, so two items must not share the same English meaning. Disambiguate: "Hello (polite)" vs "Hi (casual)".
- `note` (≤140 chars): the cultural or usage tip that makes the app feel like a friend who knows the family.
- `register`: `casual` | `polite` | `formal` | `slang`.
- `say`: text sent to text-to-speech when it differs from `text`.
- `tokens`: word tiles; set them when spaces don't give sensible tiles.

## Files you deliver (in `apps/<app>/`)

```
App.tsx                  import { EngineApp } from '@langapps/engine'; import { config } from './src/config';
                         export default function App() { return <EngineApp config={config} />; }
app.json                 Expo config (template below)
src/course/index.ts      export const course: Course = {...}  ← PURE DATA, only `import type` from '@langapps/engine'
src/course/unit1.ts …    one file per unit (pure data, `export const unit1: Unit = {...}`)
src/brand.ts             export const theme: ThemeInput; export const copy: CopyConfig
src/Mascot.tsx           export function Mascot({ mood = 'happy', size = 120 }: MascotProps) — react-native-svg, all 6 moods
src/config.ts            export const config: AppConfig (see example)
src/exercises/*.tsx      your custom exercise components (CustomExerciseProps)
src/tools/*.tsx          your Practice-tab tools (PracticeToolProps)
assets/brand/            icon.svg, foreground.svg, monochrome.svg, splash.svg, brand.json → then render PNGs
store/listing.md         App Store copy (see below)
```

### Course size

6 units × 4–5 lessons. Each lesson has 4–6 items, 1–3 hand-written exercises and usually a mission. Every unit has `guide.intro` plus 2–4 `tips`, with examples. Units are **stops on a journey** (`place`, e.g. "Lola's kitchen", "Hongdae, Seoul") with their own `emoji` and `color` (#RRGGBB, harmonious with your palette, readable white text on top). Unit 1 lesson 1 must be a quick win: greetings the learner can use tonight.

### `src/config.ts` example

```ts
import { Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import type { AppConfig } from '@langapps/engine';
import { course } from './course';
import { copy, theme } from './brand';
import { Mascot } from './Mascot';

export const config: AppConfig = {
  appName: 'Gaja',
  tagline: 'Korean you’ll actually use',
  fontAssets: { Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold },
  course,
  theme, // theme.fonts = { regular: 'Fredoka_400Regular', medium: 'Fredoka_500Medium', bold: 'Fredoka_600SemiBold', heavy: 'Fredoka_700Bold' }
  Mascot,
  copy,
  links: { privacyUrl: 'https://tayoaki.github.io/LanguageApps/privacy/<app>.html', supportEmail: '' },
  customExercises: { /* 'hangul-block': HangulBlock */ },
  practiceTools: [ /* { id, title, subtitle, emoji, component } */ ],
  credits: ['Fredoka typeface by Milena Brandão, SIL Open Font License 1.1'],
};
```

Check which font weights your `@expo-google-fonts/<font>` package exports (`ls node_modules/@expo-google-fonts/<font>`). Use family names exactly as exported.

### Building blocks for custom exercises and tools

Import from `@langapps/engine`: `useApp`, `useTheme`, `speak`, `canSpeak`, `sfx`, `haptic`, `Txt`, `Button`, `Card`, `Chip`, `IconButton`, `Row`, `Spacer`, `ProgressBar`, `PopIn`, `FadeUp`, `Shake`, `Confetti`, `SpeakerButton`, `TargetText`, `OptionCard`, `Tile`, `MascotBubble`, `TipBox`, `shade`, `withAlpha`. The engine index lands while you work. If an export is missing when you typecheck, write the rest first and check again later.

- **Custom exercise** (`CustomExerciseProps`): render your UI; call `setCheck(() => ({ correct, answer }))` once the learner has an answer ready (the engine shows Check), or `complete({ correct })` for self-finishing games. Grading, feedback, sounds and retries are handled for you.
- **Practice tool** (`PracticeToolProps`): a full-screen mini-game or drill. Include a close button that calls `onClose`, and call `onFinish(xp)` (5–15 XP) at the end. The engine wraps it in a safe-area screen with your theme background.

### Mascot

An original animal or character in simple geometric SVG: circles, ellipses and rounded paths, 2–4 brand colors plus white and near-black. It must read clearly at 40px and at 200px. It needs 6 moods: `happy` (default smile), `cheer` (big smile, raised arms or paws, sparkles), `think` (tilted, eyes up, a paw to the chin or a small "?"), `sad` (gentle and supportive, never pitiful), `wave` (one paw up), `sleep` (eyes closed, "z"). `size` scales everything (use a `viewBox`). No text inside the SVG. Use only `react-native-svg` elements (Svg, G, Path, Circle, Ellipse, Rect, Line, Polygon, Defs, LinearGradient, Stop).

### Brand and icons

Write `assets/brand/`:

- `icon.svg`: 1024 square, full-bleed brand background, mascot face large and centered. **No text**, no transparency, no pre-rounded corners.
- `foreground.svg`: the same mascot on transparent, inside the central ~60%.
- `monochrome.svg`: a white silhouette on transparent.
- `splash.svg`: the mascot on transparent.
- `brand.json`: `{ "background": "<icon bg color>", "splash": "<splash bg color>" }`.

Then run `node scripts/render-icons.cjs apps/<app>` from the repo root and look at `assets/icon.png` with the Read tool to check it.

### `app.json` template (fill in the angle brackets)

```json
{
  "expo": {
    "name": "<App name>",
    "slug": "<slug from package.json scaffold>",
    "version": "1.0.0",
    "scheme": "<lowercase app id>",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "backgroundColor": "<theme background>",
    "ios": {
      "bundleIdentifier": "<given below>",
      "buildNumber": "1",
      "supportsTablet": false,
      "infoPlist": { "ITSAppUsesNonExemptEncryption": false },
      "privacyManifests": {
        "NSPrivacyAccessedAPITypes": [
          { "NSPrivacyAccessedAPIType": "NSPrivacyAccessedAPICategoryUserDefaults", "NSPrivacyAccessedAPITypeReasons": ["CA92.1"] }
        ]
      }
    },
    "android": {
      "package": "<same as bundleIdentifier>",
      "versionCode": 1,
      "adaptiveIcon": {
        "backgroundColor": "<icon bg>",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": { "favicon": "./assets/favicon.png", "bundler": "metro" },
    "plugins": [
      ["expo-splash-screen", { "image": "./assets/splash-icon.png", "imageWidth": 200, "resizeMode": "contain", "backgroundColor": "<splash bg>" }],
      "expo-font",
      ["expo-audio", { "recordAudioAndroid": false, "enableBackgroundPlayback": false }],
      ["expo-notifications", { "color": "<primary>" }]
    ]
  }
}
```

Keep `"enableBackgroundPlayback": false`: Apple rejects an unused background-audio mode.

### `store/listing.md`

Include:

- Name (≤30 chars) and subtitle (≤30).
- Promotional text (≤170) and description (≤4000, plain and benefit-first: lead with the wedge, mention free with no ads, no account and no energy limits).
- Keywords (≤100 chars, comma-separated, no spaces after commas).
- Primary and secondary category.
- Age rating answers (none, so 4+).
- App Privacy answer ("Data Not Collected").
- 5 screenshot captions (≤ 6 words each).
- Review notes for Apple ("No login required. All content is free.").

## Fast checks (run from the repo root)

- Content: `cd packages/engine && npx vitest run test/courses.test.ts -t <app>` must pass with zero problems.
- Types: `npx tsc --noEmit -p apps/<app>`. If the only errors are inside `packages/engine`, ignore them and mention it in your report.
- Icons: `node scripts/render-icons.cjs apps/<app>`, then view the PNGs.

## Your final report (keep it under 400 words)

- What you built (unit list, item and lesson counts, custom exercises and tools).
- Confidence notes: any content a native speaker should look at first.
- Engine changes you'd like.
- Check results.
