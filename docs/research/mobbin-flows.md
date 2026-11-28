# Mobbin flow research: gamified language-learning apps

All references are iOS screens and flows on Mobbin. Links open on mobbin.com (a Mobbin account may be needed).
We borrow **structure and interaction patterns** from these. We do **not** copy any app's name, mascot, art, colors or look; each of our apps has its own brand, mascot and visual style.

## 1. Onboarding (first run, no account)

| Pattern | Seen in | Use in our apps |
|---|---|---|
| Mascot with a speech bubble asks each question, thin progress bar on top, back arrow | [Duolingo onboarding](https://mobbin.com/flows/7d7aacbe-213b-471e-8b1f-b5b7087bcb65) | Our own mascot asks every question in a bubble |
| Big tappable option rows with an icon; bottom CTA disabled until a choice is made | Duolingo, [Babbel onboarding](https://mobbin.com/flows/78aaba88-e477-4ba8-b178-a7c7ac7bf41e) | All selection steps |
| "Why are you learning?" multi-select with checkboxes | Babbel | Motivation step; the answer personalizes copy and share cards |
| Self-rated level with a growth metaphor (seedling to tree) | [Speak onboarding](https://mobbin.com/flows/77b22c97-2cb0-450b-aa54-d31b96617ec5) | "How much do you know?" step |
| "Start from scratch" vs "Find my level" | Duolingo | Start-point step (placement check) |
| Daily goal list: 5/10/15/20 min with Casual/Regular/Serious/Intense labels and an "I'm committed" CTA | Duolingo | Daily goal step |
| Big typographic splash of greetings in several languages | Babbel | Welcome screen shows greetings in the app's language |
| Notification pre-prompt with "Not right now" before the system dialog | Speak | Reminder step |
| Account/sign-up wall during onboarding | Babbel, Speak | **Skip it.** No accounts: learn first, everything stays on the device |
| Social-proof and "how did you hear about us" steps | Babbel, Speak | **Skip it.** Adds steps, gives the learner nothing |

## 2. Reminder setup

| Pattern | Seen in |
|---|---|
| Morning / Mid-day / Evening tiles plus a time chip, "Skip for now" | [Ten Percent Happier](https://mobbin.com/screens/09d86e92-f3ef-4e0b-a780-786177c1c56c) |
| Preview of the exact notification the user will get, above the time picker | [Ahead](https://mobbin.com/screens/82507060-99c2-4662-9495-011e1048ad43) |
| Mascot + calendar illustration, time chip, "Set later" top-right | [Mimo](https://mobbin.com/screens/49b87ed7-101a-418f-921d-ea8725debd9e) |
| "Save & continue" + "I'll do this later" | [Uxcel Go](https://mobbin.com/screens/df976ecb-def8-4767-9d3b-1a4bfafdf38f) |

Decision: time-of-day tiles + time chip + a live preview of the reminder in the mascot's voice. The OS permission dialog appears only after the user taps "Turn on reminders".

## 3. Home / course map

| Pattern | Seen in |
|---|---|
| "Next up" card with a single Start button at the top of home | [Speak home](https://mobbin.com/flows/77b22c97-2cb0-450b-aa54-d31b96617ec5) |
| Header stats: course, streak, currency | Duolingo path (in [Completing a lesson](https://mobbin.com/flows/706ba483-579e-4628-9903-ba0809870d18)) |
| Unit banner with a guidebook button, lessons as nodes along a path, chest nodes | Duolingo path |

Decision (original look): a one-tap **"Up next"** hero card, then a **journey map**: each unit is a "stop" card on a dotted route, and each lesson is a **passport stamp** slot that gets inked when completed. Units have a guide (tips + key phrases).

## 4. Lesson player and exercise types

| Pattern | Seen in |
|---|---|
| Fill-in-the-blank card with translation under it, two or three choices | [Speak verb lesson](https://mobbin.com/flows/ccee7c23-4ba6-4dfb-80e2-d5cea6c9bf37), [Speak fill in the blank](https://mobbin.com/screens/2c36516e-5c7c-4ceb-8bd1-a3f104323bcf) |
| Translate by tapping word tiles into an answer line; Check button | [Duolingo](https://mobbin.com/screens/bb075437-bdb1-4c18-ab7b-fdeb460bf3dd), [Babbel](https://mobbin.com/screens/22c0a95b-e826-4a3f-b82c-ab18906f8c5b) |
| Inline blank with tile choices | [Ahead](https://mobbin.com/screens/12f765b4-92c9-468d-b628-a36845862ace) |
| Dialogue lesson: scene-setting card, chat bubbles with avatars, inline blank, "Listen to dialogue" | [Babbel dialogue](https://mobbin.com/flows/9531b02e-892c-4b5c-8c67-348e4d4d7545) |
| Correct-answer bottom sheet with the word, an audio button and an example sentence | [Vocabulary](https://mobbin.com/flows/00453a44-9cbb-40df-ac36-a7255c409012) |
| Simple "Correct!" banner + Continue | Speak (in [Completing a vocab lesson](https://mobbin.com/flows/a94db832-7412-4797-bba7-f19788c30b76)) |
| Picture-choice grid; "Incorrect, correct answer:" sheet | Duolingo (in [Completing a lesson](https://mobbin.com/flows/706ba483-579e-4628-9903-ba0809870d18)) |
| "Previous mistake" tag when a missed item comes back | Duolingo |
| "N in a row" combo shown inside the progress bar; a burst on a streak of correct answers | Duolingo (in [Completing a lesson](https://mobbin.com/flows/c199f9a9-7a91-4795-8ba5-5a3c24847009)) |
| Share icon on the answer sheet | Duolingo |

Decision: exercise set = intro card, meaning choice, reverse choice, listen-and-pick, picture choice, word-tile builder, match pairs, fill-in-the-blank, dialogue. Feedback is a bottom sheet with the answer, audio, tip and a share button. Missed items come back at the end tagged "Try again". Combo counter in the progress bar. **No hearts or energy: mistakes never block learning.**

## 5. Lesson complete, streak, rewards

| Pattern | Seen in |
|---|---|
| Check-circle burst + "Nice work!" | [Speak](https://mobbin.com/flows/ccee7c23-4ba6-4dfb-80e2-d5cea6c9bf37) |
| Commitment step: "7 days will be easy, right?" with an "I can do it" CTA | Duolingo |
| Reward chest with a count-up | Duolingo |
| Big serif "You're on a 1-day streak" with a month calendar | [Babbel streak](https://mobbin.com/screens/9a4520f9-45cc-4473-bacb-410dabe093c8) |
| Streak freeze explained as automatic protection | [Noom](https://mobbin.com/screens/e8d88c93-7fb9-4411-a5e2-1be6d3d0d8a5), [Paired](https://mobbin.com/screens/b27cfee7-fe76-476d-b96a-1d1b53389f12) |
| **Streak repair you earn by doing activities, not by paying** | [Finch](https://mobbin.com/screens/9d93ef4d-3f6b-4731-8c40-363be8286e6c) |
| Streak records (longest streak, weeks in a row) | [Speak streak](https://mobbin.com/screens/ec44aa50-c4f6-49c3-a00f-191212e37576) |
| This-week dots + "4 more days to unlock your next milestone" | [WHOOP](https://mobbin.com/flows/dce110c3-acba-4051-ba44-102cc82d9f54) |

Decision: lesson complete shows XP, accuracy and time, then the streak screen (week dots, next milestone bar, shields). Streak shields are **earned** (milestones, finishing units), never bought.

## 6. Sharing

| Pattern | Seen in |
|---|---|
| Milestone screen with a "Share progress" text link under Continue | [Insight Timer](https://mobbin.com/flows/0b1e52ac-49e0-49c5-aad9-b1a85186bb7d) |
| Card carousel in a sheet + share targets row | Insight Timer |
| **First-person sentence on the card**: "I'm on a 4 days streak of hacking my ADHD" | [Numo](https://mobbin.com/flows/a9ae440c-1133-4bd0-acd7-99b73cf3cb13) |
| Share sheet with card preview, Copy / Download / Message / More | [WHOOP](https://mobbin.com/flows/dce110c3-acba-4051-ba44-102cc82d9f54) |

Decision: share cards carry a first-person line built from the learner's motivation ("Day 12 of learning Tagalog to talk with Lola"). Three cards: streak milestone, "I can now say…" after a lesson, and a "Guess what this means?" phrase card that invites a reply.

## 7. Quests, profile, achievements

| Pattern | Seen in |
|---|---|
| Daily quests checklist with a reset countdown | [Finch quests](https://mobbin.com/screens/f42c5b64-bd13-4c7b-966f-63635abf3fd2) |
| Challenge rows with progress bars and a reward amount | [BitePal](https://mobbin.com/screens/f6acf138-8589-497c-8e83-ad0105baefd8) |
| "2 daily missions completed" banner | [Headway](https://mobbin.com/screens/7c6008c6-485e-47f6-a4bb-034c42b8ead5) |
| 2x2 stat tiles + "Share my progress" | [Uxcel Go profile](https://mobbin.com/screens/90071f3f-7e49-4430-9431-475af3dcf00a) |
| Lifetime stats + rows for streak calendar and saved phrases | [Speak profile](https://mobbin.com/screens/b1802d44-e332-4130-bbf4-f195931c7bd1) |
| Milestone badges with "1 of 3" progress | [Skillshare achievements](https://mobbin.com/screens/1a7ee35f-541e-4c85-ad06-7d4fe5274c8e) |
| Practice hub: level card + challenge tiles + categories | [Vocabulary](https://mobbin.com/flows/00453a44-9cbb-40df-ac36-a7255c409012) |

Leaderboards and friend quests need accounts and a server; they are out of scope for a no-account v1. Sharing does the social work instead.
