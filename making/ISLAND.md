# The island (`island/`)

One island, five places in a ring round a snowy mountain, a train that joins them, sea all round. Page: `/island/`. It is **not** linked from the main menu yet.

Read this file and the parts of `ADD-A-WORLD.md` you need. You do not need to read `core.js` or the worlds.

## How it works
- A place on the island **is an ordinary world file** (`farm.js`, `savanna.js`...), unchanged. `island/land.js` → `dress(w, i, isl)` sets it into the island: it blends the outer ground into the island (from about 21 to 28 steps from the centre), flattens the railway, and removes anything further out than about 27.
- **Only one place is in memory at a time.** The train goes into a tunnel, the screen goes dark, the old place is let go (`close()` and `forget()`), the next one loads. Never load two places together: all the animals at once need about 580 MB and an iPhone would close the page.
- `PLACES` in `island/land.js` is the ring, in order: farm, savanna, jungle, beach, ice. `READY` in `island/main.js` lists the ones the train can visit. The map pictures and the train stops are made from `READY`.
- In a place, +z is towards the sea, −z is towards the mountain. The railway runs at about z = +17, the beach starts at about z = +27, the water at about z = +33.
- From far away a place is a few light shapes (`far` in `island/land.js`), sculpted by `python3 aw.py scenery island`.

## Add a place
1. Build and test it as a normal world with `ADD-A-WORLD.md`, up to and including its tests, but **do not** add it to the main menu in `index.html` unless asked. `app.open('name')` with `?test=1` opens it without a menu button. Keep everything that matters within 20 steps of the centre, and leave z > 13 free: the train is there.
2. Its name must be in `PLACES`. Add it to `READY`.
3. Its spoken line `i_name` must be in `making/src/island_sound.py` (`i_beach` is already there). If you change that file, run `cd making && python3 src/island_sound.py`.
4. It needs `pic/name.webp` (the cover): the map and the train stops show it.
5. Run `node make-offline.mjs`.

## Check it (`/island/?test=1`; time stands still, so call `app.step(.05)` in a loop)
- `app.travel('name')` from the map **and** from a neighbour on each side. `app.state` goes ride → load → ride → world.
- Pictures at 390x844 and 844x390, day and night: nothing floats, nothing stands on the rails or in the sea, no hard edge where the ground meets the island, the mountain shows behind.
- One animal does all four things (`app.done.id` has s, f, b, x). Back goes to the map.
- `app.gl.info.memory.textures` back on the map is the same as before the trip (8 today). Triangles in the place: at most 1.1 million.
- The other places and the main game still open without errors.

## Rules
Change only what the new place needs. Do not change the existing worlds, `core.js` or the main menu. One place per pull request.
