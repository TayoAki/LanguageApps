# Images for the six apps

One prompt per app to paste into ChatGPT. Each asks for a zip with exact filenames, so the images drop straight into the app.

| App | Language | Scenes | Characters | Images | Zip |
|---|---|---|---|---|---|
| Bora | Brazilian Portuguese | 10 | 9 | 19 | `bora-images.zip` |
| Tara | Tagalog | 10 | 9 | 19 | `tara-images.zip` |
| Đi Thôi | Southern Vietnamese | 10 | 9 | 19 | `dithoi-images.zip` |
| Yalla | Levantine Arabic | 10 | 7 | 17 | `yalla-images.zip` |
| Gaja | Korean | 10 | 14 | 24 | `gaja-images.zip` |
| Signpal | ASL | none | none | 0 | No AI images; see the filming shot list at the end |

**98 images** in total for the five spoken-language apps.

## Where they go

- **Scenes** illustrate each unit (a "stop" on the journey): the unit guide header, the journey map card and the "Up next" card. Units 1–6 exist today; 7–10 are the units planned in `docs/ROADMAP.md`.
- **Characters** replace the emoji next to dialogue bubbles. Each is a recurring person from the course with at least two lines.
- Showing them needs a small engine change (an image on each unit and on each dialogue speaker). I'll make it when the zips come back.

## How to use these prompts

1. Use a new ChatGPT chat for each app, so the styles stay separate.
2. Paste that app's whole block.
3. Approve the first scene; ChatGPT then uses it as the style reference.
4. Download the zip, unzip it into `apps/<app>/assets/art/`, and tell me. I'll compress the images and wire them in.

The prompts ban text in images (generated lettering, especially in Hangul, Arabic and Vietnamese, is often wrong), logos, flags, real people and hand gestures.

## Bora (Brazilian Portuguese)

Paste this whole block into a new ChatGPT chat. When the zip arrives, unzip it into `apps/portuguese/assets/art/`.

```text
You are making 19 illustrations for Bora, a free app that teaches Brazilian Portuguese to people learning it for their family and friends. Make every image yourself with your image tool, then package them as described at the end.

STYLE (the same for every image)
- Everyday Brazilian family life, sunny and relaxed. Palette: tangerine #FF7A1A, deep teal #0B7A80, sunny yellow #FFC93C and warm cream #FFF6EC.
- Flat, warm illustration with soft shading and rounded shapes: friendly and modern, not childish, not photorealistic.
- Contemporary everyday life with real, specific cultural details (given for each image). People are diverse within the culture, with no stereotypes or caricatures.

HARD RULES
- No text anywhere: no letters, words, numbers, signs, labels, captions, logos or watermarks. The app adds all text, and generated lettering is often wrong.
- No flags, brand logos, real people, celebrities or copyrighted characters.
- Hands relaxed and natural. No pointing and no hand gestures.
- Keep important details away from the outer 10% of the frame; scenes get cropped to 16:9 and 3:2.
- A character keeps the same face, hair, age and clothes in every image they appear in.

SIZES
- Scenes: 1536 × 1024 PNG, landscape.
- Characters: 1024 × 1024 PNG with a transparent background. Head and shoulders, three-quarter view, friendly expression, in the same style as the scenes.

PROCESS
1. Make the first scene and show it to me. Wait for my OK, then use it as the style reference for every other image.
2. Make the rest in batches of 4 and show each batch.
3. When all 19 are done, put them in one zip named bora-images.zip with the folders scenes/ and characters/, using exactly the filenames below. Add manifest.csv with the columns file, type, description. Give me the zip as a download.
4. If you can't make a zip, give me each image as its own download with the exact filename.

SCENES (10)
1. scenes/u1-sao-paulo-arrivals.png: The arrivals hall of a big São Paulo airport in late-afternoon light through tall windows. Travelers with suitcases; a young woman (Bia, see characters) waves at the viewer.
2. scenes/u2-sunday-at-the-inlaws.png: The front door of a middle-class São Paulo house on a Sunday: tiled porch, potted plants, a low gate. An older woman (Dona Lúcia) opens the door with a welcoming smile.
3. scenes/u3-the-sogras-table.png: A long Sunday-lunch table at home: rice, black beans (feijão), farofa, salad and a roast in serving dishes, unlabeled soda bottles, family members passing plates.
4. scenes/u4-beach-day-in-rio.png: A Rio beach with the wavy black-and-white promenade pattern, umbrellas and a coconut stall, Sugarloaf Mountain in the distance.
5. scenes/u5-sunset-at-arpoador.png: Friends sitting on the Arpoador rocks at sunset, with the Dois Irmãos peaks in silhouette and people clapping the sunset.
6. scenes/u6-the-corner-padaria.png: A neighborhood padaria counter in the morning: baskets of pão francês, pão de queijo, small coffee cups and an attendant behind the counter.
7. scenes/u7-a-brazilian-wedding.png: A Brazilian wedding party at night: a sweets table with brigadeiros, string lights, guests dancing.
8. scenes/u8-a-week-at-the-inlaws.png: An evening in the in-laws’ living room: family on the sofa watching TV, snacks on the coffee table, a ceiling fan.
9. scenes/u9-football-and-music.png: Friends at a neighborhood bar watching a football match on TV (no club logos or jerseys of real teams) while a small samba group plays.
10. scenes/u10-a-trip-north.png: A trip to Salvador: the colorful colonial houses and cobblestones of the old town, a few visitors walking.

CHARACTERS (9)
1. characters/bia.png: Bia, late 20s, your friend in São Paulo. Warm brown skin, curly dark hair in a high puff, bright smile, casual T-shirt.
2. characters/dona-lucia.png: Dona Lúcia, about 60, Bia’s mom (the mother-in-law figure). Short silver-streaked hair, reading glasses on a chain, floral blouse, kind but sharp eyes.
3. characters/rafa.png: Rafa, about 30, a friend. Light-brown skin, short wavy hair, light stubble, relaxed smile, open short-sleeve shirt.
4. characters/leo.png: Léo, early 30s, a friend. Fair skin with a sunburned nose, curly light-brown hair, tank top.
5. characters/dona-cida.png: Dona Cida, about 80, Bia’s grandmother. Gray hair in a bun, warm wrinkles, apron over a house dress.
6. characters/gabi.png: Gabi, about 16, Bia’s cousin. Long braids, headphones around her neck, cheeky grin.
7. characters/atendente.png: A padaria attendant, 40s, white apron and cap.
8. characters/vendedor.png: A beach coconut seller, 50s, dark skin, straw hat, cheerful.
9. characters/motorista.png: A taxi driver, 50s, mustache, polo shirt, talkative expression.
```

## Tara (Tagalog)

Paste this whole block into a new ChatGPT chat. When the zip arrives, unzip it into `apps/tagalog/assets/art/`.

```text
You are making 19 illustrations for Tara, a free app that teaches Tagalog to people learning it for their family and friends. Make every image yourself with your image tool, then package them as described at the end.

STYLE (the same for every image)
- Warm Filipino family life at home and around town. Palette: royal blue #2A62F0, sun yellow #FFC400, coral #D9502F and soft sea teal.
- Flat, warm illustration with soft shading and rounded shapes: friendly and modern, not childish, not photorealistic.
- Contemporary everyday life with real, specific cultural details (given for each image). People are diverse within the culture, with no stereotypes or caricatures.

HARD RULES
- No text anywhere: no letters, words, numbers, signs, labels, captions, logos or watermarks. The app adds all text, and generated lettering is often wrong.
- No flags, brand logos, real people, celebrities or copyrighted characters.
- Hands relaxed and natural. No pointing and no hand gestures.
- Keep important details away from the outer 10% of the frame; scenes get cropped to 16:9 and 3:2.
- A character keeps the same face, hair, age and clothes in every image they appear in.

SIZES
- Scenes: 1536 × 1024 PNG, landscape.
- Characters: 1024 × 1024 PNG with a transparent background. Head and shoulders, three-quarter view, friendly expression, in the same style as the scenes.

PROCESS
1. Make the first scene and show it to me. Wait for my OK, then use it as the style reference for every other image.
2. Make the rest in batches of 4 and show each batch.
3. When all 19 are done, put them in one zip named tara-images.zip with the folders scenes/ and characters/, using exactly the filenames below. Add manifest.csv with the columns file, type, description. Give me the zip as a download.
4. If you can't make a zip, give me each image as its own download with the exact filename.

SCENES (10)
1. scenes/u1-lolas-house.png: The front of a two-story Filipino family house with capiz-shell windows, potted plants and a metal gate. Lola (see characters) stands at the door.
2. scenes/u2-titas-birthday-party.png: A backyard birthday party: balloons, a long table with pancit, lumpia, spaghetti and a roast pig, relatives chatting under string lights.
3. scenes/u3-lolas-kitchen.png: Lola cooking at a gas stove in a homey kitchen: a rice cooker, pots of adobo and sinigang, an electric fan, afternoon light.
4. scenes/u4-jeepney-ride-manila.png: A brightly painted jeepney on a busy Manila street with passengers on the side benches. The jeepney art uses patterns and colors only, with no painted words.
5. scenes/u5-video-call-with-lola.png: A young person on a sofa in a small apartment abroad, video-calling Lola; Lola smiles on the phone screen.
6. scenes/u6-palengke.png: A busy wet-and-dry market (palengke): stacks of mangoes, vegetables and fish under colorful tarps, vendors and shoppers.
7. scenes/u7-fiesta-and-church.png: A town fiesta: rows of colorful bunting (banderitas), a stone church facade, food stalls and families.
8. scenes/u8-a-balikbayan-box.png: A family gathered around a big open cardboard balikbayan box full of snacks, clothes and gifts (no writing on the box).
9. scenes/u9-school-and-work.png: A Filipino school courtyard and office scene: students in uniforms and a young professional with a laptop.
10. scenes/u10-taking-care-of-lola.png: A grandchild bringing Lola tea at her bedside chair, tender and warm.

CHARACTERS (9)
1. characters/lola.png: Lola, about 78, the grandmother. Short permed gray hair, reading glasses, floral house dress, warm smile.
2. characters/tita-marie.png: Tita Marie, early 50s, the aunt. Styled bob, lipstick, pearl earrings, one curious raised eyebrow.
3. characters/tito-boy.png: Tito Boy, mid 50s, the joking uncle. Round face, mustache, polo shirt, laughing.
4. characters/mama.png: Mama, about 50. Shoulder-length hair, gentle face, simple blouse.
5. characters/lolo.png: Lolo, about 80, the grandfather. Thin, white hair, button-up shirt, kind eyes.
6. characters/joy.png: Joy, early 20s, a cousin. Ponytail, hoodie, holding nothing.
7. characters/vendor.png: A market vendor, 40s, apron and cap.
8. characters/store-owner.png: A sari-sari store owner, about 65, glasses, cardigan.
9. characters/guard.png: A security guard, 30s, plain uniform and cap (no badge or text).
```

## Đi Thôi (Southern Vietnamese)

Paste this whole block into a new ChatGPT chat. When the zip arrives, unzip it into `apps/vietnamese/assets/art/`.

```text
You are making 19 illustrations for Đi Thôi, a free app that teaches Southern Vietnamese to people learning it for their family and friends. Make every image yourself with your image tool, then package them as described at the end.

STYLE (the same for every image)
- Everyday family life in Saigon and the South. Palette: lotus pink #D93468, jade #11946A, gold #F4B400 and warm cream #FFF8F5.
- Flat, warm illustration with soft shading and rounded shapes: friendly and modern, not childish, not photorealistic.
- Contemporary everyday life with real, specific cultural details (given for each image). People are diverse within the culture, with no stereotypes or caricatures.

HARD RULES
- No text anywhere: no letters, words, numbers, signs, labels, captions, logos or watermarks. The app adds all text, and generated lettering is often wrong.
- No flags, brand logos, real people, celebrities or copyrighted characters.
- Hands relaxed and natural. No pointing and no hand gestures.
- Keep important details away from the outer 10% of the frame; scenes get cropped to 16:9 and 3:2.
- A character keeps the same face, hair, age and clothes in every image they appear in.

SIZES
- Scenes: 1536 × 1024 PNG, landscape.
- Characters: 1024 × 1024 PNG with a transparent background. Head and shoulders, three-quarter view, friendly expression, in the same style as the scenes.

PROCESS
1. Make the first scene and show it to me. Wait for my OK, then use it as the style reference for every other image.
2. Make the rest in batches of 4 and show each batch.
3. When all 19 are done, put them in one zip named dithoi-images.zip with the folders scenes/ and characters/, using exactly the filenames below. Add manifest.csv with the columns file, type, description. Give me the zip as a download.
4. If you can't make a zip, give me each image as its own download with the exact filename.

SCENES (10)
1. scenes/u1-mas-front-door.png: The front of a narrow Saigon tube house: potted plants, a motorbike parked just inside the open doorway, Má (see characters) at the door.
2. scenes/u2-ngoais-living-room.png: A grandmother’s living room with carved wooden furniture, framed family photos (faces too small to see), a ceiling fan and a tea set.
3. scenes/u3-mas-kitchen.png: A family meal: rice, a bowl of canh soup, a small bowl of fish sauce and chopsticks on the table, Má serving.
4. scenes/u4-on-the-motorbike-saigon.png: A busy Saigon street seen from a motorbike: scooters, street vendors, tangled power lines, warm afternoon light.
5. scenes/u5-tet-at-ong-bas.png: Tết at the grandparents’ house: yellow mai apricot blossoms, a kumquat tree, a fruit tray on the family altar, red envelopes (blank, no writing).
6. scenes/u6-ben-thanh-market.png: Inside a busy Saigon market: fruit stalls with dragon fruit, rambutan and mangoes, vendors and shoppers.
7. scenes/u7-tet-at-home.png: A family wrapping bánh tét in banana leaves on the floor before Tết, laughing together.
8. scenes/u8-the-family-altar.png: A family ancestor altar at home with incense, flowers and fruit, calm and respectful (no writing).
9. scenes/u9-health-and-the-doctor.png: A small neighborhood pharmacy counter with a friendly pharmacist and a customer.
10. scenes/u10-saigon-streets.png: A Saigon evening: sidewalk food stalls, low plastic stools, people chatting, motorbikes passing.

CHARACTERS (9)
1. characters/ma.png: Má, about 55, your mom. Hair in a low bun, gentle face, simple blouse.
2. characters/ngoai.png: Bà Ngoại, about 80, your maternal grandmother. Gray hair, traditional áo bà ba blouse, gentle smile.
3. characters/vendor.png: A market vendor, 50s, apron, conical hat (nón lá) pushed back.
4. characters/ba-dad.png: Ba, about 58, your dad. Short hair, glasses, polo shirt.
5. characters/chu.png: Chú, about 60, your partner’s dad. Mustache, button-up shirt, a little formal.
6. characters/co-aunt.png: Cô, about 50, an auntie at a family party. Wavy hair, small earrings, curious smile.
7. characters/ba-grandma.png: Bà, about 75, a grandmother. Short gray hair, cardigan, kind eyes.
8. characters/co-ba.png: Cô Ba, about 60, the neighbor. Flower-print pajama-style set, waving.
9. characters/driver.png: A motorbike-taxi driver, 30s, open-face helmet and light jacket.
```

## Yalla (Levantine Arabic)

Paste this whole block into a new ChatGPT chat. When the zip arrives, unzip it into `apps/arabic/assets/art/`.

```text
You are making 17 illustrations for Yalla, a free app that teaches Levantine Arabic to people learning it for their family and friends. Make every image yourself with your image tool, then package them as described at the end.

STYLE (the same for every image)
- Warm family life in the Levant (Lebanon, Syria, Jordan, Palestine). Palette: turquoise #0BA5A4 and #088483, saffron #F5A524, pomegranate red #C7354B, warm stone beige.
- Flat, warm illustration with soft shading and rounded shapes: friendly and modern, not childish, not photorealistic.
- Contemporary everyday life with real, specific cultural details (given for each image). People are diverse within the culture, with no stereotypes or caricatures.

HARD RULES
- No text anywhere: no letters, words, numbers, signs, labels, captions, logos or watermarks. The app adds all text, and generated lettering is often wrong.
- No flags, brand logos, real people, celebrities or copyrighted characters.
- Hands relaxed and natural. No pointing and no hand gestures.
- Keep important details away from the outer 10% of the frame; scenes get cropped to 16:9 and 3:2.
- A character keeps the same face, hair, age and clothes in every image they appear in.

SIZES
- Scenes: 1536 × 1024 PNG, landscape.
- Characters: 1024 × 1024 PNG with a transparent background. Head and shoulders, three-quarter view, friendly expression, in the same style as the scenes.

PROCESS
1. Make the first scene and show it to me. Wait for my OK, then use it as the style reference for every other image.
2. Make the rest in batches of 4 and show each batch.
3. When all 17 are done, put them in one zip named yalla-images.zip with the folders scenes/ and characters/, using exactly the filenames below. Add manifest.csv with the columns file, type, description. Give me the zip as a download.
4. If you can't make a zip, give me each image as its own download with the exact filename.

SCENES (10)
1. scenes/u1-tetas-living-room.png: Teta’s living room: patterned rug, embroidered cushions, a tray of small coffee cups and a coffee pot, plants by an arched window.
2. scenes/u2-jiddos-balcony.png: A balcony overlooking a hilly stone-built city at dusk, jasmine and potted basil, Jiddo (see characters) with a glass of tea.
3. scenes/u3-khaltos-kitchen.png: A home kitchen with mezze being prepared: hummus, tabbouleh, stuffed grape leaves and flatbread.
4. scenes/u4-around-the-neighborhood.png: A stone-built neighborhood street with balconies, a corner shop, kids playing and a bread seller on a bicycle.
5. scenes/u5-airport-arrivals.png: An airport arrivals hall: a family welcoming a returning relative with hugs and flowers.
6. scenes/u6-the-old-souk.png: A covered old souk: scarves, spices and lanterns, with Abu Sami’s scarf stall in front.
7. scenes/u7-wedding-and-engagement.png: A wedding party with a line of guests dancing dabke, string lights overhead.
8. scenes/u8-ramadan-and-eid.png: A family table at home with Eid sweets (ma’amoul), coffee and relatives visiting.
9. scenes/u9-the-neighborhood-market.png: A vegetable market with crates of tomatoes, cucumbers, herbs and lemons, shoppers bargaining.
10. scenes/u10-calling-family-abroad.png: A young person abroad video-calling Teta on a laptop; Teta smiles on the screen.

CHARACTERS (7)
1. characters/teta.png: Teta, about 75, the grandmother. Soft gray hair, cardigan, warm smile.
2. characters/abu-sami.png: Abu Sami, about 60, scarf-stall owner at the souk. Gray mustache, vest over a shirt.
3. characters/rami.png: Rami, late 20s, a friend. Short beard, hoodie, easy grin.
4. characters/khalto.png: Khalto, about 50, the maternal aunt. Dark wavy hair, apron, welcoming.
5. characters/jiddo.png: Jiddo, about 80, the grandfather. White mustache, flat cap, kind eyes.
6. characters/maya.png: Maya, early 30s, a friend. Long dark hair, cardigan, proud new-parent smile.
7. characters/baker.png: A baker, 40s, flour-dusted apron, cheerful.
```

## Gaja (Korean)

Paste this whole block into a new ChatGPT chat. When the zip arrives, unzip it into `apps/korean/assets/art/`.

```text
You are making 24 illustrations for Gaja, a free app that teaches Korean to people learning it for their family and friends. Make every image yourself with your image tool, then package them as described at the end.

STYLE (the same for every image)
- Bright contemporary Seoul. Palette: cherry #E0284F, indigo #3B4CCA, amber #EE9B0B and soft cream. Original style, not imitating any webtoon or studio.
- Flat, warm illustration with soft shading and rounded shapes: friendly and modern, not childish, not photorealistic.
- Contemporary everyday life with real, specific cultural details (given for each image). People are diverse within the culture, with no stereotypes or caricatures.

HARD RULES
- No text anywhere: no letters, words, numbers, signs, labels, captions, logos or watermarks. The app adds all text, and generated lettering is often wrong.
- No flags, brand logos, real people, celebrities or copyrighted characters.
- Hands relaxed and natural. No pointing and no hand gestures.
- Keep important details away from the outer 10% of the frame; scenes get cropped to 16:9 and 3:2.
- A character keeps the same face, hair, age and clothes in every image they appear in.

SIZES
- Scenes: 1536 × 1024 PNG, landscape.
- Characters: 1024 × 1024 PNG with a transparent background. Head and shoulders, three-quarter view, friendly expression, in the same style as the scenes.

PROCESS
1. Make the first scene and show it to me. Wait for my OK, then use it as the style reference for every other image.
2. Make the rest in batches of 4 and show each batch.
3. When all 24 are done, put them in one zip named gaja-images.zip with the folders scenes/ and characters/, using exactly the filenames below. Add manifest.csv with the columns file, type, description. Give me the zip as a download.
4. If you can't make a zip, give me each image as its own download with the exact filename.

SCENES (10)
1. scenes/u1-incheon-airport.png: A bright, modern airport arrivals hall: travelers with suitcases and a friend waving (no signs or screens with text).
2. scenes/u2-friends-family-home.png: An apartment dining table with a bubbling pot of kimchi stew, small side dishes (banchan) and a family seated around it.
3. scenes/u3-hongdae-cafe.png: A trendy café counter in Hongdae with pastries, plants and warm lights; a street-food stall visible through the window.
4. scenes/u4-drama-set-bukchon.png: A hanok alley in Bukchon with tiled roofs, and a small film crew with a camera and a reflector.
5. scenes/u5-han-river-picnic.png: A Han River picnic at sunset: a mat, boxes of fried chicken (no logos), friends laughing, a bridge and the skyline behind.
6. scenes/u6-seoul-metro.png: A Seoul subway platform with a train pulling in and commuters waiting (no signs or text).
7. scenes/u7-meeting-partners-parents.png: A living room where a couple greets the partner’s parents with a polite bow; a gift box on the table.
8. scenes/u8-korean-wedding.png: A modern wedding hall, with a corner where family in hanbok take part in a traditional bow ceremony.
9. scenes/u9-school-and-work.png: A university campus path and a modern office desk with a young professional.
10. scenes/u10-chuseok-and-seollal.png: A family in hanbok making songpyeon rice cakes together around a low table.

CHARACTERS (14)
1. characters/hana.png: Hana, early 20s, a friend. Short bob, oversized hoodie, playful.
2. characters/jun.png: Jun, about 22, a university student. Glasses, cardigan, a little stressed.
3. characters/jisu.png: Jisu, mid 20s, your friend’s cousin. Long straight hair, light coat, friendly.
4. characters/staff.png: An airport staff member, 30s, plain uniform vest (no badge text).
5. characters/friends-mom.png: Your friend’s mom, about 55. Short permed hair, apron, caring.
6. characters/minho.png: Minho, mid 20s, your friend’s cousin. Short side-parted hair, denim jacket.
7. characters/barista.png: A barista, 20s, apron and beanie.
8. characters/stall-owner.png: A street-food stall owner, 60s, apron and a cooking headscarf.
9. characters/server.png: A snack-bar server, 30s, apron, quick smile.
10. characters/minji.png: Minji, early 20s, a friend. Ponytail, cardigan.
11. characters/yuna.png: Yuna, mid 20s, a friend. Curtain bangs, excited expression.
12. characters/idol.png: An original fictional performer in a stage outfit at a fan event. Must not resemble any real singer or idol.
13. characters/driver.png: A taxi driver, 60s, cap, polite smile.
14. characters/host.png: A homestay host, about 60, gentle smile, cardigan.
```

## Signpal (ASL): film Deaf signers, no AI images

Signpal gets no AI images, for the reasons in `docs/ROADMAP.md`:

- Signs are movement.
- Image models get hands wrong, and in ASL one finger changes the meaning.
- ASL learners and Deaf researchers reject AI signing and AI art.

Film real signers instead.

**Who:** two or three Deaf signers, paid and credited by name in the app. A Deaf ASL teacher reviews every clip.

**How to film:**

- A phone is enough. Record vertical video (1080 × 1920) at 60 frames per second; fingerspelling needs the frames.
- Frame the signer from the waist up, with space above the head and both elbows in the frame.
- Use a plain mid-tone background and even light from the front.
- The signer wears a solid top that contrasts with their skin.
- Start and end each clip with the hands resting. Sign once at natural speed, and record a second take. The app makes the slow-motion version.
- Name each file after the sign's id, e.g. `hello.mp4`, and deliver them for `apps/asl/assets/signs/`.

**What to film:** 126 signs, the 26 letters (J and Z must be video, because they move) and 56 signed sentences from the dialogues.

**First hellos** (20 signs)

- Signs: `hello` (HELLO), `bye` (BYE), `thank-you` (THANK-YOU), `yes` (YES), `no` (NO), `me` (ME), `you` (YOU), `my` (MY), `your` (YOUR), `name` (NAME), `fingerspell` (FINGERSPELL), `fs-sam` (S-A-M), `fs-mia` (M-I-A), `fs-leo` (L-E-O), `my-name` (MY NAME …), `what` (WHAT), `your-name-what` (YOUR NAME WHAT?), `nice-meet-you` (NICE MEET YOU), `fs-asl` (A-S-L), `fs-ok` (O-K)
- Signed sentences:
  - HELLO! YOUR NAME WHAT?
  - MY NAME S-A-M.
  - NICE MEET YOU!
**Keep it going** (24 signs)

- Signs: `how-you` (HOW YOU?), `fine` (FINE), `good` (GOOD), `bad` (BAD), `tired` (TIRED), `please` (PLEASE), `sorry` (SORRY), `excuse-me` (EXCUSE-ME), `again` (AGAIN), `again-please` (AGAIN PLEASE), `slow` (SLOW), `sign` (SIGN), `sign-slow-please` (SIGN SLOW PLEASE), `understand` (UNDERSTAND), `not` (NOT), `know` (KNOW), `dont-know` (DON’T-KNOW), `write` (WRITE), `learn` (LEARN), `me-learn-asl` (ME LEARN A-S-L), `deaf` (DEAF), `hearing` (HEARING), `me-hearing` (ME HEARING), `teacher` (TEACHER)
- Signed sentences:
  - HELLO! HOW YOU?
  - FINE. YOU?
  - GOOD. ME TIRED.
  - HOW YOU?
  - SORRY, AGAIN PLEASE.
  - YOU UNDERSTAND?
  - SORRY. SIGN SLOW PLEASE.
  - O-K!
  - HELLO! YOU SIGN?
  - ME LEARN A-S-L. SIGN SLOW PLEASE.
  - O-K! NICE MEET YOU.
  - HELLO! ME DEAF. YOU?
  - ME HEARING. ME LEARN A-S-L.
  - GOOD! NICE MEET YOU.
**Family** (19 signs)

- Signs: `mother` (MOTHER), `father` (FATHER), `grandmother` (GRANDMOTHER), `grandfather` (GRANDFATHER), `sister` (SISTER), `brother` (BROTHER), `family` (FAMILY), `aunt` (AUNT), `uncle` (UNCLE), `baby` (BABY), `boy` (BOY), `girl` (GIRL), `son` (SON), `daughter` (DAUGHTER), `love` (LOVE), `i-love-you` (I-LOVE-YOU), `friend` (FRIEND), `have` (HAVE), `have-brother-sister` (YOU HAVE BROTHER SISTER?)
- Signed sentences:
  - YOUR MOTHER?
  - YES! MY MOTHER.
  - NICE!
  - MY FAMILY. MY BROTHER, ME, MY SISTER.
  - YOUR FAMILY DEAF?
  - YES! FAMILY DEAF.
  - YOUR SON?
  - YES, MY SON. NAME B-E-N.
  - HELLO, B-E-N!
  - YOU HAVE BROTHER SISTER?
  - YES. ME HAVE SISTER.
  - ME HAVE BROTHER.
**Everyday needs** (20 signs)

- Signs: `eat` (EAT), `drink` (DRINK), `water` (WATER), `hungry` (HUNGRY), `want` (WANT), `more` (MORE), `finish` (FINISH), `milk` (MILK), `like` (LIKE), `thirsty` (THIRSTY), `help` (HELP), `need` (NEED), `wait` (WAIT), `stop` (STOP), `bathroom` (BATHROOM), `home` (HOME), `sleep` (SLEEP), `bed` (BED), `hot` (HOT), `cold` (COLD)
- Signed sentences:
  - HELLO! ME HUNGRY.
  - YOU WANT EAT?
  - YES! THANK-YOU.
  - MILK FINISH!
  - YOU WANT MORE?
  - YES, PLEASE!
  - EXCUSE-ME! ME NEED HELP.
  - O-K! WAIT PLEASE.
  - THANK-YOU!
  - ME NOT TIRED!
  - ME KNOW. BED, PLEASE.
  - O-K.
**Questions and feelings** (18 signs)

- Signs: `who` (WHO), `where` (WHERE), `when` (WHEN), `bathroom-where` (BATHROOM WHERE?), `how` (HOW), `why` (WHY), `which` (WHICH), `feel` (FEEL), `happy` (HAPPY), `sad` (SAD), `mad` (MAD), `scared` (SCARED), `sick` (SICK), `you-deaf` (YOU DEAF?), `you-hungry` (YOU HUNGRY?), `you-ok` (YOU O-K?), `you-understand` (YOU UNDERSTAND?), `you-want-more` (YOU WANT MORE?)
- Signed sentences:
  - ME TIRED.
  - WHY?
  - BABY NOT SLEEP!
  - ME SICK.
  - SORRY! YOU NEED HELP?
  - NO, FINE. THANK-YOU.
  - YOU HUNGRY?
  - YES! THANK-YOU!
  - EAT, EAT!
**Numbers and time** (25 signs)

- Signs: `one` (ONE), `two` (TWO), `three` (THREE), `four` (FOUR), `five` (FIVE), `six` (SIX), `seven` (SEVEN), `eight` (EIGHT), `nine` (NINE), `ten` (TEN), `time` (TIME), `now` (NOW), `later` (LATER), `tomorrow` (TOMORROW), `yesterday` (YESTERDAY), `day` (DAY), `week` (WEEK), `morning` (MORNING), `night` (NIGHT), `good-morning` (GOOD MORNING), `good-night` (GOOD NIGHT), `see` (SEE), `see-you-later` (SEE YOU LATER), `see-you-tomorrow` (SEE YOU TOMORROW), `how-many` (HOW-MANY)
- Signed sentences:
  - YOU HUNGRY? EAT NOW?
  - NOT NOW. LATER.
  - O-K!
  - GOOD NIGHT!
  - GOOD NIGHT. I-LOVE-YOU.
  - BYE! SEE YOU TOMORROW?
  - YES! SEE YOU TOMORROW!
