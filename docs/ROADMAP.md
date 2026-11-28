# Roadmap: closing the gaps, and how each app rates against the market

November 28, 2026. Market numbers are from Apple's public App Store search API (US store), pulled today. Ratings are star averages; counts are total ratings, which is the best public proxy for an app's size.

This plan answers three questions for each of the six apps:

1. How do we close the gaps the competitor comparison found?
2. Where does AI help, and where does it hurt?
3. How does each app score against its market today, and after the plan?

## Three decisions first

### 1. Audio: yes to ElevenLabs, with the right voices

ElevenLabs covers all five spoken languages. Its newest models (Eleven v4, 90+ languages; Eleven v3, 70+) list Vietnamese, Filipino, Arabic, Korean and Portuguese. The older Multilingual v2 model has no Vietnamese, so use v4 or v3.

The catch is **accent**. ElevenLabs documents no accent or dialect setting: Arabic is just "Arabic" and Portuguese just "Portuguese". The accent comes from the voice you choose. So:

| App | Voice source | Why |
|---|---|---|
| Đi Thôi | Professional voice clone of a Saigon native | The course is Southern; a generic Vietnamese voice will usually sound Northern, the exact problem learners complain about |
| Yalla | Professional voice clone of a Levantine native | Generic Arabic voices read with a standard accent; Levantine is the point of the app |
| Tara | Professional voice clone of a Manila Tagalog speaker comfortable with Taglish | Today Tara is silent on iPhone (iOS has no Filipino voice), and po/opo and Taglish must sound natural |
| Bora | Voice Library: one female and one male Brazilian voice | Standard Brazilian voices are widely available; test them on a native first |
| Gaja | Voice Library: several Seoul voices of different ages | The speech-level drills need a grandparent, a boss and a friend to sound different |

How much audio this is (every item, variant, dialogue line and guide example):

| App | Clips | Characters | Cost at API list price, 3 takes each |
|---|---|---|---|
| Bora | 241 | 3,729 | about $0.90 |
| Tara | 287 | 4,323 | about $1.05 |
| Đi Thôi | 254 | 3,399 | about $0.80 |
| Yalla | 205 | 1,666 | about $0.40 |
| Gaja | 225 | 1,595 | about $0.40 |
| Signpal (spoken English for hearing families) | 186 | 1,716 | about $0.40 |

API list price is $0.08 per 1,000 characters for Eleven v4, v3 and Multilingual v2. The money goes to the subscription and the people, not the audio:

- **Plan:** a commercial license starts at Starter ($6/month); professional voice cloning starts at Creator ($22/month); Scale ($299/month) includes three professional clones at once. These are the prices on ElevenLabs' page today, during a Black Friday offer that ends December 1, so check them again.
- **Voice talent:** each clone needs a paid recording session with written consent for AI use of their voice. ElevenLabs' cloning page states how much clean audio it needs.
- **Native listen-through:** every generated clip gets one pass by a native speaker, who flags wrong tones, stress or vowel marks before it ships.

Be open about it. In the research, a Duolingo reviewer asked apps to "say where they're from and if you're using AI", and a LingoDeer reviewer praised "human voices and content over AI slop". Credit the voice in Settings ("AI voice made from recordings of Linh, from Saigon, with her permission"). Keep the phone's voice as a fallback; the engine already does that.

### 2. "Real people on screen" for ASL: record Deaf signers, don't generate them

AI-generated images would hurt Signpal more than help it:

- **Signs are movement.** A still image can't show the path, speed, repetition or facial grammar that changes a sign's meaning.
- **Hands are where image models fail,** and in ASL one bent finger or a turned palm is a different sign, or no sign at all.
- **This audience punishes it.** Recent reviews: "i love this app sm but it needs to stop with the ai art" (ASL Bloom); "the lazy use of AI for your mascot is revolting" (Ziggy). Deaf researchers report deep skepticism of AI signing ([Northeastern survey, March 2026](https://news.northeastern.edu/2026/03/19/sign-language-technology-skepticism/); [CHI 2026 paper](https://www.arxiv.org/pdf/2602.10235)). Deaf viewers struggled to understand the AI signing avatars on Chinese TV ([The Register](https://www.theregister.com/2025/07/10/china_ai_sign_language_translation/)).
- **Trust is the product.** The leader, Lingvano (4.88 stars, 122,482 ratings), is praised for being "made by deaf creators".

Do this instead:

- Pay **two or three Deaf signers** to record about 200 short clips: the 126 signs, the 26 letters and the signed dialogues. A phone is enough: front-facing, plain background, natural speed. The app can play them slowed down. More than one signer answers the complaint that "most of the things that are being signed are by the same people".
- Have a **Deaf ASL teacher review** every clip and every written description.
- **Credit the signers by name** in the app and the store listing.

AI still helps Signpal in one place: **spoken English audio** for hearing family members. A Lingvano reviewer's daughter got confused because the signs weren't said out loud.

Where AI images do fit: **scene art in the five spoken-language apps**, meaning unit banners and dialogue characters (Lola's kitchen, a Hongdae café, Teta's living room), in one art-directed style per app, plus marketing art. Keep AI art out of Signpal entirely. OpenAI image generation is already connected in this environment, so samples are quick to make.

### 3. Launch order: lead where the market is empty

1. **Tara (Tagalog):** Duolingo has no Tagalog course. The competitors are multi-language apps (Drops, Mango, Pimsleur, Rosetta Stone, Ling) or tiny ones (Tahanan, 401 ratings).
2. **Yalla (Levantine Arabic):** Duolingo teaches Modern Standard Arabic. The main dialect competitor, Mango, is subscription-based.
3. **Đi Thôi (Southern Vietnamese):** Duolingo teaches Northern Vietnamese. The Southern specialists have 19 and 26 ratings.
4. **Signpal (ASL):** a big market (Lingvano has 122,482 ratings), but launch only once the Deaf-signer video is in.
5. **Bora (Brazilian Portuguese)** and 6. **Gaja (Korean):** the most crowded markets, with Duolingo, Babbel and Falou in one, and Duolingo, Teuida, Bunpo and Cake in the other. Launch them on the family angle once the first four prove it.

Staggering launches also lowers the risk that Apple treats six similar apps as spam (Guideline 4.3).

## Market scorecard

Each app and its two strongest competitors are scored 1–5 on eight factors. The scores are my assessment from the Mobbin comparison, the research and the App Store data. The weights favor what this product is about: the right variety for families and free access count as much as content depth and audio.

| App | Today | After this plan | Market leaders (same scale) |
|---|---|---|---|
| Signpal (ASL) | 2.90 | **4.00** | Lingvano 3.80; ASL Bloom 3.25 |
| Bora (Brazilian Portuguese) | 3.10 | **4.05** | Duolingo 4.20; Babbel 3.85 |
| Tara (Tagalog) | 2.95 | **4.05** | Drops 2.80; Ling 2.70 |
| Đi Thôi (Southern Vietnamese) | 3.20 | **4.05** | Duolingo 3.60; LingoDeer 2.90 |
| Yalla (Levantine Arabic) | 3.20 | **4.05** | Duolingo (MSA) 3.75; Mango (Levantine) 3.30 |
| Gaja (Korean) | 3.20 | **3.90** | Duolingo 4.20; Teuida 3.95 |

How to read it:

- **Today, every app trails its leader** except Tara, which already edges Drops and Ling because they don't teach the Tagalog families actually speak. The drag is the same in all six: unreviewed content and phone-voice (or no) audio.
- **After the plan, four apps lead their markets on this scale:** Signpal, Tara, Đi Thôi and Yalla. Their competitors are paywalled or teach the wrong variety.
- **Bora and Gaja stay behind Duolingo even after the plan,** because Duolingo's depth and polish are hard to match. They compete on the family niche, the free access and the variety, not head-on.

## Shared work (engine and tooling)

These help every app, so build them once:

1. **Audio pipeline** (`scripts/generate-audio.mjs`). Collect every speakable string per course (items, variants, dialogue lines, guide examples, tool data). Generate with ElevenLabs, using a second voice for dialogue partners. Write `apps/<app>/assets/audio/*.mp3` plus the `audio` map the engine already reads. Re-run it when content changes.
2. **Review export** (`scripts/export-review.mjs`). Export one sheet per app for native reviewers, with text, romanization, meaning, note and audio file. The reviewers' fixes go back into the course files.
3. **Typed answers.** A new exercise type for the Latin-script courses (Bora, Tara, Đi Thôi) that forgives missing accents. This is Babbel's biggest advantage over us.
4. **Alphabet grids** for Hangul and Arabic letters, showing what you can read so far.
5. **More content:** 6 → 10 units per app (about 18 more lessons each), with the same validation tests.
6. **Optional speaking check** (later): on-device and private, and it never blocks progress. The research warns against unfair speech scoring.
7. **Real-device QA:** EAS internal builds on an iPhone and an Android phone for each app, before any store submission.

## Per-app plans

### Signpal (ASL)

**Market:**

- [Lingvano](https://apps.apple.com/us/app/lingvano-learn-sign-language/id1547252782) 4.88 (122,482 ratings): Deaf-made video, subscription after the first chapters.
- [ASL Bloom](https://apps.apple.com/us/app/asl-bloom-sign-language/id1631587710) 4.89 (39,080): daily caps, AI-art complaints.
- [Pocket Sign](https://apps.apple.com/us/app/asl-sign-language-pocket-sign/id1519636809) 4.81 (39,942).
- [Ziggy](https://apps.apple.com/us/app/ziggy-learn-asl-sign-language/id6781227577) 4.78 (7,418).

Duolingo has no ASL course.

| Factor (weight) | Signpal today | Signpal after plan | Lingvano | ASL Bloom |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 5 | 4 |
| Audio & video (15%) | 1 | 4 | 5 | 4 |
| Right variety for families (15%) | 4 | 4 | 4 | 3 |
| Speaking / production (10%) | 3 | 4 | 2 | 2 |
| Habit design (10%) | 4 | 4 | 3 | 3 |
| Free, no limits (15%) | 5 | 5 | 2 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 5 | 4 |
| Polish & social (10%) | 3 | 4 | 4 | 4 |
| **Weighted score** | **2.90** | **4.00** | **3.80** | **3.25** |

**Close the gaps:**

- **Video:** Deaf-signer clips (above), played in the sign card with a slow-motion button and beside the camera in Mirror mode.
- **Audio:** spoken English for every sign, for hearing family members.
- **Content:** units 7–10 (school and work, health and feelings, plans and time, Deaf events).
- **Before launch:** Deaf teacher sign-off, signer credits, and store copy that names the Deaf signers.

### Bora (Brazilian Portuguese)

**Market:**

- [Duolingo](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) 4.72 (5,638,451).
- [Babbel](https://apps.apple.com/us/app/babbel-language-learning/id829587759) 4.72 (759,069).
- [Memrise](https://apps.apple.com/us/app/memrise-language-learning-app/id635966718) 4.78 (217,875).
- [Busuu](https://apps.apple.com/us/app/busuu-language-learning-app/id379968583) 4.71 (101,710).
- [Falou](https://apps.apple.com/us/app/falou-fast-language-learning/id1460579936) 4.76 (99,809).
- [Pimsleur](https://apps.apple.com/us/app/pimsleur-language-learning/id1405735469) 4.74 (31,090).

Apps that only teach Brazilian Portuguese have a few hundred ratings or fewer.

| Factor (weight) | Bora today | Bora after plan | Duolingo | Babbel |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 5 | 5 |
| Audio & video (15%) | 2 | 4 | 5 | 5 |
| Right variety for families (15%) | 5 | 5 | 3 | 3 |
| Speaking / production (10%) | 2 | 3 | 4 | 4 |
| Habit design (10%) | 4 | 4 | 5 | 3 |
| Free, no limits (15%) | 5 | 5 | 3 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 4 | 5 |
| Polish & social (10%) | 3 | 4 | 5 | 4 |
| **Weighted score** | **3.10** | **4.05** | **4.20** | **3.85** |

**Close the gaps:**

- **Audio:** two Brazilian Voice Library voices, so dialogues have two people.
- **Production:** typed answers for dialogues from unit 2 on.
- **Content:** units 7–10 (a wedding, the in-laws' house for a week, football and music, a trip north).
- **Position:** don't fight Duolingo on breadth. Own "Portuguese for your partner's family" in the store listing and keywords.

### Tara (Tagalog)

**Market:** Duolingo has no Tagalog course. The apps that do teach it:

- [Rosetta Stone Classic](https://apps.apple.com/us/app/rosetta-stone-classic-2024/id435588892) 4.76 (238,907, all languages).
- [Drops](https://apps.apple.com/us/app/drops-language-learning-games/id939540371) 4.71 (71,783).
- [Mango](https://apps.apple.com/us/app/mango-languages-learning/id443516516) 4.83 (44,363).
- [Pimsleur](https://apps.apple.com/us/app/pimsleur-language-learning/id1405735469) 4.74 (31,090).
- [Ling](https://apps.apple.com/us/app/ling-learn-languages-easily/id1403783779) 4.65 (17,297).
- [Tahanan](https://apps.apple.com/us/app/tahanan-filipino-languages/id6757313850) 4.78 (401, updated this month).
- [Learn Tagalog Fast!](https://apps.apple.com/us/app/learn-tagalog-fast/id1529712150) 4.67 (144, Taglish, subscription).

| Factor (weight) | Tara today | Tara after plan | Drops | Ling |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 2 | 3 |
| Audio & video (15%) | 1 | 4 | 4 | 3 |
| Right variety for families (15%) | 5 | 5 | 2 | 2 |
| Speaking / production (10%) | 2 | 3 | 1 | 3 |
| Habit design (10%) | 4 | 4 | 3 | 3 |
| Free, no limits (15%) | 5 | 5 | 2 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 4 | 3 |
| Polish & social (10%) | 3 | 4 | 5 | 3 |
| **Weighted score** | **2.95** | **4.05** | **2.80** | **2.70** |

**Close the gaps:**

- **Audio first.** This is the biggest gap of the six. Clone a Manila Tagalog voice and test ElevenLabs' Filipino model on Taglish lines before generating everything.
- **Production:** typed answers, plus "Make it polite" drills with audio of both versions.
- **Content:** units 7–10 (fiesta and church, a balikbayan box, school and work, taking care of Lola).
- **Launch first.** It is the emptiest market with the clearest gap.

### Đi Thôi (Southern Vietnamese)

**Market:**

- [Duolingo](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) (Northern Vietnamese).
- [LingoDeer](https://apps.apple.com/us/app/lingodeer-learn-languages/id1261193709) 4.74 (28,217).
- [Ling](https://apps.apple.com/us/app/ling-learn-languages-easily/id1403783779) 4.65 (17,297).
- Southern specialists are tiny and subscription-based: [Learn Vietnamese: Saigon](https://apps.apple.com/us/app/learn-vietnamese-saigon/id6760660442) 4.63 (19 ratings) and [VietBuddy](https://apps.apple.com/us/app/vietbuddy-learn-vietnamese/id6796837982) 4.27 (26).

| Factor (weight) | Đi Thôi today | Đi Thôi after plan | Duolingo | LingoDeer |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 4 | 3 |
| Audio & video (15%) | 2 | 4 | 4 | 4 |
| Right variety for families (15%) | 5 | 5 | 1 | 1 |
| Speaking / production (10%) | 2 | 3 | 4 | 3 |
| Habit design (10%) | 4 | 4 | 5 | 3 |
| Free, no limits (15%) | 5 | 5 | 3 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 4 | 4 |
| Polish & social (10%) | 4 | 4 | 5 | 4 |
| **Weighted score** | **3.20** | **4.05** | **3.60** | **2.90** |

**Close the gaps:**

- **Audio:** a Saigon voice clone. Regenerate the tone drills with it; the drill already avoids mixing hỏi and ngã, which sound alike in the South.
- **Variety:** record the Hanoi variants with a second, Northern voice, so "Also heard" plays the real accent.
- **Production:** typed answers that forgive missing tone marks at first and require them later.
- **Content:** units 7–10 (Tết at home, the family altar and ancestors, health and the doctor, Saigon streets).

### Yalla (Levantine Arabic)

**Market:**

- [Duolingo](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) (Modern Standard Arabic).
- [Mango](https://apps.apple.com/us/app/mango-languages-learning/id443516516) 4.83 (44,363), which offers Levantine and Egyptian courses on subscription.
- [Pimsleur](https://apps.apple.com/us/app/pimsleur-language-learning/id1405735469) 4.74 (31,090).
- [Kalam](https://apps.apple.com/us/app/kalam-learn-arabic/id6745237476) 4.74 (6,821, subscription).
- [Takallam AI](https://apps.apple.com/us/app/takallam-ai-learn-arabic/id6748652105) 4.77 (2,597).

| Factor (weight) | Yalla today | Yalla after plan | Duolingo (MSA) | Mango (Levantine) |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 4 | 4 |
| Audio & video (15%) | 2 | 4 | 5 | 4 |
| Right variety for families (15%) | 5 | 5 | 1 | 4 |
| Speaking / production (10%) | 2 | 3 | 4 | 3 |
| Habit design (10%) | 4 | 4 | 5 | 2 |
| Free, no limits (15%) | 5 | 5 | 3 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 4 | 4 |
| Polish & social (10%) | 4 | 4 | 5 | 3 |
| **Weighted score** | **3.20** | **4.05** | **3.75** | **3.30** |

**Close the gaps:**

- **Audio:** a Levantine voice clone. Check that it reads the vowel marks, since kifak and kifik differ by one, and voice the Palestinian, Jordanian and Lebanese variants too.
- **Script:** a script track that fades the Arabizi out as letters are learned, plus the alphabet grid.
- **Content:** units 7–10 (weddings and engagements, Ramadan and Eid at home, the neighborhood and the market, phone calls with family abroad).

### Gaja (Korean)

**Market:** the most crowded of the six.

- [Duolingo](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) 4.72 (5,638,451).
- [Teuida](https://apps.apple.com/us/app/teuida-learn-languages/id1457532562) 4.89 (59,782).
- [LingoDeer](https://apps.apple.com/us/app/lingodeer-learn-languages/id1261193709) 4.74 (28,217).
- [Bunpo](https://apps.apple.com/us/app/bunpo-language-learning/id1279720052) 4.91 (18,312).
- [Cake](https://apps.apple.com/us/app/cake-learn-english-korean/id1350420987) 4.86 (15,757).
- [Korean!](https://apps.apple.com/us/app/korean-learn-hangul-speak/id1415558658) 4.73 (10,635).

| Factor (weight) | Gaja today | Gaja after plan | Duolingo | Teuida |
|---|---|---|---|---|
| Content depth (15%) | 2 | 3 | 5 | 4 |
| Audio & video (15%) | 3 | 4 | 5 | 5 |
| Right variety for families (15%) | 4 | 4 | 3 | 4 |
| Speaking / production (10%) | 2 | 3 | 4 | 5 |
| Habit design (10%) | 4 | 4 | 5 | 3 |
| Free, no limits (15%) | 5 | 5 | 3 | 2 |
| Native / Deaf review (10%) | 1 | 4 | 4 | 5 |
| Polish & social (10%) | 4 | 4 | 5 | 4 |
| **Weighted score** | **3.20** | **3.90** | **4.20** | **3.95** |

**Close the gaps:**

- **Audio:** several Seoul voices of different ages, so the "one sentence, three listeners" drills sound like a friend, a peer and a grandparent.
- **Script:** the Hangul grid.
- **Content:** units 7–10 (meeting a partner's parents, a Korean wedding, school and work, Chuseok and Seollal).
- **Position:** Gaja won't beat Duolingo or Teuida on depth or speaking. Lead with speech levels, family and no keys or energy.

## What it costs

| Item | Cost or effort | Notes |
|---|---|---|
| ElevenLabs Creator plan | $22/month for 1–2 months | Commercial license and professional cloning (Scale, $299/month, if you want three clones at once) |
| Generating all audio | About $4 at API list price | 16,428 characters across the six courses (about 49,000 with three takes each), plus a little more for practice-tool lines |
| Voice talent, three clones (Saigon, Levantine, Manila) | One paid session each | Agree the fee with each speaker; get written consent for AI use |
| Native reviewers, five languages | About one working day each (estimate) | ~140 items, ~75 dialogue lines and the audio per app |
| Deaf signers and teacher (Signpal) | One recording day per signer, plus a review day (estimate) | Two or three signers; credit them by name |
| Engineering (agents) | Roughly 4–6 days in total (estimate) | Audio pipeline and review export, typed answers, alphabet grids, ASL video, and 4 more units per app |

## Sources

- App Store data: Apple's public search API, US store, November 28, 2026. Each competitor link above goes to its App Store page.
- ElevenLabs: [supported languages](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support), [pricing](https://elevenlabs.io/pricing) and [API pricing](https://elevenlabs.io/pricing/api), read November 28, 2026.
- Deaf community and AI signing: [Northeastern](https://news.northeastern.edu/2026/03/19/sign-language-technology-skepticism/), [CHI 2026 paper](https://www.arxiv.org/pdf/2602.10235), [The Register](https://www.theregister.com/2025/07/10/china_ai_sign_language_translation/).
- Learner reviews and quotes: `docs/research/` (App Store review feeds, October 29 to November 28, 2026).
- Screen-by-screen competitor comparison: the "Let's Go Competitor Benchmark" page.
