# The island (`island/`)

One island, six places in a ring round a snowy mountain, a train that joins them, sea all round. A seventh place is on top of the mountain, and a hot-air balloon goes there. Page: `/island/`. It is **not** linked from the main menu yet.

Read this file and the parts of `ADD-A-WORLD.md` you need. You do not need to read `core.js` or the worlds.

## How it works
- A place on the island **is an ordinary world file** (`farm.js`, `savanna.js`...), unchanged. `island/land.js` → `dress(w, i, isl)` sets it into the island: it blends the outer ground into the island (from about 21 to 28 steps from the centre), flattens the railway, and removes anything further out than about 27.
- **Only one place is in memory at a time.** The train goes into a tunnel, the screen goes dark, the old place is let go (`close()` and `forget()`), the next one loads. Never load two places together: all the animals at once need about 580 MB and an iPhone would close the page.
- `PLACES` in `island/land.js` is the ring, in order: farm, desert, savanna, jungle, beach, ice. The beach is only scenery so far: a tap says "The train will go there soon!". `READY` in `island/main.js` lists the ones the train can visit. The map pictures and the train stops are made from `READY`.
- In a place, +z is towards the sea, −z is towards the mountain. The railway runs at about z = +17, the beach starts at about z = +27, the water at about z = +33.
- Sizes in steps from the middle of the mountain: places `RING` 61, railway `TRACK` 78, coast about 95. If they change, change with them in `land.js`: `coast`, the end of the ridges (`spur`), `earth()`, the first rings of `sea()` and the spread of the trees; in `main.js` the distance of the view from above (`dist`, `tall`) and its fog. `STOP` and the cameras on the ride are kept in steps, so they follow by themselves.
- From far away a place is a few light shapes (`far` in `island/land.js`), sculpted by `python3 aw.py scenery island`; the dunes (`dune()`) and the pool (`pool()`) of the desert are made in `land.js`.
- **The place straight across the island is not drawn** while the child is in a place, nor are its trees and station (`far` and `wild` in `dress()`): the mountain hides it. Nothing behind the camera is drawn. Without this the jungle goes over the limit.

## The top of the mountain (`island/top.js`, `island/balloon.js`)
- The place is called `air` and is in `READY`, but not in `PLACES`: it is not on the ring, so its number is -1. `top.js` builds it instead of `../air.js`, which only lends its families, tree, kite, rainbow and moon. The main game still shows `air.js` as it was. Lines, sounds and foods are those of the air world.
- It is a hollow just below the peak. `rim(x, z)` is 0 in its middle and 1 at its edge, `H` the ground, `tint` its colour. A child can walk where `w.edge` is false.
- The island below is the ordinary one (`isl.root`), `K` = 2.4 times as large as on the map, so that the mountain is high. `carve()` puts the hollow into the island for the map; `isl.sink(true)` lowers the ground of the island under the fine ground of the hollow. `close()` in `main.js` puts all of it back. In the six places on the ring the mountain keeps its old pointed top.
- Where a flyer is met: `spot` in the list that `top.js` hands to `families()`; its young are visited at `visit`. Leave about eight free steps towards the sea in front of both, for the camera. `walk.js` uses the same spots on foot.
- The balloon: `travel()` with `air` at either end goes by balloon, not by train. `balloon.js` holds every way it flies (`comes`, `waits`, `rises`, `lands`, `arrives`, `boards`, `leaves`) and `FREE`, the spot beside the railway where it comes down in each place. **A new place on the ring needs a line in `FREE`**, on ground without trees. The balloon is only drawn during a ride, on the map and on the mountain. A white cloud hides the loading, as the tunnel does for the train.

## Add a place
1. Build and test it as a normal world with `ADD-A-WORLD.md`, up to and including its tests, but **do not** add it to the main menu in `index.html` unless asked. `app.open('name')` with `?test=1` opens it without a menu button. Keep everything that matters within 20 steps of the centre, and leave z > 13 free: the train is there.
2. Its name must be in `PLACES`. Add it to `READY`, and to `FREE` in `balloon.js`.
3. Its spoken line `i_name` must be in `making/src/island_sound.py` (`i_beach` is already there). If you change that file, run `cd making && python3 src/island_sound.py`.
4. It needs `pic/name.webp` (the cover): the map and the train stops show it.
5. Run `node make-offline.mjs`.

## Check it (`/island/?test=1`; time stands still, so call `app.step(.05)` in a loop)
- `app.travel('name')` from the map **and** from a neighbour on each side, and by balloon to `air` and back. `app.state` goes ride → load → ride → world.
- Pictures at 390x844 and 844x390, day and night: nothing floats, nothing stands on the rails or in the sea, no hard edge where the ground meets the island, the mountain shows behind.
- One animal does all four things (`app.done.id` has s, f, b, x). Back goes to the map.
- Every parent and baby can be fed: `cd making && python3 feedtest.py name above` and `... name foot`, at `390x844` and `844x390`.
- `app.gl.info.memory.textures` back on the map is the same as before the trip (8 today). Triangles in the place: at most 1.1 million.
- The other places and the main game still open without errors.

## Walking (`island/walk.js`)
In the farm, desert, savanna, jungle, ice and on the mountain a button with a walking child goes from the view from above to first person, at the height of a child (`EYE`, 1.2 steps, about 90 cm: the animals are built about a third larger than life). Back returns to the view from above. `state` is `walk`; while an animal's four activities are open on foot it is `focus` with `walk.on` true.
- **What is solid is not listed by hand.** On the first step into a place, `study()` draws every piece of scenery (anything whose shape is in `models/<place>.json`) between .45 and 1.5 steps above the ground into a map of squares of .2 steps. Ponds in `w.waters`, the railway and the edge of the place are added. Animals, things with `obj` (the tractor) and the gate move, so they are checked every moment.
- **To open another place for walking**, add it to `WALKS` in `walk.js`: `start` (x, z, direction) and, if needed, `soft` (plants to walk through), `gate` (opens by itself), `swing` (doors that move), `holes` (`[x, z, size]`, a hole in the ground that is not scenery, like the seal's), `reach` (`{ animal: steps }`, for one that stands in water, like the hippo: met from the shore), `front` (`{ animal: angle }`, for one in a tree, like the parrot and the sloth: only met from that side, 0 = from the sea; the child looks up at it and can walk under it), `sight` (`{ animal: [[x, z], ...] }`, spots that must be in view too while its activities are open, like the round the ostrich runs), `stand` (`{ thing: [x, z] }`, where to stand for a thing that is only nice from one side, like the open front of the tent). Then look at the map: `app.walk.map` has `solid` and `ok` (squares a child can reach), 270 x 210 squares from x -27, z -23.
- **Bridges:** `BRIDGES` in `island/land.js` puts a wooden bridge in a place that water cuts in two (the jungle: the parrot and the snake are across the river). It clears the reeds and grass under it, and `walk.floor(x, z)` gives the height to stand at: ground, top of the water, or bridge.
- Some scenery is put down at random, so it differs with the order in which places are visited. Check a place both straight from the map and after a ride through the others.
- A second grown-up of another kind (`a.mum`, the lioness) opens the same activities as the animal she belongs to.
- A tap finds a way round everything (`plan`). Reaching an animal, by tap or by joystick, opens its activities; `W.spot` picks where the child stands so that nothing is in between. Tapping a thing walks to it and then does what the thing does. Tapping the train walks to it and shows the stops.
- Check: a long random walk must never enter a `solid` square or an animal; all five animals reachable from the start, by tap and by joystick; all four activities on foot, both ways up; the view from above and the train as before; `app.gl.info.memory.textures` back on the map still 8.

## Rules
Change only what the new place needs. Do not change the existing worlds, `core.js` or the main menu. Branches and the record of the work: `making/PROGRESS.md`.
