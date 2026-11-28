# Native-speaker review checklist

All six courses were drafted carefully, but **no native speaker (and, for ASL, no Deaf teacher) has reviewed them yet**. Get that review before you submit to the stores. Content lives in plain data files (`apps/<app>/src/course/unit1.ts` … `unit6.ts`), so reviewers can comment line by line.

Each section lists what its course author flagged as most worth checking first.

## Signpal: ASL (`apps/asl`), for a Deaf ASL teacher

- **Signs with strong regional or personal variation:** SON, DAUGHTER, WHO, AUNT, UNCLE, NOW, LATER, YESTERDAY, and the direction of DEAF (ear → mouth or mouth → ear).
- **Formation details:** which way SIGN circles; NAME's palm direction; the arm setup for MORNING, NIGHT and DAY; MAD, SCARED, HOW, BYE, TEACHER.
- **Glosses and word order:** YOUR NAME WHAT?, SIGN SLOW PLEASE, YOU FEEL HOW?, LATER ME EAT, ME LEARN A-S-L. Also the palm rule for numbers (in for 1–5, out for 6–9).
- **Fingerspelling images** (public domain, Wikimedia Commons / wpclipart): G, H, P and Q are drawn from the signer's side, as on classic charts.
- **Deaf culture guide text:** attention-getting, eye contact, Deaf vs deaf, name signs.

## Bora: Brazilian Portuguese (`apps/portuguese`)

- **Regional words:** tangerina / mexerica (SP, MG) / bergamota (South); biscoito (Rio) vs bolacha (SP); pão na chapa with a pingado as a São Paulo classic.
- **Slang and register:** "Me chama no zap!", "Tô de boa.", "Cara!", "tipo", "Topa?", "Peraí!". Also whether Dona Lúcia (an older woman) would say "Cê quer café ou suco?".
- **Phrases to sanity-check:** "Vai com Deus!" with the replies "Amém! / Fica com Deus!", and "pode me chamar de você".
- **Unit 5 intro:** says people at Arpoador applaud the sunset.
- **Gendered items:** they default to the masculine form, with the feminine under "Also heard".

## Tara: Tagalog (`apps/tagalog`)

- **Clitic order in the 15 "Make it polite" answers:** especially "Kumain na po ba kayo?", "Miss ko na po kayo" and "Naririnig n'yo po ba ako?".
- **Verb forms** in `src/tools/verbs.ts`: nagtatrabaho, nagte-text, nagda-drive, and the quiz sentences.
- **Naturalness:** "Last price na po?", "Konti lang po ang alam ko", "Salamat po sa pag-aalaga", "Love you po!", and "Nangungulila ako sa iyo" (marked as deep Tagalog).
- **Cultural notes:** the mano, ninong/ninang gifts, pansit for long life, "Manong" coming from Ilocano.
- **Spelling choices:** pansit/pancit, pasensya/pasensiya, Ano'ng, n'yo.

## Đi Thôi: Southern Vietnamese (`apps/vietnamese`), for a Southern (Saigon) speaker

- **Self-reference:** "con" (Southern) vs "cháu" (Hanoi) with cô/chú and grandparents: "Con chào cô", "Con mời ông bà ăn cơm".
- **Words marked Hanoi-only:** tới liền/đến ngay, chút/tí, lì xì/mừng tuổi, ốm (skinny)/gầy.
- **Colloquial claims:** "nhiêu?" as Saigon shorthand for "bao nhiêu"; "một trăm" meaning 100,000 at markets; tám = chat; bả = "she"; "ổ bánh mì"; calling a grandparent just "Ngoại" or "Nội".
- **Tone descriptions** in the Tone gym and the syllable meanings in `src/course/tones.ts`.
- **Spelling:** the older tone-mark placement (khỏe) and "cảm ơn" (the course notes that "cám ơn" is also common).

## Yalla: Levantine Arabic (`apps/arabic`)

- **Regional variants:** sido, abuy, khayye, hunak, hassa, bikam, biddi, eish, kwayyes/kwayyse, ah (yes), merci, gahwe.
- **Dialect spellings and harakat:** اشتقتلَّك (with shadda), عمتو, عيلتي, هلّق, مسا الخير, مي, نوّرتي, لو سمحتي, منوّر بأهلو.
- **Naturalness:** ktir taybe, kif el 3eile?, dir balak 3ala 7alak, sufra dayme, shi tani?, tikrami, nawwartu.
- **Arabizi vowels:** el7amdellah, ma3leish, 3eilti, akhuy, mbare7, tisba7.
- **On a real phone:** check that the text-to-speech voice reads the vowel marks (كيفَك vs كيفِك). Some listening exercises put the two side by side.

## Gaja: Korean (`apps/korean`)

- **Speech level per listener** in the "three listeners" sets (units 2–6): e.g. 맛있습니다 and 즐거웠습니다 to a boss, 어디세요? to a boss, 내일 뵙겠습니다 to a professor, 괜찮습니다 to a client.
- **Register tags:** 언니/오빠/누나/형 as casual, 건배 as polite, 화이팅 as casual, 안녕히 주무세요 as formal.
- **Naturalness:** 한국어 조금 해요, 따뜻한 걸로 주세요, 고기 먹자! ("Let's have Korean BBQ!"), 어서 와요 (a friend's mom at the door), 우리 말 놓을까요?
- **Romanization convention:** word by word, with sound changes inside a word (지하철역 jihacheollyeok, 맛있다 masitda).
- **Cultural notes** and the sound tips in `src/tools/hangulData.ts`.

## Audio (all spoken-language apps)

Until native recordings are added, every app uses the phone's built-in text-to-speech voice:

- **Vietnamese:** phone voices usually sound Northern, while the course is Southern.
- **Arabic:** phone voices read with a standard, not Levantine, accent.
- **Tagalog:** iOS has no Filipino voice, so audio plays only on Android.

Record native speakers and add the files to `audio` in each app's `src/config.ts`, keyed by the exact text. The engine plays recordings first and falls back to text-to-speech.
