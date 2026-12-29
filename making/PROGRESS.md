# Progress

The record of the work, one entry for each finished step. Branches: `next` holds all finished steps, each step is made on `step/<id>` and merged into `next` when its checks pass. `main` is the live page and changes only when the owner says so. Nothing personal in this file: the repo is public.

## The queue
| | Step | State |
|---|---|---|
| A | Mouths mended | done |
| B | Feed parent, baby or both | done, check point 1 |
| 1 | Bigger island: a sixth place, the desert, between farm and savanna | done |
| 2 | Desert scenery | done |
| 3 | Desert animals and babies | done |
| 4 | Desert sounds, food, activities | done |
| 5 | Desert: train, walking, night, full check | done, check point 2 |
| 7 | Air on the mountain top | done |
| 8 | Sea as a stop | done |
| L1 | Who is lost? | done |
| L2 | Bedtime ending | done |
| T1 | Town: ground, roads, outsides of the buildings | done |
| T2 | Town: people | done |
| T3 | Town: vehicles | done |
| T4 | Town: the running day | done |
| T5 | Town: crossing the road, bus ride | done |
| T6 | Town: shop | done |
| T7 | Town: school and school bus | done |
| T8 | Town: train, walking, night, full check | done, check point 3 |
| T10 | Town: home | done |
| T11 | Town: hospital and ambulance | done |
| T12 | Town: fire station, fire truck, full check | done, check point 4 |
| S1 | Beach scenery | done |
| S2 | Beach animals and babies | done |
| S3 | Beach sounds, food, activities | done |
| S4 | Beach: train, walking, night, full check | done, check point 5 |
| D1 | Dinosaur land and the way in | done |
| D2 | Five dinosaurs and babies | done |
| D3 | Dinosaur sounds, food, activities | done |
| D4 | Walking, night, full check of the whole world | done, check point 6 |
| F | Loose ends: way in from the main menu, town waits, heads, mouths in the sea | done, check point 7 |
| V | The voice: every line said again with the right sounds | done, check point 8 |

Limits for a place: under 1.1 million triangles, about 100 to 115 MB of picture memory, under 7 MB to load, one place in memory at a time.

## Step A, mouths (24 December 2026, commit c75bb05)
23 models got a new mouth. Measured triangles: jungle 1,056,272, farm 976,592, savanna 905,883, ice 610,359.
Not checked: a real iPhone.

## Step B, set-up and feeding (24 December 2026, game commit f81c33c, check point 1)
**Done**
- `feed.js` is the feeding for the game and the island: food goes to whoever it is dropped on or whoever is tapped, parent or baby (the lioness too). The nearest one opens its mouth and looks. Own bite size and own hearts, the food comes back, the hand points at somebody still hungry, a small happy moment when all are full. One fed counts as done. Home, or another button, stops it at any time.
- Hen and chicks peck from the bowl. Every animal has an owner for its jaw, so two animals never wait on the same one.
- Two new spoken lines in the same voice: "Look, somebody is still hungry!" and "Everybody is full. Well done!"
- `aw.py mouths` skips animals with no jaw bone and names them (ice: whale; sea: octopus, whale, turtle, seahorse, jelly, crab, reef).
- Lion, lioness, tiger: the notch in the lower lip is gone at the first try. The long teeth lean a little more forward.

**Measured**
- `feedtest.py` fed 140 families with real taps and drags: six worlds, and the four island places from above and on foot, each 390x844 and 844x390. No errors, nobody hidden. After the last change to `feed.js` 7 of the 28 rounds were run again, no errors.
- Island at 390x844, triangles and picture memory: farm 974,900, 100 MB; savanna 904,499, 114 MB; jungle 1,021,782, 96 MB; ice 556,873, 100 MB. Feeding adds nothing to this. The map's textures are the same before and after a visit.
- To load, not compressed: farm 7.8 MB, sea 10.7, savanna 6.4, jungle 6.4, ice 6.1, air 4.7. Farm and sea were over 7 MB before this step.

**Not finished or not checked**
- The tag `check-1` is not on GitHub: the workspace may push branches but was refused (403) for tags. Check point 1 is the commit named "Check point 1" on `next`.
- A real iPhone. How easy it is for a small child is a guess.
- Whale, octopus and turtle have no jaw bone: they turn to the food, but the mouth stays shut.
- On foot the baby sloth is partly behind its mother's arm from some sides. It can still be fed.

**For later steps**
- A new animal is fed without extra code. One that eats from a bowl needs a line in `PECK` (`feed.js`); a baby that stands badly needs one in `SPOTS`. Then run `feedtest.py`.
- Steps 7 and 8: air and sea are only tested in the main game. Feed them on the island too, above and on foot. The sea needs to get under 7 MB.

## Step 1, bigger island (24 December 2026, game commit 705e836)
**Done**
- Six places: farm, desert, savanna, jungle, beach, ice. The desert is dunes, palms and a pool seen from far away. A tap on it says "The train will go there soon!".
- New sizes are in `ISLAND.md`. Inside a place nothing moved; the station is as far from the middle as before.
- To make room for the bigger ring: the place straight across the island is not drawn from inside a place, nothing behind the camera is drawn (dolphins too), no trees on the steep ridges, fewer of the heaviest trees between the places.

**Measured** (most triangles seen from above, on foot looking all round, and on the train)
- 390x844: jungle 1,012,898, savanna 974,195 or less, farm 928,632 or less, ice 810,397 or less. 844x390: jungle 1,077,858, savanna 1,032,866, farm 977,213, ice 925,869 or less ("or less": measured before the last trim).
- Trains both ways round between the four open places, day and night: no errors. Textures on the map after a whole round: 8.
- All 20 animals reached on foot and every family fed, 390x844 and 844x390, no errors. Random walk of 6,000 moments in each place: never inside anything solid. The main game still opens.
- No new pictures or models, so picture memory and the size to load are as in step B.

**Not finished or not checked**
- A real iPhone.
- The start picture `island/cover.webp` still shows the smaller island.

**For later steps**
- The jungle has about 22,000 triangles left when the phone is sideways. Anything new on the island that is seen from every place counts there first.
- Step 5: take a new `island/cover.webp` when the desert opens.
- A place across the island (three further) is hidden behind the mountain; a new place higher up (step 7) must show it again.

## Step 2, desert scenery (24 December 2026, game commit 25ac8c6)
**Done**
- `desert.js`, `making/worlds/desert.json`, and the sculpts that start with `d` in `env3.h`. No animals yet. The desert is not on a menu and not in `READY`: open it with `app.open('desert')` in the main game or `app.travel('desert')` on the island, with `?test=1`.
- Seven dunes to walk over, an oasis with date palms, a rock arch to walk through, a woven tent, a well, desert roses and small flowers, footprints. No cactus.
- Ten things answer a tap, each with a spoken line: oasis, date palm (dates fall), rock arch, tent (the lamp lights up), well (the bucket goes down and comes up), dust swirl, flowers, footprints (they walk again), campfire (burns for a moment by day), dune (sand slides).
- Night: about 5,000 extra stars, the Milky Way, a campfire, a lamp in the tent.
- `island/land.js`: the far-away dunes have a softer front, because up close from the desert they looked cut off. Same number of triangles.

**Measured** (scenery without animals, on the island, most triangles in the views tried)
- 390x844: 596,980. 844x390: 678,235. So about 420,000 are left for the animals when the phone is sideways.
- One small picture (the rug, about 1 MB in memory). To load: 1.9 MB with the sounds that are there now. Textures on the map 8 before and 8 after.
- Tapping by position at both sizes, day and night: every one of the ten kinds answered with its own line, no errors.
- Walking (switched on only for the test): the dune tops, the arch, the tent, the well and all five animal places can be reached from the front.
- The six worlds of the main game and the four open places by train still open, no errors.

**Not finished or not checked**
- A real iPhone.
- The sound of the place is the wind recording of the air world (public domain, already in the credits), filtered lower. Splash has no recording here yet: a drop is played.
- `pic/desert.webp` does not exist yet (step 5), so the loading screen asks for a missing picture.

**For later steps**
- Step 3: `SPOTS` in `desert.js` keeps five places free: camel by the water, fennec at the foot of the dune, meerkats and tortoise in front, ostrich on the open sand on the right. Nothing is strewn there. Give walkers a `free` that keeps them out of the pool, tent, fire and well.
- Step 4: `sound/desert.json` is made again by `aw.py sound desert`; add a splash to `clips`, and say in the credits that the wind is also used in the desert.
- Step 5: for walking, this worked in the test: `desert: { start: [-.4, 12.2, PI + .1], soft: ['reed', 'lily1', 'drygrass0', 'drygrass1', 'dBloom0', 'dBloom1', 'dBloom2'] }` in `WALKS`.

## Step 3, desert animals and babies (24 December 2026, game commit 088a6af)
**Done**
- `making/sculpt/beasts4.h`: camel and calf, fennec fox and kit, meerkat and pup, ostrich and chick, tortoise and hatchling. All ten have a mouth from `mouth.h`.
- They stand on their five places in `desert.js`, walk, run and graze. The camel moves both legs of one side together, the ostrich's heel folds backwards, the meerkats stand upright and run on four legs. Two more meerkats belong to the group (`w.extras`).
- `core.js` (`LAND`, `EYES`, and three new numbers for a walker: `hock`, `x1`, `pace`) and `land.js` (`LOOK`).

**Measured** (on the island, most triangles in the views tried, animals and scenery together)
- 390x844: 755,482 from above, 735,792 on foot. 844x390: 832,660 from above, 816,903 on foot.
- Picture memory: about 105 MB on the scale used for the other places (this count gives 116 MB, and gave 11 MB too much for the other four).
- To load, not compressed: 6.1 MB. Pictures made and looked at for all ten: three sides, mouth shut, half and wide open, walking, running, grazing, day and night, both ways up.
- 6,000 moments of roaming: nobody in the pool, tent, fire, well or at the train.
- Textures on the map after leaving the desert: 8, as before.
- Farm, savanna, ice and jungle on the island and air and sea in the main game still open, no errors.

**Not finished or not checked**
- A real iPhone.
- Feeding is not tested in the desert: there is no food yet (step 4).
- The animals have no names, lines, sounds, food, special move or button pictures yet, so a tap on one gives an error until step 4 fills `animals` in `desert.json`. The desert is still on no menu.

**For later steps**
- Step 4: fill `animals` in `making/worlds/desert.json`, then `aw.py data desert`. About 0.9 MB is left to load for sounds, foods and the burrow, and about 265,000 triangles when the phone is sideways.
- Step 4, tortoise into its shell (tried, it works), in `b.pose`: neck bone z -.40, head z -.10 and a touch lower, whole body down by .24 times its size, the four legs scaled to .62 with x times .72, y +.06, z times .80.
- Step 4, meerkats: one on guard stays upright, the others in `w.extras` can go into the burrow. The burrow itself is still to be made.
- Step 5: run `feedtest.py desert` in all views once more after walking is switched on.

## Step 4, desert sounds, food, activities (24 December 2026, game commit 13139b7)
**Done**
- 25 new spoken lines, five foods (thorny twig, dates, beetle, grass with seeds, leaves with a flower), 15 button pictures.
- Special moves: the camel walks to the water and drinks; the fennec fans its ears, warm air floats up and a round picture shows the small-eared arctic fox; one meerkat calls and the others pop into a burrow (new, behind them); the ostrich runs two rounds; the tortoise and hatchling pull into their shells.
- Real recordings: camel, fennec, meerkat, ostrich snort, tortoise honk, water splash. Each page was opened, credits are in `index.html` and `island/index.html`, the files in `making/recordings/desert-*`.
- `aw.py`: `voice` (smaller voice lines) and `again` (a very short call, played twice).
- Scenery moved a little: one date palm, one young palm and one flower patch, which stood before the camera. A long neck in front of the animal we look at is hidden.

**Measured**
- `aw.py test desert`: OK for all five, 31 things tapped, all with a line. The only error is the missing `pic/desert.webp` (step 5).
- `feedtest.py`: every parent and baby fed by tap and by drag, main game and island from above, 390x844 and 844x390.
- To load, not compressed: 6,939,503 bytes (limit 7 MB). Most triangles seen on the island: 761,872 upright, 841,577 sideways.
- Textures on the map 8 before and 8 after. The step adds no lasting picture; the small arctic fox picture is let go after the move. So about 105 MB of picture memory, as in step 3 (not counted again).
- Farm, savanna, jungle and ice open on the island, no errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the sounds: they were chosen by their pages and by pictures of the sound, and their loudness was measured.
- No free recording of the deep call of the ostrich was found, so it snorts. The credits say so.
- On foot nothing is tested: walking in the desert is switched on in step 5.

**For later steps**
- Step 5: only about 60 KB is left to load in the desert. The cover picture is not in this number, but keep it small.
- Step 5: look at the ostrich run, the camel at the water and the burrow on foot, and run `feedtest.py desert foot` both ways up.

## Step 5, the desert joins the island (24 December 2026, game commit ab28c2a, check point 2)
**Done**
- The train stops in the desert: `READY` in `island/main.js`, the spoken line `i_desert`, `pic/desert.webp`. The other voice lines are untouched.
- Walking in the desert: `WALKS` in `island/walk.js`, with two new settings, `sight` and `stand` (see `ISLAND.md`).
- New start picture `island/cover.webp`, with all six places.
- Mended: a child who went to a thing from behind could stop in front of it and nothing happened (seen at the tent, the same code for every place); the ostrich ran behind the palms when met on foot; the whirlwind could cover the whole picture on foot, now it fades close by; the place pictures on the map no longer stick out of the screen.

**Measured** (at 390x844 and 844x390)
- Most triangles in the desert: 755,565 upright, 833,377 sideways. Jungle, the heaviest place: 1,022,678 and 1,080,346.
- Train from the map, from the farm and from the savanna, then on to the ice and the jungle: no errors. Textures on the map 8 before and 8 after.
- On foot: all five animals reached by tap and by joystick, all four activities finished, all ten kinds of things and the train answer. Three random walks of 6,000 moments: never inside anything solid or an animal.
- `feedtest.py desert`: above, on foot and in the main game, both ways up, every parent and baby by tap and by drag, no errors.
- Farm, savanna, jungle and ice on foot: every animal, every kind of thing and the train reached, no errors. All six older worlds open in the main game.
- To load, not compressed: 6,939,503 bytes as in step 4. The cover picture (107 KB) is not in this number; it is loaded with the map.

**Not finished or not checked**
- A real iPhone. How easy walking in the desert is for a small child is a guess.
- Nobody has listened to the desert sounds yet.
- Picture memory was not counted again: about 105 MB as in step 3, nothing lasting was added.
- Sideways, a baby that stands close can be partly behind the round buttons during a special move.

**For later steps**
- The jungle has about 20,000 triangles left when the phone is sideways. Step 7 must not add far-away scenery that is drawn from the jungle.

## Step 7, air on the mountain top (24 December 2026, game commit 4997a62)
**Done**
- The mountain has a green hollow just below its peak (`island/top.js`): a flower meadow for butterfly and bee, rocks and the snowy peak behind it against the wind, the tree of owl and bat, the eagle's nest on a low ledge, a kite, clouds, a rainbow, at night a moon. In front one looks down on the whole island.
- The way up and back is a hot-air balloon (`island/balloon.js`). It comes down in the place where the child is, and a white cloud hides the loading, as the tunnel does for the train. Every ring place has its landing spot in `FREE`. On the map one taps the mountain or its picture.
- `air.js` lends its animals, tree, kite and balloon to the hollow. In the main game it looks the same as before: same triangles, same positions.
- Walking on the mountain: `WALKS.air` in `island/walk.js`, with the new setting `edge` (nobody walks over the edge). Flyers come to a place where a child on foot can meet and feed them.
- New sound: the burner of the balloon, a real recording (Heigh-hoo, freesound 167896, CC BY 3.0). Its page was opened, the credit is in `island/index.html`, the file is `making/recordings/air-burner.mp3`.
- New start picture `island/cover.webp`, with the hollow and the balloon.

**Measured** (at 390x844 and 844x390)
- Most triangles on the mountain: 734,457 upright, 787,719 sideways, day and night, from above and on foot. Most on a balloon ride: 1,057,400, going up from the jungle, sideways.
- Picture memory, own count: 28 pictures, 84 MB, and 10 MB of shapes. Textures on the map 8 before and 8 after.
- To load for the mountain, not compressed: 4,725,518 bytes, without the island itself.
- `feedtest.py air`: from above and on foot, both ways up, every parent and baby by tap and by drag, no errors. `aw.py test air`: OK for all five.
- On foot: all five families reached by joystick, everything to tap by day answers, and so does the balloon. A random walk of 6,000 moments each way up: never inside anything solid, an animal or over the edge.
- Balloon up and down with farm, savanna, desert, ice and jungle, no errors. All older worlds open in the main game, no errors.

**Not finished or not checked**
- A real iPhone. How easy the balloon and the walking are for a small child is a guess.
- Nobody has listened to the burner; it was chosen by its page and a picture of the sound.
- The moon on the mountain was looked at, but not tapped in a test.
- Seen from the other places the mountain still has its old pointed peak, so that nothing is added to what they draw.

**For later steps**
- A new place on the ring needs a line in `FREE` in `balloon.js`, on open ground, and a look at the landing.
- The jungle has about 40,000 triangles left on a balloon ride and 20,000 when one looks round, sideways.
- Step 8: the sea can use the same way in as the mountain, the `high` branch in `travel` and `enter` in `island/main.js`.

## Step 8, the sea as a stop (24 December 2026, game commit 65bd612)
**Done**
- A small yellow submarine (`island/submarine.js`) goes from the shore of every place, and from the mountain, to the bottom of the sea and back. It comes up in front of the place, the child sits inside under the glass, it sinks slowly past the old ship and stops on the sand. Bubbles hide the loading. On the map one taps the submarine or its picture.
- The sea on the island (`island/deep.js`): `sea.js` with a night, the submarine always in view from above with its lamp on at night, and a tap on it or on the round button shows all places to go back to.
- Swimming in first person, slower than walking, inside a ring of rocks and coral. Nobody can swim out of it. The whale comes lower while the child swims, so that it can be met too.
- The sea was made lighter: from 10.7 to 6.6 MB. The five animals have pictures of 1024 instead of 1536, seahorse, jelly, crab and reef fish have 512 and fewer triangles, shapes are better packed, the voice lines were made again at a lower rate. The recordings are untouched. The main game uses the same lighter files.
- The voices of shark, octopus and turtle: the game says that they have none. The motor and the bubbles are made by computer, as before; the credits say so.
- New start picture `island/cover.webp`, with the submarine.

**Measured** (at 390x844 and 844x390)
- Most triangles in the sea: 908,000 from above, 977,461 while swimming. Most on a submarine ride: 1,089,360, coming up in front of the jungle, sideways.
- Picture memory in the sea, own count: 29 pictures, 90 MB, and 8 MB of shapes. Textures on the map 8 before and 8 after every trip.
- To load for the sea, not compressed: 6,594,644 bytes, without the island itself.
- `feedtest.py sea`: from above and swimming, both ways up, every parent and baby by tap and by drag, no errors. All four activities of all five families finished, above and swimming, some by day and some by night.
- All five families reached by tap and by joystick, both ways up. A random swim of 6,000 moments each way up: never inside anything solid or over the edge.
- Down and up with farm, desert, savanna, jungle, ice and the mountain, no errors. Balloon and train look as before. All older worlds open in the main game, no errors.

**Not finished or not checked**
- A real iPhone. How easy the submarine and swimming are for a small child is a guess.
- Whale, octopus and turtle have no jaw, so their mouths stay shut when they eat.
- Nobody has listened to the new voice lines (`i_sea`, `i_swim`) and the sea lines that were made again.
- `aw.py test sea` calls the whale incomplete: its song is longer than the test waits. It did so before this step. With a longer wait it finishes.
- Tapped only while swimming, not from above: the reef fish and the anemones.

**For later steps**
- The jungle has about 10,000 triangles left on a submarine ride, 20,000 when one looks round, sideways. Nothing may be added to it, nor to what is seen from it.
- A new place on the ring needs nothing for the submarine, but look at it once from the water.
- Bedtime can use the night of the sea (`w.n`), which is there now.

## Step L1, who is lost? (24 December 2026, game commit c7e9dee)
**Done**
- An animal stands in the wrong place and the child takes it home: penguin on the farm, sheep in the savanna, camel on the ice, tiger in the desert. How it works: `ISLAND.md`, "Who is lost?". The code is `island/lost.js`.
- It asks where the animal lives, with two pictures. The wrong one only tells something about that place. Then the animal goes ahead to the train, rides on a new open wagon, gets off at home and goes to its little one. Hearts, "Thank you for helping!", and that is the end. Each animal once until the page is opened again.
- It works from above and on foot, by tap and with the joystick. The child can stop at any time. No animal is said to be sad or afraid: it "went for a very long walk".
- 24 new spoken lines in the same voice. The animals' own sounds are the recordings that were there already.
- Mended: the helping hand while feeding (step B) never appeared, in the game and on the island. A picture of the type svg does not know `.hidden`. Now it shows.

**Measured** (at 390x844 and 844x390)
- Whole story from start to end: each of the four animals from above and on foot, both ways up, by day and by night (8 rounds, not every mix), no errors. Textures on the map 8 before and 8 after.
- Most triangles with a guest: farm 1,017,909, savanna 1,008,008, desert 870,199, ice 678,568, sideways, looking round and on the balloon and submarine. In the whole story with the train ride home the most was 1,083,538 (tiger, desert to jungle, sideways), and 803,165 for the camel on the ice.
- To load, not compressed, with the guest and all its lines, without the common sounds that come once with the island: farm 6.57 MB (was 7.61), desert 5.99 (was 6.88), savanna 6.31, ice 6.00. In the main game, common sounds included and no guest: farm 6.75 MB (was 7.80), desert 6.05 (was 6.94). Only if the common sounds are counted a second time for the island is the farm at 7.11.
- How: the shapes of the farm and the desert and of their animals are packed better (`lighten.mjs scenery` and the new `pack`). Every triangle was compared with before: none differs. Pictures of the farm before and after: at most 6 of 1,316,640 pixels differ by more than 2 of 255. Desert: at most 302, where two surfaces touch, not to be seen. No sound was touched.
- Picture memory, now counted from what the page really asks of the graphics card (390x844): savanna with its guest 144.9 MB in all, before 151.2. On the scale used in the older entries, which leaves out the picture for the shadows (33.6 MB), that is 111 MB, before 118. Farm with its guest 98 MB on that scale. How: a helper picture of 6.3 MB, needed once at the start to make the light, is now let go (`island/main.js`). This helps every place on the island. The light in the picture is the same.
- Stopping while it asks, on the way and at the happy moment, visiting another animal on the way, leaving with the train without it, coming back: all fine. With the joystick never inside anything solid.
- `feedtest.py` again in all seven places, one view each: no errors. After the packing again on the farm and in the desert, and one whole story with each of the four animals. All six worlds of the main game open.

**Not finished or not checked**
- A real iPhone. Whether a small child understands the two pictures is a guess.
- Nobody has listened to the new lines.
- Sideways and from above, the guest on the farm and in the desert stands partly behind the round buttons at the bottom. Its own button on the right is always free.

**For later steps**
- A new world can be packed the same way before its size is counted: `node src/lighten.mjs scenery WORLD` and `pack NAME...`, about a fifth smaller, nothing changes. Savanna, ice, jungle and air are not packed yet.
- Idea: the shadow has a second picture of 16.8 MB that nothing reads. The main game also keeps the helper picture of the light (6.3 MB).
- Step L2: do not start bedtime while `app.lost.phase` is anything but empty or `here`, or finish the story first.
- Every step that adds a place on the ring may add a guest: see `ISLAND.md`.

## Step L2, bedtime ending (24 December 2026, game commit 19e5b41)
**Done**
- After 11 minutes the sun goes down in one minute, while the child plays on. At the next free moment the train goes home (the balloon on the mountain, the submarine in the sea), all animals yawn, each family gets a good night, and then it slowly gets darker and darker while the last family yawns. A sleeping moon stays. How it works: `ISLAND.md`, "Bedtime". The code is `island/bed.js`.
- It does not cut in while the child feeds, plays with an animal or is in "Who is lost?". Only if nobody has touched anything for 15 seconds (an open animal) or 45 (feeding, "Who is lost?") does it begin there too.
- The whale, the octopus and the turtle have no jaw: they stretch, shut their eyes and let bubbles go. Owl and bat wake up. Zebra, horse, elephant and giraffe sleep on their feet, their little ones lie down.
- 9 general spoken lines and a good night for each family, in the same voice.
- A grown-up holds the moon for 2 seconds to play again. `/island/?bed=1` shows bedtime after one minute.
- Mended on the way: at night the far edge of the sea was a white band behind the train. It now has the colour of the night.

**Measured** (390x844 and 844x390)
- `bedtest.py`, from the sunset to the moon: all seven places both ways up, 25 good rounds, from above, on foot, from the map, with an animal open, while feeding and in "Who is lost?", by day and with night already on. No errors in the last round of each. Not every mix.
- No jump of light: the sun moves at most 0.001 of the way in a step of 1/20 second, the darkness 0.0015. The sound of the day and of the night fade by the same slow numbers (read from the code, not listened to).
- Most triangles in the good night: jungle 1,091,580, farm 1,002,949, savanna 988,489, sea 965,275, desert 864,881, air 815,593, ice 666,963, all sideways. The tiger's story that ends in the jungle 1,067,880.
- To load at bedtime: 0.29 MB more than the place itself, so the farm comes to about 6.9 MB. Nothing of it is asked for before (looked at in a tour of all seven places). Picture memory is not touched, and at the end the place is let go (5 textures left, 7 on the map).
- Moon: a tap and 1.3 seconds of holding do nothing, 2 seconds open the game again.
- A tour of all seven places by train, balloon and submarine and `feedtest.py` on the farm and in the sea of the main game: no errors.

**Not finished or not checked**
- A real iPhone. Nobody has listened to the new lines. How it feels to a small child, and if 12 to 15 minutes is right, is a guess.
- In the desert, sideways, leaves of a palm hang in front of the ostrich.
- The main game (not the island) has no bedtime.

**For later steps**
- The full checks of the town, the beach and the dinosaurs (T8, S4, D4) must join bedtime: see `ISLAND.md`, "A new place joins".
- The jungle has 8,000 triangles left at bedtime. Nothing more may be added there.
- Ideas: a soft lullaby, or a place where a grown-up sets the time.

## Step T1, town: ground, roads, outsides of the buildings (25 December 2026, game commit 3bf4b05)
**The place, checked first with simple boxes**
- The idea of a bridge with its own train stop works. The town does not fit on the ring, so it stands on its own small island, and its railway is a circle of its own over a stone bridge, seen on the map between ice and farm. Every ride there and back was tried: train, balloon and submarine.
- It is not open yet: a tap on it on the map says "The train will go there soon!". Open it with `app.travel('town')` and `?test=1`. Step T8 opens it.

**Done**
- `island/town.js` (plan, ground, roads, bridge, park, taps, night), `island/houses.js` (six buildings), `island/street.js` (lamps, traffic lights, bus stop, fountain, playground), `island/kit.js` (building blocks and one material for bricks, roof tiles, paving, glass and lamps), `island/townfar.js` (the town on the map). See `ISLAND.md`, "The town".
- A road that goes in a loop with two lanes, pavements, one crossing, traffic lights for cars and for people that change by themselves, a bus stop, a platform, a small park. Two homes, shop, school, hospital, fire station. Signs show pictures. No real signs or names; the hospital has a heart with a plaster and the letter H.
- All doors really open, and the two halls of the fire station are empty rooms, 3 wide, 3.3 high and 7 deep.
- Eleven kinds of things answer a tap with a spoken line.
- Night: lit windows, street lamps, stars. Every building can be switched on its own.

**Measured** (390x844 and 844x390, day and night)
- Most triangles in the town: 259,938 upright, 265,124 sideways, train included. The first guess for ground and buildings was 550,000, so about 830,000 are left for people and cars.
- Picture memory: the town adds no picture at all, everything is drawn by the material. Textures on the map after a trip are the same as after a trip to the farm (7).
- To load, not compressed: 0.82 MB with the common sounds.
- The map: 434,000 triangles. The mountain top, sideways: 773,000. In the six places and in the sea the town is not drawn, so they are as before (jungle on arrival by train 1,055,260).
- Rides with ice, farm, savanna, desert, jungle, mountain and sea on the other end, no errors. All six worlds of the main game open, no errors.
- Tapped by position, both ways up, day and night: every thing answered with its own line (the bridge only sideways, because upright it is hardly in the picture).

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the new voice lines (`sound/town.json`).
- No sound of its own: the sea of the map is played.
- Walking and bedtime are not switched on in the town (T8). The rooms behind the doors are not there yet: one sees a flat window colour.

**For later steps**
- T2 and T3: `lane(s, d)` in `town.js` gives any spot and direction on the road, `offRoad(x, z)` how far a spot is from its middle, `PLOTS` where the buildings are, `out` and `doors` in `houses.js` where one stands and what opens. A car may be 2.1 wide, a bus 2.3 wide and 3.1 high; the arms of the traffic lights hang at 3.4.
- T3: cars drive on the right, so the outer lane (d = 1.4) goes to growing s and the bus door is on the side of the bus stop. `w.traffic.cars` is go, slow or stop; `w.traffic.hold` stops the clock of the lights.
- T4: `w.lit.shop = 0` keeps a building dark at night, `userData.time(h)` of the school sets its clock.
- T8: add `town` to `READY`, `WALKS` and `src/bed.py` (there are no animals, so bedtime needs a way of its own), the line `i_town`, `pic/town.webp`. The map of `walk.js` is 54 x 42 steps, the town needs about 76 x 52. Sideways the town is below the edge of the picture when the map opens: turn the first view or go further back. New `island/cover.webp`.
- T4 and T8: find a real recording of a quiet street.

## Step T2, town people (25 December 2026, game commit 7d95eb8)
**Done**
- `island/people.js` (who there is, colours, movements) and `models/p/` (10 heads, 13 bodies). Man, woman, boy, girl, baby, grandfather and grandmother on one skeleton of 28 bones. Grown-ups share all heads, bodies and clothes: every face can do every job.
- Three more faces for grown-ups: a man with a beard, a woman with curls, a woman with a headscarf. Six skin tones, seven hair colours, clothes in any colour. All of them invented.
- Work clothes: shopkeeper, teacher, doctor, nurse, firefighter (helmet), driver (cap). Plain clothes without any badge, name or logo.
- Stand, walk, wave, sit, carry a thing in both hands, walk hand in hand. They also blink, smile, look at somebody and talk (`p.jaw`).
- Feet that stand keep their spot in the world, hands that hold are led to the thing they hold. Skirts, aprons and coats are laid over the thighs of somebody who sits.
- Mouths come from `sculpt/mouth.h`, looked at shut, half and wide open from the front, the side and between, all ten heads.
- How to use and to make them: `ISLAND.md`, "The people of the town". Checks: `peopletest.py`, `peopletown.py`.

**Measured** (all 13 people of the family and the jobs)
- A person has 9,500 to 11,800 triangles. The town with 13 people walking in it: at most 394,800 upright and 414,100 sideways, day and night, shadows and train included. So about 680,000 are left for rooms, cars and guests.
- Picture memory: 69 MB for all 13 people with 20 different heads and bodies, about 3 MB for each part. The town itself has none. A part that two people share counts once.
- To load: all 23 parts 4.3 MB, with the town itself 5.1 MB, of 7.
- A standing foot moves at most 1.0 hundredth of a unit (a man is 2.2 units tall). The front of a shoe dips at most 1.2 hundredths into the ground when the heel comes up.
- Hand in hand: the middles of the two hands stay within 3.8 hundredths of each other, man and baby 6.8 at the worst moment of a turn. A grown-up bends down a little for the baby.
- Pictures given back when the people leave: the map has 7 textures afterwards, as after a trip to the farm.
- The six places, the mountain top, the sea and the six worlds of the main game open as before, no errors. The sculptor for animals gives exactly the same animal as before (bat, compared byte for byte).

**Not finished or not checked**
- A real iPhone.
- Nobody stands in the town yet: that is T4. The checks put them there themselves.
- The limits for stretched cloth in `peopletest.py` were chosen after looking at the pictures. Sitting in a skirt, an apron or a long coat stretches cloth the most.
- They do not walk around each other or around things by themselves. No running, no stairs. No voices yet.
- The edges of some shirts and the yellow hair band are a little ragged from very near.

**For later steps**
- Limit for T4 to T8: about 30 MB of picture memory and 1.9 MB to load are left if all 13 are there at once. Let people share parts: another skin tone, hair and cloth costs nothing.
- Give back: `p.dispose()` for each, then `await forgetPeople()` when the town closes.
- T3: a seat for somebody who sits is the height of its top (a bench .5, for a child .34). T4: `p.go()` walks in a straight line, so rooms need way points. T5: grown-ups hold their hands on the wheel by themselves only if a target is given: the arms take targets inside `update`, see `hk` there.
- Ideas: a push chair, a school bag, a bow for the dress.

## Step T3, town vehicles (25 December 2026, game commit bc0c5c5)
**Done**
- `island/cars.js` (car in any colour, town bus, school bus, ambulance, fire truck, and how they drive) and `island/shell.js` (makes smooth hollow bodies from an outline). How to use them: `ISLAND.md`, "The vehicles of the town".
- Wheels turn and steer, all doors open, the insides have seats, a steering wheel and room for people. Head lamps with light on the road at night, brake lamps, blinkers, lamps on the roof. The school bus has red lamps and a stop arm with a white hand. The ambulance has a bed, the fire truck a ladder. All signs and stripes are invented; no brands or badges.
- People can sit in them and a driver holds the wheel (`grips` in `people.js`).
- `Traffic` keeps the distance between vehicles and stops them at the crossing.

**Measured** (390x844 and 844x390, day and night, `cartown.py`)
- All seven (three cars and one of each other kind) went round the loop at least twice in 95 simulated seconds. Each of them was once the first at a red light: it stood .37 before the line and drove on at green. Nobody crossed the line at red (18 crossings).
- Two bodies never came nearer than .27. A wheel slips sideways at most .06 a second. In the bends a corner of the long ones hangs up to .20 over the pavement.
- Triangles: car 18,600, town bus 22,700, school bus 25,900, ambulance 17,600, fire truck 22,900. All seven 145,000, drawn once (the first guess was 150,000). With their shadows, seven drivers and the train, the town has at most 517,000 sideways and 395,000 upright (without the vehicles and drivers 258,000 and 224,000 in the same views).
- No pictures and nothing to load, apart from 64 KB of program. Shapes and textures are given back when they go (map: 7 textures afterwards, as before).
- All seven places and the town open with no errors. The people of the town measure as before (woman and driver). The files of the main game were not touched.

**Not finished or not checked**
- A real iPhone.
- The vehicles are silent: no engine, horn, door or siren yet.
- Nobody drives in the town of the game yet: that is T4. The checks put them there themselves.
- Vehicles do not look out for people. Getting in and out is not shown: somebody is put on the seat.
- The bed and the ladder do not move by themselves yet.

**For later steps**
- T4: people keep .3 away from the kerb in the bends. 13 people and seven vehicles with drivers together were not measured; added up it is about 670,000 sideways (a sum, not a measurement).
- T4 or T5: find real recordings of an engine, a bus door, and a short soft siren that can be turned off.
- T5: hold the light with `w.traffic.hold = 'stop'` and wait until every `v` of a vehicle near the crossing is 0 before anybody crosses. Seats of the bus: `a` to `e`.
- T7, T11, T12: `flash`, `bed`, `ladder`, `open('back')` are ready. By its measures the fire truck fits in a hall of the fire station (6.3 long, 2.9 high); this was not tried.
- A car behind another keeps about 1 step of distance.

## Step T4, the running day of the town (25 December 2026, game commit dbecd2e)
**Done**
- `island/day.js`, `island/paths.js`, `island/tunnel.js`, and `making/daytest.py`. How it works: `ISLAND.md`, "The day of the town".
- 13 people and 5 driving vehicles (three cars, town bus, school bus) live their day by themselves. Morning: one mother takes her son to school by the hand, two children take the school bus, the shopkeeper and the nurse come with the town bus, the shop opens. Midday: the children play ball at school, the mother shops, the father is in the park with the baby, the grandparents sit there. Evening: everybody is fetched or brought home, the shop closes. Night: homes light up and go dark when all are in, hospital and fire station stay lit, the doctor still looks out.
- The button has four hours: it shows what comes next (sun, setting sun, moon, sun). In all other places it works as before.
- People, cars and buses answer a tap: they wave, and the voice says who they are.
- New: a side road into a tunnel at the back on the left, so that vehicles can come and go without appearing from nowhere. It was not in the plan.
- Sounds: engine, bus door, house door, all real recordings (CC0). 22 new spoken lines.

**Measured** (`daytest.py`, time without drawing, walls read again from the finished shapes)
- Four calm runs of 30 simulated minutes, each beginning in another part of the day: nobody through a wall, a person or a vehicle, no vehicles touching, nobody on the road except on the crossing while the cars stand, no child alone on the road, no bus moving while somebody gets in or out. Nearest: person to person .12, person to vehicle .21, vehicle to vehicle .22, person to wall .15 (steps between the bodies).
- No jam: longest stand of a car about 34 s (red light and side road), longest wait of a person 25 s.
- Eight more runs with the button pressed 47 to 82 times: no jam; in one of them a mother and a baby touched (0.00) for three moments. That spot was mended afterwards and the run repeated without a touch.
- Work for one moment: .1 to 1.2 ms, longest 26 ms once (four runs side by side), no slower in the last minute than in the first; memory, shapes and pictures the same before and after 30 minutes. (On this computer, not on a phone.)
- Triangles, really counted: at most 642,000 sideways and 586,000 upright in the ordinary views; 792,000 with seven more vehicles put in by `cartown.py`. Picture memory 69 MB. To load: 4.3 MB people, 1.4 MB voice, sounds and scenery, about .3 MB program.
- All seven older places and the map open and close with no errors, 7 textures on the map afterwards. `cartown.py`, `carstest.py`, `peopletest.py measure`, `peopletown.py` pass.

**Not finished or not checked**
- A real iPhone.
- The recordings and the new lines were chosen and checked by description and by their numbers. Nobody has listened to them.
- No siren: ambulance and fire truck stand in their places, nobody drives them yet. So nothing needs turning off yet.
- After eleven minutes bedtime comes in the town too, but there is no good night for the town (T8, `sound/bed-town.json` is missing).
- With a much-pressed button the day may be behind the light for a minute: the last ones still walk home in the dark.

**For later steps**
- T5: hold the light with `w.traffic.hold = 'stop'`; `w.traffic.walkers` counts who is on the crossing. The people of the day use the crossing too: ask `w.day.who`.
- T6, T7, T10: to take somebody out of the day for a game, the round of that person must pause; there is no switch for that yet. Best: a `p.guest` that the rounds wait for.
- T8: when bedtime makes it dark, the clock of the town rests by itself; everybody then goes home as at night. `WALKS` and `READY` still have no town.
- T11, T12: `w.day.cars.ambulance` and `.firetruck` are parked (`parked`, `set`). To drive: set both to false, `place()`, `cars.add()`. Siren: find a real, short, soft one, with a button to turn it off.
- Ideas: rain and umbrellas, a dog on a lead, a postman.

## Step T5, crossing the road and a bus ride (25 December 2026, game commit 4db1fbe)
**Done**
- `island/plays.js`, `making/playtest.py`, `making/src/plays.py`. How it works: `ISLAND.md`, "The games of the town".
- Crossing: stop at red, look left, look right (through the eyes of the child; if a car or bus comes, the voice says so and they wait), hold the grown-up's hand, walk at green. One line compares with animals.
- Bus ride: wave to the driver, get in, one round looking out of the window (the voice names what goes by), press the bell, get out, thank the driver. No money. One line compares with animals.
- Two new friends on the platform, a grown-up and a child. They share heads and bodies with others, so no new pictures. They answer a tap from above.
- Every step has a picture button and a spoken line. After 5 seconds a hand points, after 13 the grown-up does it alone. No points, no losing. The way back is always open.
- 28 new spoken lines.

**Measured** (`playtest.py`, 390x844 and 844x390, day and night)
- Both games run from start to end in all four views, also when nobody taps, and also with the real voice on the clock of the computer.
- With quick taps a crossing takes about 1 minute, a ride about 2. Without any tap 2 min 40 s and 3 min.
- Never: somebody on the road while the light lets cars go, a car moving on the crossing, the child on the road without the hand, the bus driving while somebody gets in.
- Three runs of 20 simulated minutes with the games begun and stopped at random during the day (`daytest.py 20 games`): nobody through a wall, a person or a vehicle, no jam, no errors. Seconds until the bus was near enough to wave: 5 to 61, mostly 20 to 35.
- An earlier run found a ride that hung for minutes: grown-up and child stood in each other's way. Mended (other places, and every walk gives up after a while); the same run is now clean.
- Triangles: at most 691,000 sideways, 624,000 upright. Picture memory 69 MB, as before. To load: 0.4 MB of voice, only when a game begins; the town itself stays about 6 MB.
- Stopped half-way five times and left for the map once: town as before, nothing left behind. Bedtime waits until the game is over.
- All seven older places, the town, the map and the main game open with no errors. `cartown.py` and `carstest.py` pass.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the new lines.
- The wait for the bus can be up to a minute when the road is full; they stand and look at the road meanwhile.
- The games start from the view from above. Joining on foot comes with walking in the town (T8). The town is still not on the map.
- Bedtime in the town still asks for `sound/bed-town.json` (404), as noted in T4: T8.
- When a ride begins at night, morning may come on the way.

**For later steps**
- T6, T7, T10: put new games into `plays.js` with the two friends. A person of the day (shopkeeper, nurse) is still not free for a game: check `p.at` and wait, or add a pause to the round.
- T11, T12: `traffic.hold = 'stop'` stops the ordinary cars at the light.
- The row has two round buttons now; more than about five will not fit upright without scrolling.

## Step T6, the shop inside and going shopping (25 December 2026, game commit f19e44e)
**Done**
- `island/shop.js` (the room), the game `shop` in `island/plays.js`, a delivery van in `island/cars.js` and `island/day.js`, `making/shoptest.py`. How it works: `ISLAND.md`, "The games of the town".
- Eight foods: bread, milk, cheese, apple, banana, egg, carrot, melon. Five are food models the game had already, three are new and made of simple pieces.
- The child gets a list of three pictures, finds them on the shelf, brings the basket to the counter, gives one coin, and says thank you. No numbers. A grown-up is always there. The shopkeeper inside is a woman, the one who walks about in the town a man.
- The van comes every morning. In the game it is seen before the shopping or after it, if there is room on the road.
- 27 new spoken lines and 1 for the van. Two real recordings, a till and coins, both CC0, with credits.
- In the evening or at night the game first makes it morning: the shop is open again.
- Mended on the way: a parent could wait at the crossing for ever while the child on the hand stood on the road already (`paths.js`, from T4). Rare; the check found it.

**Measured**
- The game runs from start to end at 390x844 and 844x390, day and night, also when nobody taps, and with the real voice on the clock of the computer (1 minute with quick taps, 3 minutes without any).
- Leaving frees the memory (`shoptest.py`, three times to the end, three times stopped inside): shapes 314 in the town, 327 inside, 314 after; pictures 102, 106, 102. After leaving for the map from inside, 7 pictures as before.
- Triangles: 78,000 inside; at most 696,000 in the town during the game. Pictures: about 5 MB more while inside, the town has 69 MB. To load: 0.4 MB, only when the game begins; the town itself about 6 MB as before.
- 90 simulated minutes with games begun and stopped at random: nobody through a wall, a person or a vehicle, no jam, no errors.
- All seven older places, the town, the map and the main game open with no errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the new lines, the till and the coins. They were chosen by their description.
- When the road is full, the van is not seen in the game. It is then left out without a word. In 12 games at random it was there in 11.

**For later steps**
- T7, T10: make the school and the hospital inside in the same way as `shop.js`. A person inside is a new `Person` that shares head and body with somebody in the town, so nobody has to be taken out of the day.
- T8: `pic/s-*` and `models/shop.json` are left out of the offline list, like everything of the island.
- Ideas, not in the queue: the shopkeeper carries the crates in from the van; the child puts the food into the kitchen at home.

## Step T7, the school and the school bus (25 December 2026, game commit 703e71a)
**Done**
- `island/school.js` (the classroom), `island/room.js` (what every new room inside needs), the game `school` in `island/plays.js`, a second school bus only for the game in `island/day.js` (`day.trip`). How it works: `ISLAND.md`, "The games of the town".
- The routine: the grown-up waves good-bye at the stop, the school bus drives to the school, hang up the bag on the hook with the star, say hello, sing, share a toy train, and home on the bus, where the grown-up waits. One line compares with animals (meerkats teach their little ones).
- A teacher and three children inside, new persons who share head and body with the town.
- The song is a real recording of a school class singing the ABC song (CC0, credited). 27 new spoken lines.
- In the evening or at night the game first makes it morning, like the shop.

**Measured**
- The game runs from start to end at 390x844 and 844x390, day and night, and when nobody taps. Once with the real voice on the clock of the computer: 3 minutes 14 seconds.
- Length: about 3 minutes 20 seconds with quick taps, 5 minutes 15 seconds without any. The two rides and the song (25 s) take most of it.
- Leaving frees the memory (`shoptest.py school`, three times to the end, three times stopped inside, once to the map): shapes 320 in the town, 332 inside, 320 after; pictures 104, 114, 104; 7 pictures on the map as before.
- Triangles: about 81,000 inside; at most 642,000 in the town during this game (the shop game still has the most, 696,000). To load: 0.6 MB, only when the game begins; the town itself about 6 MB as before.
- 80 simulated minutes with only this game, begun, tapped and stopped at random, and 40 more with all games: nobody through a wall, a person or a vehicle, no jam, no errors. An early check found the bus driving into the tunnel with the child inside; mended, and the same check passes.
- All older places, the town, the map and the main game open with no errors. The other three games still run.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the song or the new lines. The song was chosen by its description and its numbers.
- Whoever plays all four games in one visit loads about 7.4 MB in all (town 6, games 1.4). Each game alone stays under 7.
- When the road is full, the wait for the school bus is longer: the longest whole game was 5 minutes 20 seconds.

**For later steps**
- T8: bedtime in the town stops with an error in `bed.js` (it looks for animals, and `sound/bed-town.json` is missing). It was so before this step.
- T10, T11, T12: begin the rooms with `shell()` from `room.js`. There are four round buttons now, upright they fit; two or three more will need a second row or smaller buttons.

## Step T8, the town opens: train, walking, night, full check (25 December 2026, game commit 823e346, check point 3)
**Done**
- The town is open: on the map with a picture of its own, at the train stops, and in the bedtime. The first look at the map and the start picture show it.
- Walking (`island/foot.js`): the child walks alone on the pavements and in the park. Over the road only by the hand of the grown-up and on green; cars stand meanwhile.
- The doors of the home, the hospital and the fire station say "Opening soon!".
- Bedtime in the town (`island/nighttown.js`). Before, it stopped there with an error.
- A quiet street to hear: a real recording (CC0, credited). New spoken lines for the town's name, walking and bedtime.
- New checks: `daytest.py foot`, `daytest.py foot road` (the hard one: to the crossing again and again, stopped half-way), and `bedtest.py` knows the town.
- Faults that these checks found in the first version, all mended: the child waited at the kerb for ever after a stop half-way; the child was led over to a grown-up who was still on the other side; once it was led over the back road, because somebody blocked its way near a house; the child was called to the grown-up on the road when the walk ended half-way.
- Mended, from Step L2 and also on the live page: on foot, with the activities of an animal open and the phone put down, bedtime sometimes never came (`bed.js` believed the child was still walking).

**Measured**
- At most 698,000 triangles in the town. To load: about 6.1 MB. Pictures in memory give back everything: 7 on the map before and after.
- After the last change at the road: 20 random runs, 6.4 simulated hours, calm, hurried and with games. In 15 of them the child was on foot, 3 of these with the hard check. The child was never on the road without the hand and the green light, no errors.
- Real touches at 390x844 and 844x390: pin on the map, crossing, a game begun on foot, joystick at the road, back button half-way over, the train to the farm.
- Bedtime in the town from above, on foot and from the map, both ways up, day and night, and while a game runs (it waits for the end): asleep, no errors.
- The four games run from start to end. Leaving gives the memory back.
- All seven older places on foot: every animal and every thing reached, no errors (most triangles: jungle, 1,029,000 on foot, 1,021,000 at bedtime). "Who is lost?" twice to the end, bedtime in farm, desert and jungle, feeding in the ice, all six worlds of the main game: no errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the new lines and the street.
- Whoever plays all four games in one visit loads about 7.6 MB in all. Each game alone stays under 7.
- By the hand at the road: usually up to about 30 seconds until they are over, at most 37 in these runs.
- Other people sometimes brush against the child for up to a second, when it stands at the kerb or before a door where they want to go (2 of the 15 runs, both in the hard check). Once the child touched the standing ambulance by 2 centimetres.
- When the child goes to and fro over the crossing without a pause, the cars wait for a long time, up to 2 minutes. They go on afterwards.
- Seen once each in hurried runs with games, before the last change, and not again in 12 more: a grown-up on the crossing while a vehicle near it still rolled; a walker who waited 62 seconds at the side road.
- The delivery van is still missing in about 1 of 12 shop games.
- Walking very near to a person fills the picture with them for a moment, also when the grown-up takes the hand.
- The start picture sideways shows the big island, the town is cut off there.

**For later steps**
- T10, T11, T12: take away `soon` and the `doorSoon` thing of the house that opens (`town.js`). The row of game buttons is full with four when the phone is upright.
- S4, D4: a new place joins the bedtime in its own full check.

## Step T10, the home and its routine (25 December 2026, game commit 6303eee)
**Done**
- `island/home.js` (kitchen, bathroom, bedroom), the game `home` in `island/plays.js`, a family car only for this game in `island/day.js` (`day.family`). How it works: `ISLAND.md`, "The games of the town".
- The routine: the family car comes to the platform, belts on, home; wash hands, eat together, brush teeth, sleep. It ends with the lamp out and the house in the night. One line compares with animals: "The cow sleeps in the barn. We sleep in a house."
- The game makes it evening when it begins, and night when the lamp goes out.
- The doors of the two homes no longer say "Opening soon!". The hospital and the fire station still do.
- 19 new spoken lines. Three real recordings (CC0, credited): running water, brushing teeth, a car door.
- Two faults that the random runs found in the first version, both mended: the family car could be put onto the crossing while people walked there (the same code moves the school bus of the school game); the grown-up could get out of the car right where a neighbour stood.

**Measured**
- The game runs from start to end at 390x844 and 844x390, day and night, and when nobody taps. Length: about 2 minutes with quick taps. Once with the real voice on the clock of the computer.
- Triangles: at most 626,000 during this game (the town in all still 698,000 in Step T8).
- To load: 0.5 MB, only when the game begins. The town with only this game: 6.6 MB. All five games in one visit: about 8.1 MB in all (town 6.1, games 2.0). Each game alone stays under 7.
- Leaving frees the memory (`shoptest.py home`): the room is gone each time, also when stopped inside; 6 to 7 pictures on the map as before.
- Random runs after the last change: 80 simulated minutes, 45 of them hurried with only this game, 20 with the child on foot: nobody through a wall, a person or a vehicle, no jam, no errors. Before it, 40 calm minutes and 40 on foot had also passed.
- The other four games run from start to end; bedtime in the town from above and on foot; all older places, the map and the main game open with no errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the new lines and the three sounds. They were chosen by their descriptions and numbers.
- All five games in one visit are above 7 MB together, see above.
- When the road is full, the wait for the car is longer: the whole game took at most 2 minutes 30 seconds in calm runs, but in hurried runs up to 5 minutes 15 seconds.
- Seen once in a hurried run: the shopkeeper touched a wall by 4 centimetres for a moment. Not from this step, and not again.
- Upright, only the child is seen in the car, and at the table the faces are small. Sideways, the top of the grown-up's head is cut off in the car.

**For later steps**
- T11, T12: `cab()` in `day.js` for the vehicle of the game, `shell()` and `walls()` in `room.js` for the rooms.
- T11, T12: five round buttons fit upright (67 pixels each at 390 wide). With six or seven they become smaller than a small finger likes: a second row is needed. All seven games in one visit will load about 9 MB; one could forget the voice of a game when it is over.

## Step T11, the hospital and the ambulance (25 December 2026, game commit 9f060e9)
**Done**
- `island/hospital.js` (one bright room), the game `hospital` in `island/plays.js`, an ambulance only for this game in `island/day.js` (`day.help`). How it works: `ISLAND.md`, "The games of the town".
- The routine: a knee hurts, tell a grown-up, the ambulance comes, belts on, hear the heart, clean the knee and put a bandage with a star on it, three hops, thank you, home in the family car. It ends at the door of the house with one line that compares with animals (the elephant).
- No blood, nobody lies down or is badly hurt: the knee has a small pink spot.
- The siren is short and soft. A round button turns it off; the choice is kept.
- The hospital's door no longer says "Opening soon!". The fire station still does, until T12.
- 24 new spoken lines. Two real recordings (CC0, credited): a siren and a heartbeat.
- Six round buttons: upright they stand in two rows.
- Mended on the way: in the home game (T10) the back door of the family car looked open while it drove.

**Measured**
- The game runs from start to end at 390x844 and 844x390, day and night, when nobody taps, and once with the real voice on the clock of the computer. Length: about 2 to 3 minutes, at most 4 minutes 40 when nobody taps.
- Triangles: at most 710,731 in the town, sideways at night. This is the new highest of the town (before: 698,000). Limit 1.1 million.
- To load, not compressed: the town 6.14 MB, this game 0.62 MB more, only when it begins. **The town with only this game: 6.8 MB. All six games in one visit: 8.7 MB, over 7.** Each game alone stays under 7. (Without the eight pictures of the places, 0.84 MB, which belong to the map.)
- Leaving frees the memory (`shoptest.py hospital`): the room is gone each time, also when stopped inside; the shapes and pictures do not grow over three visits; 6 to 7 pictures on the map as before.
- Random runs: 50 simulated minutes with only this game (35 hurried), 35 with all games, 20 with all games and the child on foot: nobody through a wall, a person or a vehicle, no jam, no errors.
- The other five games run from start to end; bedtime in the town from above, on foot and from the map; all older places, the map and the main game open with no errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the siren, the heartbeat and the 24 lines. They were chosen by their descriptions and numbers.
- All six games in one visit are above 7 MB together, see above.
- Sideways, the top of the grown-up's head is cut off in the ambulance and the nurse's head while the bandage goes on.
- Found in the hard run on foot (`daytest.py 20 foot road`, over the crossing more than 40 times in 20 minutes), and **also in the code of T10, so not from this step**: cars waited 1 to 2 minutes (3 of 3 runs now, 3 of 6 runs of T10), because the light turned red for them again and again; they drove on afterwards. And for about a second the child stood partly inside the grown-up or a grandparent at the kerb (2 of 3 runs now, 1 of 6 runs of T10). Nobody was on the road without the hand and the red light for cars. Left as it is.

**For T12 (fire station and the full check)**
- Loading: the town is at 6.14 MB, so a game with more than 0.85 MB would break the limit alone. Seven games in one visit will come to about 9.3 MB (a guess: 0.6 for the fire game). `stop()` already lets the voice go from memory; what is loaded in one visit still adds up. Decide there whether the limit is for one game or for a whole visit. Ways to save: lines of the voice in lower quality, or sounds that two games share only once.
- Triangles: about 390,000 are free in the town.
- The two faults of the crossing above: a longest wait for cars before the light turns red again, and more room for the hand at the kerb.
- For the fire truck: `cab()` with `hide()`, `load`, `slam`, `buckle`, `inCar`, `chase`, and `horn()` for the siren with its button. Take away the `soon` of the fire station in `town.js`; then nothing uses `soon` there any more.
- Seven round buttons stand as four and three upright. Not looked at yet.

## Step T12, the fire station, the fire truck and the whole town (25 December 2026, game commit 5448b21). Check point 4
**Done**
- `island/fire.js` (the hall, the two firefighters of the game, flame, smoke and water), the game `fire` in `island/plays.js`, the trip with the town's own fire truck (`day.engine` in `island/day.js`). How it works: `ISLAND.md`, "The games of the town".
- The routine: visit the fire station, helmet on, the bell rings because somebody has seen smoke and told a grown-up, drive out with the fire truck, put out a small fire in a litter bin in the park, drive back into the hall, thank you. It ends with one line that compares with animals.
- Nobody is in danger or hurt. The firefighters of the game are a woman and a man. The message is "see smoke, tell a grown-up". The siren is short and soft and has its button to turn it off. No badges, no real uniforms.
- 20 new spoken lines. Two real recordings (CC0, credited, their pages opened): a fire bell and a fire hose.
- All seven games of the town are there. No door says "Opening soon!" any more. The seven round buttons stand as four and three upright, in one row sideways.
- Mended, the two faults at the crossing from T11: cars get a fair time of green when the child crosses again and again, and nobody walks into the child or the grown-up at the kerb.
- Mended on the way: the truck comes back only when nobody stands before the hall; a truck or an ambulance in a hurry keeps the light green only when it is near, so people do not wait long (it had been up to 2 minutes); no bus stands or drives through the picture any more while the truck leaves the hall.
- Lighter to load: voices of the town and its games at 32 kbit, sounds that two games share are loaded only once.

**Measured**
- The game runs from start to end at 390x844 and 844x390, day and night, when nobody taps, and once with the real voice on the clock of the computer. Length: about 2 minutes, 3 minutes 30 when nobody taps.
- Triangles: at most 668,017 during this game. The highest of the town in this step was 696,164 (crossing the road, sideways); T11 had measured 710,731. Limit 1.1 million.
- Picture memory, everything the page asks of the graphics card at 390x844 (shadows too): the town 95 MB when it opens, at most 113.5 MB with this game. (The 69 MB of the older entries counts only the pictures of the people.)
- To load, not compressed: the town 5.9 MB (T11: 6.1). **The town with any one game: at most 6.5 MB.** With this game 6.4. **All seven games in one visit: 8.5 MB, over 7.** Without the savings it would have been 9.4. As the live page really sends it (text files zipped): about 4.1 MB for the town and 6.0 MB for the whole visit. (Without the eight pictures of the places, 0.84 MB, which belong to the map.)
- Leaving frees the memory (`shoptest.py` for shop, school, home, hospital and fire): the room is gone each time, also when stopped inside; shapes and pictures do not grow over three visits; 6 to 7 pictures on the map as before.
- The whole town again as in T8: all seven games run to the end; bedtime from above, on foot and from the map; all eight places, the map and the main game open with no errors.
- Random runs (`daytest.py`): with the final code 222 simulated minutes in 14 runs, most of them hurried, with games begun and stopped at random and with the child on foot: no jam, no errors, nobody through a wall. One thing seen: a grandparent at the kerb was 1 centimetre too near to a passing bus, for 2 seconds. Longest wait to cross for the people of the town in the runs after the mending: 38 seconds, once 65.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the bell, the water, the 20 lines and the smaller voice files. That the smaller files sound the same to a child is a guess.
- All seven games in one visit are above 7 MB together, see above. The coordinator reads the limit as the town with one game.
- Rare, in hurried random runs only, about 50 of them in this step: a car that comes out of the tunnel waits a little over a minute for a gap (3 times); a grandparent stood 5 centimetres inside the child at the kerb for half a second (once), or 1 centimetre too near to a bus (twice); a nurse touched a wall by 8 centimetres for a moment (once).
- While the truck leaves or enters the hall, cars and buses on the near lane wait before the station, so that they do not stand in the picture. The hospital has no such rule: a bus may pass in front of the camera there.

**For later steps**
- About 390,000 triangles are free in the town. A new game may load at most about 1 MB.
- A shared sound goes into an `fx` pack, not into the voice file of one game.

## Step S1, beach scenery (25 December 2026, game commit 625a43f)
**Done**
- `beach.js`, `making/worlds/beach.json`, and the sculpts that start with `s` in `env3.h`. No animals yet. The beach is on no menu and not in `READY`: open it with `app.open('beach')` in the main game or `app.travel('beach')` on the island, with `?test=1`.
- A bay in the middle of the place, because the sea itself is behind the camera. Its waves roll in, run up the sand, leave it wet and run back. Around it: a rock pool with clear water, sandcastle, shells and sea stars, a sailing boat at a jetty, lighthouse, ten coconut palms, umbrella and ball.
- Ten things answer a tap, each with a spoken line: waves (a bigger one comes), rock pool (the anemones shut and open), sea stars, seashells, sandcastle (the bucket makes one more tower), sailing boat (sails once round the bay), lighthouse, palms (a coconut falls), umbrella (shuts and opens), beach ball.
- Night: the lamp of the lighthouse goes round, windows and the lantern of the jetty are lit, the foam shines a little blue, as on some real beaches.
- `island/land.js`: a new light palm (`coco()`) for the beach seen from afar and for the trees around it. The trunks of `iPalm` do not reach the ground when seen from near. It has fewer triangles, so the neighbours got no heavier.
- One real recording of waves (CC0, credited, its page opened).

**Measured** (scenery without animals, on the island, most triangles in the views tried)
- 390x844: 520,307. 844x390: 647,013. So about 450,000 are left for the animals when the phone is sideways.
- No pictures of its own. To load: 2.2 MB with the sounds that are there now. Textures on the map after a visit: as before it, twice in a row.
- Tapping by position at 390x844 by day and 844x390 at night: all 30 spots of the ten kinds answered as the right thing, no errors.
- Walking (switched on only for the test): the sand, the castle, the rock pool and the places for four of the five animals can be reached; the fifth stands in the water.
- All eight open places of the island (sideways) and the six worlds of the main game open, no errors. Highest: jungle 1,083,242.

**Not finished or not checked**
- A real iPhone. How fast the water runs there is a guess: it is worked out for every point of the picture.
- Nobody has listened to the waves and the 11 new lines. The recording was chosen by its description and loudness.
- Each visit to a place leaves two small shapes in memory (four visits counted). The desert does the same, so it is not from the beach. No pictures stay. Left as it is.
- `pic/beach.webp` does not exist yet (S4), so the loading screen asks for a missing picture.

**For later steps**
- S2: `SPOTS` in `beach.js` keeps five places free: sea lion at the edge of the water, flamingo in the shallow water, pelican by the jetty, crab and hermit crab on the sand in front. Swap them if the animals change. `shore(x, z)` says how far a spot is from the edge of the water (below 0 is water): use it for `free`. The water stands at -.34.
- S3: the sounds `amb_beach` and `wave` come from the same recording, in `clips` of `making/worlds/beach.json`.
- S4: `w.edge` is there already: a child may wade a little, but not go deeper. In `WALKS` this worked in the test: `beach: { start: [-.4, 12.2, PI + .1], soft: ['sGrass0', 'sGrass1', 'sVine', 'sShell0', 'sStar0', 'sStar1'] }`. The flamingo will need a `reach`. One cannot walk on the jetty. The balloon needs a line in `FREE`; [3.6, 13] is free ground.

## Step S2, beach animals and babies (25 December 2026, game commit dd4d980)
**Done**
- Ten new models, sculpted in `making/sculpt/beasts5.h`: sea lion and pup, flamingo and chick, pelican and chick, crab and small crab, hermit crab and small hermit crab. Two more flamingos stand in the bay (same model). The five suggested animals were kept.
- Facts looked up for the looks: flamingo chicks are grey-white with a nearly straight bill and turn pink only after some years; pelican chicks have white down; young crabs of this kind are nearly black; sea lion pups are darker than the mother, and sea lions have small ears on the outside; hermit crabs live in empty snail shells.
- New in `core.js`: crabs walk with every toe planted, the crab sideways (`scuttle()`); the bill of the flamingo reaches the water upside down, as in life; `room` keeps a baby from standing inside its mother. `LOOK` in `land.js` has the five.
- The shell of the hermit crab is a mesh of its own (`sHome0`, `sHome1`) on the bone `house`.

**Measured** (on the island, most triangles in the views tried)
- 844x390: 803,948. 390x844: 680,363. Limit 1,100,000. In the main game sideways: 593,041.
- To load: 5.0 MB with the sounds that are there now. Picture memory 81 MB by a count that gives 94 MB for the desert. Pictures on the map after a visit: 7 each time, three visits.
- 6,000 moments of roaming, four times: nobody in deep water, in the castle, the rock pool, the umbrella or the lighthouse.
- On foot (switched on only for the test) all five are reached, the flamingo with `reach: { flamingo: 5 }`.
- All eight older places of the island and the seven worlds of the main game open, no errors.
- Looked at: all ten from three sides, mouth shut, half and wide open, walking, eating from the ground, cheering, day and night, both ways up.

**Not finished or not checked**
- A real iPhone.
- `animals` in `making/worlds/beach.json` is still empty, so a tap on an animal gives an error until S3 writes the names. For the tests the names were put in by the test itself. Feeding is not tested: there is no food yet.
- Sizes next to each other are chosen for a child to see them well: the crabs are far too large beside the sea lion.
- The baby sometimes stands behind its mother when she is looked at from near, as in the other places.

**For later steps**
- S3: fill `animals` with `sealion`, `flamingo`, `pelican`, `redcrab`, `hermit` (the crab is `redcrab`, because `crab` is a thing in the sea). About 2 MB are left to load and about 295,000 triangles sideways.
- S3: young crabs and hermit crabs hatch in the sea and are not raised by the mother. Say "a small crab", not that she looks after it. Foods to check: sea lion and pelican fish, flamingo small shrimps and algae, crab mostly algae.
- S3: the pictures of the hermit crab for the buttons need the shell added in `src/_thumb.html`.
- S3 ideas: the crab walks sideways and snaps (`b.snap`), the flamingo stands on one leg, the pelican fills its pouch, the sea lion barks, the hermit crab moves into a larger shell (move `b.shell`).
- S4: the `WALKS` line of S1 needs `reach: { flamingo: 5 }`.

## Step S3, beach sounds, food, activities (25 December 2026, game commit ee6f938)
**Done**
- 26 new spoken lines, foods (fish, shrimp, seaweed, papaya: sculpts that were already there), 15 button pictures.
- Special moves: the sea lion swims a round in the bay and jumps three times; the flamingos stand on one leg and the chick tries it; the pelican scoops water, lets it run out and swallows the fish; the crab runs sideways and snaps; the hermit crab moves into a larger empty shell that lies behind it (it can be done again and again, the shells change places).
- Real recordings: sea lion (CC BY) and flamingo (CC0), the splash of the desert again. Each page was opened, credits are in both `index.html`.
- No real recording for pelican, crab and hermit crab. The game says so, or that a big pelican is nearly always quiet, and plays the waves. Not used: "baby pelicans" from Morro Bay, because brown pelicans do not nest there; crab steps made with finger nails; hermit crab chirps under the old Sampling+ licence.
- Facts looked up at zoo, park and Audubon pages. Small crabs hatch in the sea, so the baby line does not say that they run to their mother: `love` in an animal names another line for that moment (`main.js`, `island/main.js`).
- `core.js`: `pose` now also works for birds that walk. The pelican's place is a little nearer to the water. The flamingo chick floats where it cannot stand.

**Measured**
- `aw.py test beach`: OK for all five, 30 things tapped, all with a line. The only error is the missing `pic/beach.webp` (S4).
- `feedtest.py beach`: every parent and baby by tap and by drag, main game and island from above, 390x844 and 844x390.
- To load, not compressed: 5.7 MB (5,790 KB). Most triangles on the island, special moves and night included: 682,844 upright, 814,584 sideways.
- Textures on the map 7 before and 7 after. No lasting picture was added, so about 81 MB as in S2 (not counted again).
- All eight older places open on the island and the seven worlds in the main game, no errors.

**Not finished or not checked**
- A real iPhone. Nobody has listened to the two animal sounds and the new lines: chosen by their pages and pictures of the sound.
- Feeding and special moves on foot: walking at the beach is switched on in S4.

**For later steps**
- S4: about 1.2 MB is left to load. On foot, look at the sea lion's round, the pelican at the jetty and the empty shell (it is no obstacle for a child). Run `feedtest.py beach foot` both ways up.
- S4: bedtime lines for the beach (`bed-beach.json`), see step L2.

## Step S4, the beach joins the island (25 December 2026, game commit a1188d0). Check point 5
**Done**
- The beach is open: on the map, at the train stops, by balloon, by submarine, on foot and at bedtime.
- On the map the beach is now sand, a bay and a lighthouse instead of a green field. New start picture, new button picture (`pic/beach.webp`).
- On foot: new settings `side` and a third number in `stand` (see `ISLAND.md`). The two crabs can be met with the joystick; before, the child pushed them ahead for ever. The crab runs across the picture and turns its face to the child first.
- Bedtime: all ten animals yawn and sleep, the grown flamingos on one leg, with new spoken lines.
- Mended from S3: the bigger wave after a tap on the sea never came. Mended on all places: the name label lay over the pictures of the train stops.

**Measured** (in a computer browser of phone size, 390x844 and 844x390)
- Most triangles at the beach: 685,923 upright on foot, 825,878 sideways on foot, 824,710 at bedtime. Rides with the beach at one end: at most 1,080,676 (beach to jungle). Limit 1,100,000.
- To load on the island: 6.3 MB (6,424 KB, about 20 pictures made by the page itself counted too), bedtime 0.1 MB more. Pictures on the map 7 before and 7 after every visit. Picture memory about 81 MB as counted in S2; nothing lasting was added, not counted again.
- Feeding: every parent and baby by tap and by drag; from above, on foot and in the main game, both ways up. No errors.
- On foot, day and night: all five families by tap and by joystick, all activities, 30 of 30 things, the train. Two random walks of 6,000 moments: never in anything solid, in an animal or in deep water.
- Bedtime 11 rounds (above, foot, map, busy with an animal, feeding, phone put down, day and night): all asleep, no errors.
- Rides from jungle, ice, farm and town, balloon and submarine, day and night: no errors.
- Older places: farm, desert, savanna, jungle and ice on foot, each one way up; the town's running day; all eight worlds of the main game open. No errors, except the one below.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the waves, the sea lion, the flamingo and the new lines of S1 to S4.
- Town: in 2 of 13 test days the grandma was on the crossing for about 6 seconds while the cars had green. Mended, see "Repair after Step S4" below.
- When the submarine dives at the beach there is a wall of sand to be seen for a moment, half hidden by bubbles, as in the desert.

**For later steps**
- D1: the way in must not add triangles beside the jungle (about 20,000 are left on the ride, 8,000 at bedtime).
- D4: bedtime lines, `REST` and the walking line in `walk.js`, as here.
- Idea, not in the queue: a lost guest at the beach (`GUESTS` in `lost.js`).

## Repair after Step S4, the crossing (25 December 2026, game commit 5da7b06)
**Cause**
- A tap on the traffic light while the cars had red gave them green at the same moment, if nobody was on the road yet. Whoever was just taking the last step from the kerb went on, and was on the road for 5.9 seconds at green. It could be anybody, not only the grandma. The child on foot taps the light too, and so did the check.
- The code of the light is the same in 810a479, so the version of check point 4 has the fault too. It is not from the beach.

**Mended**
- `traffic.tap()` in `island/town.js`: at red the cars get green about 3 seconds after the tap, never at once. People begin to cross only with more than 3 seconds left, and the light waits for whoever is on the road. Nothing else changed: no new shapes, pictures or sounds.
- `daytest.py taps`: the light is tapped at random, and again 2 to 5 seconds later.

**Measured**
- 240 tries with a tap just before somebody steps onto the road: old code 15 times on the road at green, new code never.
- Whole days with taps: old code 2 of 4 days with the fault (grandma, grandpa, the father with the baby), new code 0 of 12 (180 simulated minutes). Without the extra taps, on foot, hurried, with games: 0 of 12 (192 minutes).
- Longest wait at the kerb in these 24 days 49 seconds. All seven games to the end, no errors; crossing, ride and fire station also sideways. A real tap on the light at 390x844 and 844x390.

**Seen in the random days, not from this repair, left as it is**
- The red car waited 61 seconds before the side road to the tunnel (old code: 74). In one day of the old code the grandparents waited 94 seconds at the kerb; not seen again. A guess: the hospital game keeps the cars' green until the ambulance is there, 60 seconds in one run; `hurry()` as in the fire game would shorten it.
- Once the child on foot stopped far from the bus stop it wanted to go to; once two people touched by less than 1 centimetre.

**Not checked:** a real iPhone.

## Step D1, dinosaur land and the way in (25 December 2026, game commit cffa4bf)
**Done**
- A new land, "long, long ago": warm lake with steam, hot spring, tree ferns, old conifers, cycads, giant horsetails, ferns, first flowers, a hollow log, a nest with six eggs, seven giant footprints from the front to the lake (rain water stands in two), and a quiet volcano far away with a thin smoke. No grass, because there was hardly any then. No dinosaurs yet.
- Nine kinds of things answer a tap, each with a spoken line: volcano (a bigger puff), warm lake (bubbles), hot spring (jumps up), tree ferns (shake), young ferns (unroll), footprints (one after the other, as if somebody walked), eggs (wiggle), dragonflies, flowers. The gate of the time tunnel is a tenth, but one only sees it on the ride and on foot.
- The way in is a time tunnel on the train line. Colours turn from blue to green and gold on the way there, and back on the way home. Lines: "All aboard! Now we go back to long, long ago." and "Now we come back to today."
- On the map a gate of old stones stands between farm and desert, with its own rails and light. It is drawn only on the map and from the mountain top.
- Night: glowing spring, fireflies, amber lamps on the gates, stars.
- Two real recordings (both CC0, credited, their pages opened): a hot spring on the Azores, a geyser in Bolivia.
- Mended on all rides: when it began to get dark the camera jumped back to the place for a moment. Now it stays where it is.

**Measured** (in a computer browser of phone size)
- Dinosaur land: 636,354 triangles upright, 699,569 sideways in the ordinary view; most in any view or on the ride 772,604. So about 330,000 are left for five dinosaurs with babies, sideways.
- No pictures in memory of its own. To load: 2.0 MB with the sounds that are there now, counted as in S1. About 5 MB are left for the dinosaurs.
- Beside the jungle nothing was added: the gate is not drawn there. All visible shapes counted in the jungle and in the savanna, old code and new code side by side: 1,104,148 and 1,104,748, 1,006,846 and 1,007,226. The gate alone has 2,600, so it is not in them; the small difference is probably the steam of the train. At most drawn: 1,071,850 in the jungle sideways. The 1,080,676 of S4 stays the number to go by.
- Every thing in the picture tapped by its position, 390x844 by day and 844x390 at night: all answered as the right thing. No errors.
- Rides without errors: to the dinosaurs from the map, farm, savanna, jungle, town, sea and mountain; from there to farm, desert, jungle, town, beach, sea and mountain. Some by day, some at night, both ways up.
- Three visits: pictures on the map 7 each time, one small shape more after each visit.
- Bedtime that falls in dinosaur land: the train goes to the farm and the good night begins there.
- Walking (switched on only for the test): all five places for the dinosaurs, footprints, nest, log and spring can be reached.
- All ten places of the island and the six worlds of the main menu open, no errors.

**Not finished or not checked**
- A real iPhone. How fast the tunnel and the ferns run there is a guess.
- Nobody has listened to the two recordings and the 13 new lines. The recordings were chosen by description and loudness.
- The whole bedtime was tried only up to its beginning at the farm, not beside the jungle again.
- A tap on the gate on foot gave no answer in one try (perhaps a tree stood before it). Look again when walking is opened.
- The start picture `island/cover.webp` does not show the gate yet, and `pic/dino.webp` shows the land without a dinosaur.

**For later steps**
- D2: `SPOTS` in `dino.js` keeps five places free: brachio by the lake and the high trees, trex, trike, stego, ankylo. Fill `animals` in `making/worlds/dino.json` and in `build()`. The volcano is 21 high and far, tree ferns about 6, conifers about 11: a long neck may reach the ferns.
- D2: the sculpts are in `making/sculpt/env4.h`. `aw.py test dino` needs at least one animal.
- D3: "Nobody knows how it sounded" fits the `cry` lines; the land's own sounds are `amb_dino` and `geyser`.
- D4: this worked for walking: `dino: { start: [3.6, 13, PI], soft: [] }`. The land across the railway is rather empty when one stands with the back to the lake. New start picture, new button picture with a dinosaur, bedtime. The balloon and the submarine never come here, so no line in `FREE`.

## Step D2, five dinosaurs and their babies (25 December 2026, game commit b74a288)
**Done**
- T. rex with tiny arms, triceratops with three horns, brachiosaurus with a neck up into the conifers, stegosaurus with plates in two rows, ankylosaurus with a club tail. Each has a baby. All ten are sculpted for this game, no bought or copied model.
- All ten mouths come from `mouth.h`. The T. rex has lips over its teeth, as researchers now think, so nothing sharp shows when its mouth is shut.
- They live on their `SPOTS`, walk about, graze and look round. The babies stay with their parents. Nobody goes into the lake, the spring, the nest or the log.
- Bedtime works in dinosaur land: T. rex and brachiosaurus sleep standing, the others lie down.
- In the island a tap on a dinosaur makes it hop for joy until it has its words (D3).

**Measured** (in a computer browser of phone size)
- Ordinary view: 785,666 triangles upright, 872,081 sideways. Island 849,437, bedtime 863,045, close views 743,807 to 812,963. Train ride there from the farm 901,360, from the map 968,025. The ride to the jungle stays the highest number (1,082,850 seen today, limit 1.1 million).
- To load: 5.6 MB, 3.6 MB of it the ten dinosaurs. Pictures in memory: about 78 MB, calculated from their sizes.
- Every model looked at from three sides and from behind, standing, walking and eating; mouths shut, half and wide open; day and night, 390x844 and 844x390; and from the eye height of a child on the ground.
- 9,000 steps of walking about (7.5 minutes): nobody in the water, the nest or the log, nobody inside another.
- Bedtime both ways up to the end. All ten places of the island and eight worlds of the main game open, no errors.

**Guesses**
- All colours and patterns: nobody knows them for these animals. Baby stegosaurus plates: nothing found, so small ones.
- They are friendly by looks; whether a child finds one frightening only a child can say.
- Sizes are true in their order, not to scale: the brachiosaurus would be far larger.

**Not finished or not checked**
- A real iPhone.
- Sounds, food, activities, names and the two round pictures per dinosaur (D3). Without the pictures there are messages about missing files (404), and `sound/bed-dino.json` is missing at bedtime (D4).
- Upright one sees only the triceratops and part of the stegosaurus at first; the others after a wipe to the side, as in the other places.
- The baby T. rex has a faint light line along its lip.

**For later steps**
- D3: fill `animals` in `making/worlds/dino.json` with `trex`, `trike`, `brachio`, `stego`, `ankylo`. `b.wag` swings the club, `Q.neck` lowers the long neck. About 1.4 MB are left for sounds, food and pictures. Do not use `p.sit` for the brachiosaurus.
- D4: lines for `bed-dino.json`, walking, new pictures as noted in D1.

## Step D3, dinosaur sounds, food, activities (25 December 2026, game commit ac65d41)
**Done**
- 31 new spoken lines: name, sound, food, baby and special for each of the five, the egg, and counting to three.
- Sounds: every sound line says "Nobody knows how ... sounded. Maybe like this!" What follows are real recordings of living relatives, a little slower: alligators (CC BY), cassowary, emu, greater rhea, sandhill crane (all CC0). Each page was opened, credits are in both `index.html`. Not used: a "baby crocodile" that turned out to be made with a computer.
- Food: meat on a bone, cycad leaves, a twig from the top of a tree, fern, leaves with flowers. Three are new sculpts (`pFood` in `env4.h`). 15 button pictures.
- Special moves: T. rex stamps and waves its tiny arms, and the little one copies it; the three horns of Triceratops shine one after the other while a voice counts; Brachiosaurus bends down and then picks leaves high up; Stegosaurus turns round and its plates sparkle one by one; Ankylosaurus swings its club and brings it down on the ground.
- The surprise: a tap on the nest, and a few seconds later one egg cracks. A tiny long neck looks out, hops from the nest and stays beside it. This happens once until the page is closed; whoever comes back finds the empty shell and the little one. A tap on it gives a line.
- Facts looked up at the Natural History Museum (London), UCL, the University of Texas and a report on young T. rex. Long necks probably did not look after their young, and for the others little is known, so nobody says that a baby runs to its mommy (`love`). Nobody says that the five lived at the same time: they did not.
- `main.js`, `island/main.js`: `world.rest` keeps the view from wandering off by itself while the egg hatches.

**Measured** (in a computer browser of phone size)
- `aw.py test dino`: OK for all five, 44 taps, all with a line, no errors.
- `feedtest.py dino`: every parent and baby by tap and by drag, main game and island from above, 390x844 and 844x390, no errors.
- Most triangles on the island, special moves included: 792,179 upright by day, 861,162 sideways at night. The ride there was not measured again: 968,025 in D2, now at most about 13,000 more (the little one, shells).
- To load: 6.4 MB (6,521 KB), and about 0.1 MB for the button pictures. Pictures on the map 7 before and 7 after.
- Bedtime above, upright: all five asleep, 786,596 triangles; the only error is the missing `sound/bed-dino.json` (D4).
- The nine older places open on the island, and the jungle in the main game, no errors.

**Guesses**
- The sounds, by their nature. That T. rex was as small as a kitten when it hatched comes from one study of 2026; the line says "maybe". The egg and its pattern.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the five animal sounds and the 31 new lines. They were chosen by their pages and by measuring; emu and rhea are very low, so their low part was cut to let a phone play them.
- Feeding and special moves on foot: walking is switched on in D4.

**Open for D4** (the work stopped here on 25 December 2026, D4 was not started)
- `sound/bed-dino.json` with the bedtime lines (`src/bed.py`), walking (`WALKS` in `walk.js`; `start: [3.6, 13, PI], soft: []` worked in D1), then `feedtest.py dino foot` and `bedtest.py dino` in all ways.
- On foot, look at the nest and the little one (`w.small`): it is in `w.extras` from the beginning, but too small to be seen until the egg has hatched. The tap on the gate on foot gave no answer in one try (D1).
- About 0.5 MB are left to load.
- New start picture `island/cover.webp` with the gate, new button picture `pic/dino.webp` with a dinosaur. The land across the railway is rather empty.
- Then open every place once, compare the pictures on the map, and post check point 6 with the live link. Nothing of D1, D2 and D3 is on main yet.

## Step D4, walking with the dinosaurs, night, the whole world (28 December 2026, game commit 6ac0425). Check point 6
**Done**
- Dinosaur land can be walked. All five families, the nest, the little one from the egg, the lake, the spring, the volcano and the gates of the time tunnel answer on foot.
- Mended on foot: a tap on the lake sent the child all round it and nothing happened; the volcano, the hot spring and the light in the gate gave no answer; a tap on a far footprint went past it; the little one could not be tapped in front of a big dinosaur. New fields for a thing: `air`, `on`, and `top` for a world (see `ISLAND.md`).
- Bedtime: spoken good-nights for the five families (`bed-dino.json`).
- Trees, ferns and stones across the railway, drawn only when one looks that way.
- New start picture with the gate, new button picture with dinosaurs.

**Measured** (in a computer browser of phone size, 390x844 and 844x390)
- Dinosaur land: 783,356 triangles upright, 869,730 sideways; on foot at most 960,489; bedtime 884,850. Rides with the dinosaurs at one end: at most 1,050,366 (jungle), from the map 975,863. Limit 1,100,000.
- To load: the land itself 6.3 MB, bedtime 0.1 MB more. As in all steps the island itself is not in this number: the very first visit also loads about 4 to 5 MB for the start picture, the program and the map (not zipped). Pictures on the map 7 before and after every visit.
- Feeding: every parent and baby by tap and by drag, on foot and from above, both ways up. All four activities of all five on foot. Joystick: all five met. Two random walks of 6,000 moments: never in anything solid, in an animal or in the water.
- Every thing tapped on foot, day and night: all answer. A dinosaur that walks in front is met instead.
- Bedtime 8 rounds (above, foot, map, busy, feeding, night): all asleep. Also jungle and town after a ride from the dinosaurs, and in the middle of "Who is lost?".
- All ten places opened by train, balloon or submarine, from above and on foot, both ways up, every family met on foot. Most triangles: jungle 1,071,890. The town: 60 simulated minutes on foot and with games, nothing touched, nobody alone on the road. The six worlds of the main menu open. No errors.

**Not finished or not checked**
- A real iPhone.
- Nobody has listened to the dinosaur sounds, the hot spring, the geyser and the 49 lines of dinosaur land.
- In the start picture, held upright, the town is outside the picture; the map shows it.

## Step F, loose ends (28 December 2026, game commit b660097). Check point 7
**Done**
- The island is the first, larger picture of the main menu. A round arrow on its start picture and on its map leads back. Without internet the picture is grey and says so.
- Town: when a game wants the bus, the delivery van, the school bus, the family car, the ambulance or the fire truck, it finds a place on the road also when others drive there (`day.spotFor`). The hospital game holds the green light only while the ambulance is near.
- Town, held sideways: the camera keeps every head in the picture (`heads` in `plays.js`), in all seven games. In the hospital the grown-up stands beside the nurse, and the knee can be seen above the buttons. Upright nothing changed but the place of the grown-up.
- Whale, octopus and turtle, parents and babies, open their mouths when they eat, call and yawn (`src/seamouth.mjs`, jaw bone and tongue).
- Found by the random runs and mended: a child who had been seated by the game still waited for the door of the bus, took it later and held the bus for ever (older fault, 1 of 4 long runs with games on foot); a vehicle on its way to the tunnel could be put on top of another one (new in this step, 1 of about 36 runs).

**Measured** (in a computer browser of phone size)
- Main menu and way back, 390x844 and 844x390; the six worlds of the main menu; all ten places by day, at night and on foot, both ways up: no errors. Most triangles: jungle 1,052,746. Sea 955,899. The three sea models are 11 KB larger together, picture memory is the same.
- All seven town games to the end sideways, six of them upright, hospital and crossing also at night: nothing that must not happen, no errors. Most triangles 697,088.
- Feeding in the sea by tap and by drag, main game, island above and on foot: every parent and baby. Bedtime in the sea (above both ways up, busy) and in the town (above, on foot): all asleep.
- Bus ride started 36 times at random moments of a calm day: the bus came into the picture after 4 to 6 seconds in 34, after 12 and 24 seconds in the others. In hurried days (a part of the day lasts half a minute) from the start of the game until one can wave: mostly 7 to 60 seconds, once 76, once 90.
- Delivery van: there in 36 of 36 shop games; in the long runs in all but those that were stopped early.
- Waiting at the kerb: 80 and 84 seconds in the hospital game before, at most 36 seconds after.
- Long runs of the town (20 simulated minutes each): 8 after the last change, no vehicle in another, no jam over a minute.

**Not finished or not checked**
- A real iPhone.
- The delivery van that comes by itself in the morning can wait up to about 80 seconds at the mouth of the tunnel when the road is full. It holds nobody else.
- The helmets of the two firefighters in front, seen from behind inside the fire truck, still go over the edge sideways: they sit right beside the camera.
- With the mouth wide open (more than when eating) the octopus shows a tiny gap beside its tongue.

## Step V, the voice (28 December 2026). Check point 8
**What was wrong**: Kokoro's own reader (espeak) turned the text into sounds. It spelled Brrr, Mmm and Shhh as letters, said "live" and "lives" like in "nine lives" (15 lines), "octopuses" and "T. rex" wrong, and used other signs than those the voice was trained with.

**Done**
- `src/voice.py` is the one voice for all lines (before: five copies). `said.json` holds the sounds of each line, made by misaki, the reader the voice was trained with. A wrong word is mended in `SAY` or in `said.json`, then `voice.py again`.
- All 638 lines said again in the same voice, same speed and loudness. Recordings, music and file names are untouched.
- "Shhh" and the end of "Hisssss" are made from the voice's own hiss, because the voice cannot hold a sound without a vowel. "Mmm" could not be made well: the two lines say "Yum" now. "Look, a home!" sounded like "Look at home": now "Look, here is a home!"

**Measured**
- All lines turned back into text by a listening program (Parakeet), the doubtful ones by a second one (Whisper): 600 of 638 word for word; the rest are other spellings (meercat, nay), "Shh" that is no word, or small slips of the listener. Five unclear ones were mended.
- The voice files are 0.2 MB smaller together.

**Not checked**: no person has listened. Whether it sounds natural to a child is a guess.

## Step M, more and better animals (from 28 December 2026)
The owner wishes more animals in every place, better graphics, one look and movements that fit together. How it is done: "One look for all animals" in `ADD-A-WORLD.md`.

**Check point 9: one look, and the farm**
- All older animals: larger heads, darker and calmer eyes (`BIG`, `CALM` in `core.js`). New round pictures, all looking the same way.
- Farm: pig with two piglets (mud bath), duck with three ducklings on the pond (tail up), sheepdog with puppy (runs round the sheep). Eight animals now, buttons in two rows. Real recordings (freesound, CC0 and CC BY 4.0).
- Every model has a light copy for far away and for shadows. Farm sideways: 880,785 triangles, without it 1,095,269.
- Measured, phone size: all ten places by day, at night and on foot, no errors; most triangles jungle 867,059. Farm to load: 5.9 MB zipped, and 1 MB of pictures of the other places. Pictures in memory 100 MB.
- Feeding by tap and by drag: farm, savanna, desert, ice, dinosaurs. Bedtime on the farm: all eight families asleep.
- Not checked: a real iPhone; nobody has listened to the three recordings and the new lines.

**Check point 10: two more animals in every other place, and a cat in the town** (28 December 2026)
- Savanna: rhino, cheetah. Jungle: gorilla, toucan. Ice: reindeer, puffin. Desert: hedgehog, chameleon. Beach: seagull, sea otter. Dinosaurs: Parasaurolophus, Pteranodon. Air: hummingbird, ladybug. Sea: clownfish, manta ray. Town: a cat with two kittens (`island/cat.js`). Each has a baby, its own food, lines, a trick and a place to sleep.
- All animals of the air and the sea are sculpted new in the common look (`sculpt/beasts10.h`, `beasts11.h`): no eyebrows, no pink cheeks. The crab in the sea is the one of the beach. `src/seamouth.mjs` is not needed any more: these models have their mouths from `mouth.h`.
- The town keeps a strip of grass free for the cat (`w.keep`, read by `day.js`): nobody walks there, a child meets the cat from the pavement. The fence in front is not drawn while one looks at the cat.
- Real recordings for rhino, gorilla, toucan, reindeer, puffin, hedgehog, seagull, hummingbird, cat. The cheetah purrs with the voice of a house cat, and the game says so. Parasaurolophus: a French horn (the page is called "Rhinoceros Trumpeting Angry", its text says what it is); Pteranodon: a crane. No voice, and the game says so: chameleon, ladybug, clownfish, manta ray. All credits are now on both pages.
- Measured, phone size, no errors: all places by day, at night and on foot; the six worlds of the main menu both ways up; feeding of every new family, parents and babies, by tap and by drag; bedtime. Most triangles at any moment: sea on foot 830,943, dinosaurs at bedtime 840,736, jungle in the main menu 933,860.
- To load, zipped as the web server sends it: desert 6.9 MB, dinosaurs 6.0, town 5.5 (with one game about 6), beach 5.1, air 4.4, sea 4.3. Pictures in memory: at most 109 MB for animals (dinosaurs). The cat adds about 6.5 MB to the town, so with one game open that is about 120 MB (added up, not measured; the aim is 100 to 115).
- Not checked: a real iPhone. Nobody has listened to the new recordings and lines.

## Open in the whole project (28 December 2026, after step V)
- Never tried on a real iPhone: speed, memory, sound, and how easy it is for a small child.
- Not listened to: all voice lines and recordings since step 4. They were chosen by their pages and by numbers.
- No free recording found: deep call of the ostrich, pelican, crab, hermit crab. The game says so or uses another sound.
- All seven town games in one visit load 8.5 MB (limit 7 for the town with one game: 6.5).
- The main menu shows the island and six worlds and has no bedtime.
- Town, rare, in hurried random runs: up to a minute and a half for the bus, people who touch by a few centimetres.
- Pictures: a palm leaf before the ostrich at bedtime, sideways; a wall of sand for a moment when the submarine dives at the beach and in the desert; ragged shirt edges from very near; a faint line on the lip of the baby T. rex; the guest of "Who is lost?" partly behind the buttons, sideways.
- Each visit to a place leaves one or two small shapes in memory, no pictures.
- Ideas, not decided: a lost guest at the beach, a lullaby, a place where a grown-up sets the time of bedtime, rain and umbrellas, a dog on a lead, a postman.

## Step J1, the big jungle: path, forest, animals (28 December 2026, game commit 0d12a37)
A new place of its own, an experiment: `island/wild.js`, `island/wildlife.js`, `models/wild.json`. How it works: "The big jungle" in `ISLAND.md`. Not published and no button leads there: `app.travel('wild')` with `?test=1`.

**Done**: a round path of about 255 steps with nine clearings, forest, river, bridge, pond, waterfall, giant mushrooms; the seven animals of the jungle, each with baby, food, sound and trick, coming and going while the child walks; day and night; things to tap.

**Measured** (computer browser of phone size)
- Most triangles: 826,233 sideways while an animal is open, about 804,000 while walking (36 spots, 8 ways to look); upright 686,213. At most 257 draw calls.
- Pictures of animals in memory: 82 MB with 6 families. Back on the map the same number of pictures after every visit.
- To load, zipped: about 3.6 MB at the start and 5.1 MB for the whole round, without program and island (about 1.7 MB more).
- Room to walk: 1,546 squares, today's jungle 794. Once round without stopping: 72 to 77 seconds.
- When a family comes, the longest single stop was 80 ms here, 141 ms with the processor slowed four times. The time on the graphics chip is not in it.
- Round the whole path only by tapping ahead, both ways up and at night; five random walks; all activities; feeding by tap and drag, both ways up; bedtime from the big jungle; the ten other places above and on foot and the six worlds of the main menu: no errors.

**Not finished or not checked**
- A real iPhone: speed, heat, and whether one feels a stop when animals come.
- Clearings 4 (river) and 9 (hollow) have no animals yet.
- After an animal is closed the child still looks at it and has to turn back to the path.
- No good night of its own (J6). No line of its own: "Let's go for a walk!" is spoken at the start.

**For step J2**
- Free for the tree house: the big tree at `C.treehouse.at(8.8)`, trunk 1.7 as thick as the others, crown at about 20 steps. Keep `C.treehouse.at(-5.2, 1.5)` free: the toucans' branch.
- Guide bird: `w.along(u)` for the way, `w.clearings[i].u` for the next clearing; `app.walk.to(x, z)` walks there. After `leave()` the bird should call the child back to the path.
- Picture map: `w.homes` has every family with its spot, also those not loaded. Walk to the spot; the family is there before the child. `#row` and `#go` are hidden here (`ui()` in `main.js`), so their room is free.
- Home button: `walk.to` the tree house. From half-way round that is 128 steps, about 40 seconds: decide whether it walks or goes at once behind the veil.
- To let the owner try it, it needs a way in: an address such as `/island/?wild=1`, or a button.
- New files must stay out of the main game's offline list (`skip` in `make-offline.mjs`).

## Step J2: finding the way in the big jungle (2026-12-28)
Commit: see the merge "Step J2" on `next`. It ends in check A. Address: `/island/?wild=1`. No button on the island leads there (that is J7).
- **Guide bird**: yellow and blue, made up, with the song of a real canary (CC0). It flies ahead and waits; a tap, and the child walks along to the next friend. After 6 seconds without a touch a hand points at it, and at most three times a voice says so. It shines a little at night.
- **Picture map**: a big button bottom right. The round path with ten pictures; who was met has a gold ring and a star. **Home button**: always bottom left. Near ones are walked to, far ones are reached behind leaves, and the last nine steps are always walked.
- **Tree house**: start and home. A knock opens the door; its windows shine at night. Once all the way round on foot: stars and a line.
- **Measured** (software renderer, 844x390, 36 spots, eight ways to look): 825,721 triangles at most, 87 MB of animal pictures, 264 draw calls. Bedtime from here: 892,099. To load (packed, as GitHub sends it): 5.4 MB until one can play, 6.6 MB with all families and the map.
- **Checked**: `tour` (18 taps on the bird, nothing else: nine clearings, seven animals, frog, mushrooms and home, 105 seconds) upright by day and sideways at night; `map` (every picture, home from every clearing) both ways up; walk, wander, meet, leave, feeding, bedtime; all ten places of the island still open; the clock running by itself, with touch.
- **Not known**: a real iPhone (speed, warmth, hitches while families come); whether a small child understands the bird; the 20 new lines and the canary were not listened to.
- **Unfinished**: no bedtime of its own. After eleven minutes it goes to the ordinary jungle and loads the island for that (about 1 MB more).
- **For J3 and later**: 825,721 of 1.1 million triangles are used at the fullest spot, and 6.6 of 7 MB: new animals need others to be let go, or the sounds of the jungle (1.9 MB) loaded in parts. For J7: `travel('wild')` works from the map, only a button is missing.

## Step K1: one tap, one animal in the big jungle (28 December 2026, New York)
Wish of the owner after trying J2: finding the way is too hard for a child of three. Only the big jungle is changed (`island/guide.js`); it opens like this for everybody at `/island/?wild=1`.
- **One tap anywhere** leads all the way to the next animal. The child stops right before it; a tap on the animal meets it. Ten taps are once round: toucan, gorilla, tiger, frog, sloth, monkey, snake, parrot, mushrooms, tree house.
- **In view**: only the house, and a small button for grown-ups that has to be held for two seconds. Behind it: map, night, sound, and "Walk freely", which brings back everything of step J2. The choice is remembered on that phone. While an animal is met, its arrow back and its four pictures are there as before.
- No new lines, animals or pictures. No button on the island.
- **Mended on the way**: on top of the mountain (air), on foot, a tap on the ground did nothing since step D4 (`w.top` in `walk.js`).
- **Checked**: `simple` upright and sideways, by day and at night, also with 170 to 190 more taps on the way: always exactly ten taps, every friend whole in the picture, 2 to 12 seconds of walking for each tap; `grown` both ways up; a finger resting on the edge, a finger that slides, home from half-way, home pressed twice, with real touches; walking freely: `tour`, `map`, `walk`, `wander`, `leave`, `meet`; feeding of all seven families; bedtime both ways up; all ten other places above and on foot. Most triangles 824,209, pictures 87 MB, as before.
- **Not known**: a real iPhone, and whether a child of three understands it.

## Repair: the town games start again (29 December 2026)
- **Fault**: since step J1 (f26b7f2, live since 84b8b57) none of the seven round buttons of the town started its game. In `enter()` of `island/main.js` a helper for the animals of the big jungle was called `join`, the same name as the function that starts a game, and hid it. Now it is only `w.joined`.
- **Why nobody saw it**: after J1, J2 and K1 every place was opened, but no town game was started. After any change in `island/main.js` run `playtest.py cross` too (one minute): it taps the real button.
- **Checked**: all seven games from start to end upright and sideways (fire and shop sideways at night), each begun from its button above and on foot; all ten places above and on foot; the big jungle.
- **Left as it is**: a tap on the school or hospital itself rings a bell or opens the door for a moment and says a line. Only the round button leads inside.
