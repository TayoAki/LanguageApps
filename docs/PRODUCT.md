# Product spec: six free "let's go" language apps

## The wedge

**The fastest way to your first real conversation with your person, in the way they actually talk.**

Each app does one thing faster than anything else on the store: it gets you to say (or sign) something real to the person you're learning for (your Lola, your partner's mom, your Deaf son, your Korean friends), in the variety they actually use. It does this in about 3 minutes a day, with no paywall, no energy meter and no account.

Why this wedge (full evidence in `docs/research/`):

- **People learn for one specific person.** Heritage learners make up nearly all Tagalog, Vietnamese and Arabic learners ("99 percent", per a UCLA Tagalog instructor). Portuguese learners are mostly partners and in-laws. ASL learners have "a deaf son", "my deaf dad", deaf customers.
- **Big apps teach the wrong variety, or nothing.** Duolingo Vietnamese is Northern only, and heritage families are mostly Southern. Duolingo Arabic is Modern Standard Arabic only. Duolingo has no Tagalog course and no ASL course, and people keep asking for ASL in its reviews.
- **Long streaks don't mean you can talk:** "Was using Duolingo for over 700 days straight, felt like I retained nothing."
- **Usage limits drive the most complaints,** in our sample at least: energy, hearts, keys, paywalls at install. ASL competitors gate content early (about 60 paywall, trial or cap complaints across 200 recent reviews).
- **No app helps you share the real win** ("my Deaf friend understood me"). Learners share family pride, not streak numbers.

## What makes it habit-forming (and kind)

| Loop | How it works | Research rule it follows |
|---|---|---|
| **Use it today** | Every lesson ends with a mission: one phrase to use with your person today. The next day the app asks "Did you try it?" | Real conversation beats streak numbers |
| **Win cards** | A "yes" logs a real-world win with a reaction (or your own words) and makes a shareable card | Share family pride; let learners write their own win cards |
| **Streak + shields** | Daily streak. Practicing 7 days in a row, or finishing a unit, earns a shield that covers a missed day (max 2). Never sold. | No guilt; no paying to protect a streak |
| **Days this week** | "4 of 7 days this week" shows next to the streak | Count days in a window, not only unbroken runs |
| **Daily goal ring + 3 quests + chest** | Small daily targets; quests rotate (one is sometimes "share a phrase") | Small, finishable goals |
| **One kind reminder** | One notification at the time the learner picks (morning, lunch or evening only). Copy is in the mascot's voice. No reminder once today's lesson is done. | No night-time nags, no sales pushes |
| **No limits** | No hearts, energy, keys, timers or leagues. Mistakes come back at the end for one more try. | The #1 complaint in reviews |

## What makes it shareable

1. **Win card:** "I said *Kumain ka na po?* to Lola today 😍"
2. **"Guess what this means?" phrase card:** the meaning is printed upside down at the bottom, puzzle style.
3. **"I can now…" lesson card:** "I can now order coffee like a local in Brazil ☕"
4. **Streak milestone card:** carries a first-person line from the learner's reason: "Day 30 of learning Tagalog to talk with Lola"
5. **Invite:** "Learn with me", shared as plain text with the store link.

Sharing is one tap from: the lesson-complete screen, any answer sheet, the phrase of the day, streak milestones, wins and the profile.

## Final flow list (built)

Mobbin references for each flow are in `docs/research/mobbin-flows.md`.

1. **Welcome:** greetings in the language, mascot, the variety taught ("Southern Vietnamese, Saigon"), "Free. No ads. No account."
2. **Onboarding:** who are you learning for? → how much do you know (new / I understand but can't speak / some words / conversational) → start point (from the start, or find my level) → daily goal → reminder time with a live preview and a pre-prompt before the OS permission → plan summary → first lesson. About 60 seconds; no sign-up.
3. **Placement check ("find my level"):** 2 questions per unit, opens every unit passed.
4. **Home / journey map:** streak, shields, daily ring; "Up next" one-tap card; mission check-in card; phrase of the day; units as stops on a journey, lessons as passport stamps; unit guidebook; jump-ahead check on locked units.
5. **Lesson player:** intro card, picture choice, meaning choice, reverse choice, listening, word tiles, match pairs, fill in the blank, dialogue, say/sign it yourself, plus language-specific exercises. Feedback sheet with audio, tip, share. Combo counter. Mistakes retried at the end. Exit confirmation.
6. **Lesson complete:** XP, accuracy and time, "I can now…", today's mission, daily goal, quest and achievement unlocks, share.
7. **Streak:** celebration (milestones, shields earned or used, a fresh start after a break), week dots, next milestone, month calendar, share.
8. **Mission check-in → win:** "Did you try it?" → reaction or your own words → win card → share. A wins journal lives on the profile.
9. **Practice:** spaced review of due and weak words, the app's own practice tools (e.g. Hangul lab, tone gym, mirror mode), phrasebook, find my level.
10. **Quests:** 3 daily quests with progress, a chest when all are done, reset countdown, achievements grid.
11. **Profile:** stat tiles, weekly XP, streak calendar, wins, share progress, invite a friend.
12. **Settings:** daily goal, reminder, romanization, autoplay, sounds, haptics, reset progress; privacy, support, rate, credits, version.
13. **Privacy policy:** in the app, plus public HTML in `docs/privacy/`.

## App Store minimums (checked)

- No account and no data collected. Everything lives on the device (App Privacy label: **Data Not Collected**).
- No purchases, ads, tracking or third-party analytics.
- Privacy policy in the app and at a public URL; support contact in Settings.
- Permissions only in context: notifications after a pre-prompt; camera only in the ASL app's mirror mode, with a purpose string.
- `ITSAppUsesNonExemptEncryption = false`; iOS privacy manifest; no background audio mode.
- Real content in every app (6 units, 24+ lessons, about 120+ phrases), no placeholders and no "coming soon".
- Each app has its own mascot, palette, font, practice tools and course, so they are distinct products (Guideline 4.3).

## Before submitting (human steps)

- **Native-speaker review of every course,** and a Deaf ASL teacher's review of the ASL app. This is non-negotiable; the research says one wrong sign loses the learner.
- Record native-speaker audio and drop it into each app's `audio` map. Until then, the apps use the phone's text-to-speech voice. iOS has no Filipino voice, so Tagalog plays audio only on Android or once recordings are added.
- Set `supportEmail` and the privacy URL, create the App Store Connect records and capture screenshots.
