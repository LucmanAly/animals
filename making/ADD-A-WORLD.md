# How to add a world to Animal Worlds

3D game (Three.js, plain JS, no build step) for a child too young to read. Pushing to `main` puts it live at https://lucmanaly.github.io/animals/ within minutes, so work on a branch and open a pull request. The owner merges.

## Read only this
For a new world, these files are enough:
1. this file
2. `making/template/world.js`: a complete small world with a walker and a flyer
3. `making/template/world.json`: everything about a world that is data (lines, scenery, sounds, pictures)
4. `making/sculpt/beasts3.h`, `beasts4.h` (desert), `beasts5.h` (beach: birds with a slim bill, crabs), `beasts6.h` (dinosaurs: long tails, a very long neck, two-legged with small arms), `beasts7.h` (the newest and best: pig, duck, dog), `env3.h` and `env4.h` (land of the dinosaurs): how to sculpt, with worked examples
5. `making/template/fly.txt`: wing beat and eye entries for a flyer

There is no need to open `models/ sound/ pic/ lib/ sw.js making/old/` (megabytes of base64, or history). `core.js`, `main.js` and the finished worlds have very long lines, so search them with a limit instead of reading them whole: `rg -n -M 200 --max-columns-preview "word" core.js`. For a finished world to imitate, `ice.js` is the clearest. For an animal in the house style, read one function in `making/sculpt/beasts2.h`, for example `penguin`.

## The tool
`cd making && python3 aw.py` lists the commands (Linux or WSL; needs g++, node, ffmpeg, and Chrome or Playwright Chromium). Run `python3 aw.py setup` once. Its printed output is short on purpose; look at the pictures it saves in `making/out/`.

## Steps for a world called W
1. `aw.py start W`. Write all of `worlds/W.json` first: five animals, lines, foods, 6 to 10 things to tap.
2. **Scenery first**, it matters most to the owner. Sculpt in `env3.h`, `aw.py scenery W`, build `../W.js`, `aw.py shot W`. Look and improve before making any animal. (Until the sounds exist, the world will not open; run `aw.py sound W` early with any clip, then replace it.)
3. Animals in `beasts3.h`: `aw.py look A` until it looks right from three sides, then `aw.py bake W A`. Add its line to `EYES` in `core.js`, then `LAND` (`core.js`) and `LOOK` (`land.js`) for a walker, or `SWIM` and `MID` (`swim.js`) for a flyer.
4. `aw.py sound W`, `data W`, `pics W`, `cover W A`.
5. In `index.html`: a `data-w="W"` button after the others, the `#home` grid for the new number of worlds (portrait and landscape), its `background-position`, the worlds named in the description, and a credit `<li>` for each recording. Add the world to `README.md`.
6. `aw.py test W` until every animal says OK and ERRORS says none. Then `shot W 393x852` (phone), `shot W night`, and `shot jungle` to see that an old world still opens.
7. `aw.py done`, always last, or phones keep the old version.

## Rules
- Every animal needs `food`, `special`, a baby, and the lines n s f b x. The child must see something clearly happen for each.
- Realistic, bright, friendly 3D. Soft shapes with colour variation. No outlines, no cartoon eyebrows. Nothing scary, no hunting shown.
- Lines: one or two short sentences, simple words, true facts. Say "one of the" unless a record is certain.
- Sounds: real recordings with a free licence (CC0, CC BY, public domain), put in `making/recordings/`. Open each sound's own page first: one "polar bear" was a man talking and a "tiger roar" was AI. If no real one exists, say so in the credits.
- **How a word is said**: first `python3 src/voice.py learn` for new lines, then read what it prints. `src/voice.py` explains the signs and how to mend a word. Do not write sounds without a vowel (Mmm, Zzz) or letters in a row; `Shh`, `Shhh`, `Brrr` and `Hisssss` are known.
- To save weight in `worlds/W.json`: `"voice": "40k"` makes the voice lines smaller; `"again": [2, 0.5]` in a clip plays a very short call twice, with a pause.
- Weight: under 1.1 million triangles in `aw.py shot`, under 7 MB to load. `node src/lighten.mjs scenery WORLD` and `node src/lighten.mjs pack NAME...` (animals) make the files about a fifth smaller and change nothing. Use `many()` for copies and `like` for lighter far copies.
- Leave the finished worlds alone. Shared files (`core.js`, `land.js`, `swim.js`, `main.js`) get small additions only.
- No family names or personal details anywhere: the repo is public.

## One look for all animals
Whatever is added must look as if one hand had made everything. The measure is `python3 lineup.py all` (from `making/`): all animals in the same light, from the side, the front and the face; `lineup.py pig,cow walk` shows four moments of a step.
- **Head and eyes**: a head a little larger than in nature (`BIG` in `core.js` for the older models; new ones are sculpted so) and large, dark, calm eyes: little white, a lid that lies on them, two lights. `CALM` in `core.js` keeps every iris that large. No eyebrows, no red cheeks painted on.
- **Body**: round, one flowing form, strong legs. No seams: use `rcone`, `tube` and `leg2` of `sculpt/beasts7.h` instead of `cap`, `bez` and `leg`. Fur, wool, feathers and folds are modelled (`plume` for feathers), and the colour changes softly from back to belly.
- **Bills**: sculpt the bill whole, then open it with `bill()` (`beasts5.h`). Two halves next to each other are glued together by the grid.
- **Moving**: everything goes through `LAND` or `SWIM`, never through movements of its own: weight on the feet, breathing, looking about, blinking, the head a little later than the body. A special may add to `b.pose`, and must end softly.
- **Another animal in a finished place**: `"more": true` in `worlds/W.json`. Only the new animals, sounds and things are written there; `aw.py scenery`, `sound` and `data` add them to what the place has. Then its names in `src/bed.py`, `voice.py learn` and `voice.py add`, and `pics`. More than five buttons stand in two rows by themselves.
- **Weight**: each model carries a light copy of itself (a quarter of the triangles, `src/far.mjs`, made by `aw.py bake`). `core.js` draws it when the animal is small in the picture, and always for shadows. After `lighten.mjs pack NAME` run `node src/far.mjs NAME`.
- `aw.py faces` makes the round pictures of all older animals again, framed alike.

## Feeding
`feed.js` does it for the main game and the island: the parent, every baby (`kids`) and a second grown-up (`mum`) can each be fed, by dragging or by a tap. A new world gets it for free. What it reads from an animal: `food`, `crumbs`, `munch` (speed of the crunch), `bite(to, b)`, `look`, `pitch`.
- Walkers and swimmers come together by themselves, where nothing hides them. Babies that ride (`ride`) stay where they are; for those that sit or fly (`still`) `kidCome` is called, and with `visit` the parent flies to the baby.
- Food in a bowl on the ground: add the animal **and** its baby to `PECK` in `feed.js`.
- An animal with no jaw bone cannot open its mouth. It only turns to the food.
- Check: `cd making && python3 feedtest.py W` (then `W game 844x390`, and on the island `W above` and `W foot`, both ways up). It feeds everybody with real taps and drags and must end with `ERRORS none`.

## Mouths
Every animal with lips gets its mouth from `making/sculpt/mouth.h` (a thin beak needs nothing: an upper and a lower beak on two bones; a wide flat one, as `ostrich` in `beasts4.h`, is sculpted in one piece and gets `mouth()`, or the grid glues the two halves together). The comment at the top of that file explains each number; `cow` (muzzle), `monkey` (flat face) and `feline` (teeth) in the beast files are the examples. In short:
- Sculpt the head whole and shut, with a real lower jaw under the mouth line, then call `mouth(m,p,{...})` once, after the head and before teeth, tusks, whiskers and beard.
- The hinge `H` must be the same point as the jaw bone in the bone list.
- Teeth: `tooth(...)`. Whiskers: `whisk(...)`, at least .0034 thick at the tip, or they fall to crumbs. Tusks: cut room for them first, as in `walrus`. Nothing may reach across the slit.
- A slim bill does not shut on the usual grid: `bill()` in `beasts5.h` works its mouth out larger. A gap that stays is shut by `shut` in `LAND`, an angle for the upper and lower bill.
- Crabs have their own bones: `CB()` in `beasts5.h` (31, four pairs of legs and two claws). In `LAND`: `kind: 'scuttle'`, `feet` where the toes rest, `side` for one that walks sideways, `room` how far the small one keeps from its mother (any walker may have it). `b.snap` from 0 to 1 opens and shuts the claws.
- Dinosaurs (`beasts6.h`): `limb()` makes a leg without lumps or colour seams, `along()` puts plates or spikes along a line. Bone 15 is the middle of the tail, so in `LAND` `long` lets it swing in three parts (`b.wag` swings it on purpose, as for a club). `slow` walks heavily, `x1` and `x2` bend a neck of four bones (`Q.neck` lowers all of it), `shut` closes the lips of a four-legged one too. `sit` does not suit very long front legs: such an animal sleeps standing (`REST` in `island/bed.js`).
- `aw.py look A R` shows only the head, R times as near. If the models of a place weigh too much: `"fine"` and `"colour"` in the `bake` line are the quality of the two pictures (84 and 82 if left out), then `node src/lighten.mjs pack NAMES`.
- `aw.py bake` then knows where the mouth is: finer grid and more triangles there, the same number in all. The model file also carries the point where food goes (`lip`) and how wide the jaw opens (`open`); `core.js` reads both.
- Whale, octopus and turtle were finished without their sculptures, so `mouth.h` cannot reach them: `node src/seamouth.mjs` made their mouths from the dark groove in the finished shape (jaw bone, deeper hollow; the tongue is added by `core.js`). Run it again only on a model without a jaw.
- `aw.py mouths A,B` or `aw.py mouths W` photographs every mouth shut, half and wide open. An animal is not finished until no gap, floating part or stretched strip can be seen there.

## Known traps
- A flyer's height in `pics` and `look` is measured from its `MID`, not from the ground.
- Animals that sit, ride or fly need `still = true`, or the code that keeps animals apart pushes them away.
- A long thin body tears when it bends: bake it with `"cell": 0.0185, "even": 1` (even triangles, none across a joint). The snake is the example.
- Anything between the camera and an animal hides it. Push `{ o: mesh, r: radius }` to `w.hide`, or move it.
- An animal with no real recording: `cry: false, loud: 0` and an `onCry` that plays something honest, as at the end of the food part in `beach.js`. For the dinosaurs, whose sounds nobody knows, the line says so and relatives of today are played (`clips` in `worlds/dino.json`); a clip needs something above 300 Hz (`low`), or a phone does not play it. `love` names another line than "it runs to its mommy".
- `x` lines and moves run together, so a special should last 4 to 7 seconds.
