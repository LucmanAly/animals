# The island (`island/`)

One island, six places in a ring round a snowy mountain, a train that joins them, sea all round. A seventh place is on top of the mountain, and a hot-air balloon goes there. An eighth is the bottom of the sea, and a submarine goes there. A ninth, the town, stands on an island of its own, and the train goes there over a bridge. Page: `/island/`. It is **not** linked from the main menu yet.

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

## The bottom of the sea (`island/deep.js`, `island/submarine.js`)
- The place is called `sea` and is in `READY`, but not in `PLACES`: its number is -2 (`spotOf` in `main.js`). `deep.js` wraps `../sea.js`, which stays the place of the main game: it adds the submarine on the sand, its lamp, `w.edge` (`rim` is 0 in the middle and 1 at the edge), a half circle of rocks and coral that is only drawn while the child swims, and a lower, closer round for the whale while the child swims.
- Night in the sea is in `../sea.js` and follows `w.n`. The main game has no night there, so nothing changes in it.
- The submarine: `travel()` with `sea` at either end goes by submarine. `submarine.js` holds every way it goes (`comes`, `waits`, `dives`, `sinks`, `boards`, `rises`, `surfaces`, `opens`). It comes up in front of a place where `coast()` ends, so **a new place on the ring needs no line for it**; only look once. Between the sea and the mountain it goes by submarine too. Bubbles hide the loading.
- The dolphins of the island are not drawn beside the submarine. Without this the jungle goes over the limit.
- In `main.js`, `sail` is the ride that is going on and `sailed` the one before it. The submarine keeps its camera between two of them (`cabin`); the balloon does not, and must not: its camera would fly through the cloth.
- Swimming is walking with `swim` (how high above the sand) and `speed` in `WALKS.sea`. A swimmer that was just met does not open again for eight seconds, because it comes along by itself.
- `making/src/lighten.mjs` makes finished models lighter without sculpting them again: `node src/lighten.mjs NAME PIXELS [TRIANGLES]` for an animal, `scenery WORLD` for scenery. `take` in a world's file copies a shape from another world's scenery (the submarine is copied into the island like this). `keep` lists recordings that stay as they are when the voice is made again.

## The town (`island/town.js`, `houses.js`, `street.js`, `kit.js`, `townfar.js`)
- The place is called `town` and is not in `PLACES`: its number is -3 (`spotOf` in `main.js`). It is in `READY` since Step T8: on the map, at the train stops and in the bedtime.
- It stands on its own small island. Its railway is a circle as large as the ring (`TRACK`), at the same spot in front of the place as everywhere, so the train and its cameras work without change. `w.line` holds that railway: the train of the island moves into it and goes back in `close()`. The big island in the background is only a light shape (`faraway`).
- The plan is at the top of `town.js`: `LOOP` (the road), `CROSS`, `PLOTS`, `BUS`, `PARK`. `lane(s, d)` turns steps along the road into a spot and a direction. The road lies at .025, the pavement at `KERB`.
- `kit.js` builds shapes from boxes, round shapes and roofs. Each point carries what it is made of (`BRICK`, `TILES`, `GLASS`...) and which lamp lights it (`LAMP`); one material draws all of it, without any picture. A new building is a function in `houses.js` that returns `whole(kit, mat, doors, out)`.
- `w.lamps.NAME` from 0 to 1 is a lamp; the windows of a building follow the night and `w.lit`. `w.doors.NAME.DOOR.open(k)` opens a door.
- `townfar.js` is the town on the map and seen from the mountain. It must stay invisible everywhere else: the jungle has no triangle to spare.

## The people of the town (`island/people.js`, `sculpt/people.h`, `models/p/`)
- Somebody is a head (`h_...`) and a body (`b_...`) on the same bones. `const p = await Person.make('woman', { job: 'doctor', face: 'woman2', skin: 3, hair: 'black', cloth: '#8fc3ea' })`, then `scene.add(p.root)`, `p.H = (x, z) => height of the floor`, `p.place(x, z, yaw)` and every moment `p.update(dt, t)`. `app.all` is for animals only: update people yourself.
- Kinds are in `PEOPLE`, work clothes in `JOBS`, more faces for grown-ups in `FACES`. Any grown-up fits any job. `skin` 0 light to 5 dark. Two people with the same head or body share its pictures, so vary skin, hair and cloth first. A headscarf takes its colour from `hair`.
- `await p.go(x, z, speed)`, `p.face = angle`, `p.wave(seconds)`, `p.carry(object, width)` and `p.carry(null)`, `await p.sit({ x, y, z, yaw })` (y is the top of the seat) and `await p.rise()`, `p.lead(child, 1 or -1)` and `p.letGo()`, `p.look = a point or a person`, `p.wear(false)` takes the hat off. Talking: `p.p.jaw` 0 to 1; also `smile`, `brow`, `nod`, `tilt`.
- Never move `p.x` and `p.z` yourself: the feet are planted in the world and would slide. `place` puts somebody down anew.
- When the place closes: `p.dispose()` for everybody, then `await forgetPeople()`.
- A new head or body: a function in `sculpt/people.h`, its name in `sculpt/peoplelist.h`, `python3 aw.py peoplelook h_x+b_y`, then `python3 aw.py people h_x,b_y`. Eyes stand in two files with the same numbers: `EYEP` in `peoplelist.h` and `GROWN`, `SMALL`, `TINY` in `people.js`. Every head gets its mouth from `mouth.h`. Skin and dyed cloth are sculpted light and coloured in the game. A skirt, an apron or a long coat belongs in `SKIRTS` in `people.js`.
- Then always: `python3 peopletest.py measure`, and look at `mouths`, `moves`, `sit` and `hold` (pictures in `out/`). In the town: `python3 peopletown.py 390x844`, `844x390`, both also with `night`.

## The vehicles of the town (`island/cars.js`, `island/shell.js`)
- `const v = Car.make('bus')`, `scene.add(v.root)`, `v.place(s, 1)` (outer lane, s grows; -1 is the inner lane, s falls). Kinds: `car` (`{ paint: PAINTS.blue }` or any colour), `bus`, `schoolbus`, `ambulance`, `firetruck`. Nothing is loaded and there are no pictures.
- `const all = new Traffic(w).add(v, ...)`, and every moment `all.update(dt, t)`: it keeps a distance, stops at the crossing unless `w.traffic.cars` is `go`, and switches the lamps on at night. `Traffic` looks at vehicles only, not at people.
- `await v.stopAt(s)` stops with the middle at s, `v.go()` drives on. `await v.open('front')` and `v.shut('front')`; names in `v.doors`. `v.open('back')` opens both back doors of the ambulance, `v.open('front')` both leaves of a bus door. A vehicle does not start while a door is open. On the car and the fire truck the names are `leftFront`, `rightBack`...
- `v.blink` 1 left, -1 right. `v.flash = true`: lamps on the roof; on the school bus the red lamps and the stop arm.
- `v.board(person, 'driver')` puts somebody on a seat (`v.seats`); the person then moves with the vehicle, `v` updates the person, and a driver holds the wheel. `v.leave(person)` takes the person out: put the person into the scene and `place` them yourself.
- `v.bed` (ambulance) and `v.ladder` (fire truck, turns up with `rotation.x` below 0) are pieces of their own. `v.S.step` is where the bus doors are, `v.S.stand` where there is room to stand, both in the measures of the vehicle.
- A new vehicle: a function in `cars.js` that draws the outline from the side (`Shell`), cuts doors and windows and lays lamps and stripes on it, then a line in `MAKE` and `KINDS`. Draw it straight; `warp` makes it round at the end.
- When the place closes: `v.dispose()` for everybody, then `forgetCars()`.
- Then always: `python3 carstest.py` and `... open` (pictures from six sides), and `python3 cartown.py 390x844 people fast`, `844x390`, both also with `night` (everybody drives the loop; numbers and pictures).

## The day of the town (`island/day.js`, `paths.js`, `tunnel.js`)
- `day.js` runs the town: morning, midday, evening, night (`LAST`: seconds of each part). `w.day.part` 0 to 3, `w.day.next()` goes on at once (the button), `w.day.changed(part)` is called at every change, `await w.day.close()` puts everybody away. `w.day.who` (13 people by name), `w.day.cars` (7 vehicles by name).
- Everybody has a small round, written as an `async` function: `await enter(p, 'shop')`, `leave`, `go(p, x, z)`, `hand(p, child)`, `getIn(p, bus, seat)`. Every round first looks where the person is (`p.at`), because the child can hurry the day: nobody jumps, they finish and catch up. Never wait with `setTimeout`: only `sec(s)` and `until(() => ...)`, they run on the time of the game.
- One thing at a time through a door: `take(door, p)`, then set `busy` to null. Who has to wait stands aside (`aside`). A place where two people wait for each other for ever is the usual fault: `daytest.py` names it.
- `paths.js`: a map of small squares read once from the finished town (`Paths`), and a `Walker` for each person: round walls and each other, over the road only at the crossing on green, over the side road only when no vehicle has it (`cars.gate`). A child at the hand counts as part of the grown-up. If you move a house, a bench or a lamp, run `daytest.py` again.
- `tunnel.js`: the side road at the back on the left, into a hill. Vehicles leave and come back there: `v.leaving = true`, then `v.away`; back with `cars.back(v)`. One at a time.
- Doors open with `w.ajar[house] = 1`. `w.lit[house] = 0` makes a house dark at night. The windows of a home go dark when all are in bed; hospital and fire station stay lit.
- When something else changes `w.night` (bedtime), the clock of the town rests until the button is pressed. `day.sleeps`: nobody begins a new round. `day.light.NAME`: the light of a house, whatever the clock says. `day.cam`: the camera, for whoever must know what is in the picture.
- People and vehicles answer a tap through `w.things` (`obj`, and `gone()` when they are inside something).
- A quiet street is heard behind it all (`amb_town` in `sound/town.json`).
- One engine is heard, that of the nearest vehicle that drives. There is no siren yet.
- Check: `python3 daytest.py 30` (about 25 seconds). Also `hurry` (the button pressed at random), `from 2` (begins in the evening), `seed 7` (other chances). Four at the same time are fine. It reads the walls again by itself and does not believe the map of `paths.js`.

## The games of the town (`island/plays.js`)
- Short things the child does together with a grown-up: `cross` (stop at red, look left, look right, hold hands, walk) and `ride` (wave to the bus, get in, look out, press the bell, get out, thank the driver). `LIST` names them; `main.js` makes a round button for each (`pic/g-NAME.webp`) and one small button for each step (`#deeds`).
- Two friends (`w.plays.pair`: a grown-up and a child) stand on the platform and are not part of the running day. A game never needs to take anybody out of the day.
- A new game: a line in `LIST`, names and pictures for its steps in `NAMES` and `ICONS`, an `async` function in `GAMES`, its lines in `making/src/plays.py` (a file `sound/play-*.json`, loaded only when the game begins).
- Inside a game: `put(places)` sets the two down while the picture is covered, `film(shot)` chooses the camera, `await deed('step', 'line', thing)` says the line and waits for the tap, `tell('line')`, `await veil(true)`. A hand points after 5 seconds of rest, after 13 the grown-up does it: nobody can fail.
- Wait only with `sec`, `until` and `live` of `plays.js`; `stop()` empties them. Walk with `walk()` and `slow()`, never with a bare `m.to()`: they give up when somebody stands in the way, or the game hangs for ever and holds the bus.
- `day.skills(sec, until)` gives `take, talk, hand, getIn, getOut` on the clock of the game. `day.rider = { holds: true }` keeps the bus at the stop, null lets it go. `traffic.hold = 'go'` or `'stop'` holds the light, null frees it. Nobody walks before `P.may(1, walker)`.
- State `play` in `main.js`; `stage` is what a game may use of it (`say, hit, veil, done`). Bedtime waits until the game is over.
- `shop` (`plays.js` and `shop.js`): three foods from a picture list (tapped on the shelf), basket, pay with one coin, say thank you. No numbers. A wrong food is only named. After 40 seconds the grown-up helps, also when the child keeps tapping other things.
- **A room inside** is a scene of its own. `inside(ctx, w)` makes it, `w.inside = room` makes `main.js` draw it instead of the town, `ctx.bits.scene` puts stars and hearts there, `goOut()` gives everything back. The town goes on outside without sound; `day.rests = true` stops its clock, `day.morning()` makes it morning. People who are inside have `at === 'indoors'`. `stage.warm(scene)` prepares the room while the picture is covered. The spots inside are walked with `steps()`: nobody is in the way there.
- **The delivery van** (`day.van`) comes every morning. A game asks with `day.van.call()`: true when there is room on the road before the shop. `day.van.wait = false` lets it go: do not hold it for long, the cars behind it wait.
- `school` (`plays.js`, `school.js`): the school bus comes to a stop before the platform, the grown-up waves good-bye; three sights go by; hang up the bag (hook with the star), say hello, sing (a real class, 25 seconds; a tap lets stars fly), give the toy train to a friend and get it back, home on the bus, where the grown-up waits.
- **`room.js`** is what every new room needs: `shell()` makes walls, door, lamps, light, `fly()` and `dispose()`. `home.js` uses it too. `hospital.js` too. Use it for the fire station. The shop is older and has its own copy.
- **The school bus of the game** (`day.trip`) is a second one; the one of the day keeps its own children. `call(s, [steps before])` puts it on the road while the picture is covered (no room: it comes out of the tunnel), `come(s)` drives to a stop and opens (`here`), `end()` sends it home. `stops` has the two stops.
- `home` (`plays.js`, `home.js`): the family car comes to the platform, belts on, home in the evening; wash hands, eat soup (a tap is a bite), brush teeth with the grown-up, to bed, lamp out. Only `home2` (red brick) is used: `home1` stands at the side road, where no car can stop. Three rooms in one scene: `room.show('kitchen' | 'bath' | 'bed')`. The bathroom is seen through the wall behind the basin; what hangs there is in `room.mirror` and hidden meanwhile.
- **The family car** (`day.family`) and the school bus of the game come from the same maker, `cab(car, stops, door, sound)` in `day.js`: use it for an ambulance or a fire truck of a game. `call()` never puts it on the crossing while the light is not green for cars or somebody walks there: give it enough places to choose from (also behind the line, 20 and more before the stop at 13.6), or it comes out of the tunnel, which takes longer.
- `day.hour(part)` makes it that part of the day at once, without a word (`day.morning()` uses it). `day.light = { home2: 1 }` holds the light in the windows of a house.
- `hospital` (`plays.js`, `hospital.js`): the child's knee hurts, it tells the grown-up, the ambulance comes with a soft siren, belts on, to the hospital; hear the heart, clean the knee, a bandage with a star, three hops, home in the family car. No blood: `knee()` in `hospital.js` is a pink spot (`sore` 1 to 0) and the bandage (`on`), worn by the child until the game ends. The room has a couch, a doctor (man) and a nurse (woman); the two who walk in the town are a woman doctor and a man nurse.
- **The ambulance of the game** (`day.help`) is a second one from `cab()`; the one of the day stays parked at the hospital and is only hidden while the other is there. `cab().hide()` takes a vehicle away at once (only while the picture is covered).
- **Riding in any vehicle** (`plays.js`): `load(car, [[person, seat], ...], door)` seats them, `slam(car, door)` shuts a door at once, `buckle(car, L)` puts the belts on, `inCar(car, ...)` and `chase(car)` are the cameras inside and behind.
- **The siren**: `horn(true)` and `horn(false)` in `plays.js`. It is quiet, plays for a few seconds, and the round button `#siren` is there while it may be heard. Off stays off (`localStorage`, `island-siren`). Use the same for a fire truck.
- More than five round buttons: `#row` gets the class `many`, and upright they stand in two rows.
- `room.js`: `walls()` makes one more room in the same scene, `R.move(x)` takes the lamps there, `R.dim(u)` makes it night. `person.grips.loose` opens the fingers a little (hands under water).
- The bag: `satchel()` in `school.js`, `wear(person)`, `off()`.
- A new food: `FOODS` in `shop.js`, its lines in `src/plays.py`, its list picture with `src/shoppics.py` (`pic/s-NAME.webp`). The shelf has nine places, the ninth holds flowers.
- `python3 shoptest.py [school|home|hospital]`: goes shopping (or to school, home, to the hospital) again and again, stops half-way, and counts what is left in memory.
- Check: `python3 playtest.py cross|ride|shop|school|home|hospital [844x390] [night] [alone] [real] [pic]`, and `python3 daytest.py 20 games` (games begun, tapped and stopped at random; also with `hurry` and `from 3 seed 8`; `only school`: always that game).

## On foot in the town (`island/foot.js`)
- The child on foot is the child of the two friends (`plays.pair`); the grown-up waits near the crossing. `walk.js` asks `w.foot` for the ground: `grid()` is the same map of squares that the people use (`Paths`), with the edge of the map shut.
- **Never alone on the road.** A tap or the joystick towards the other side ends at the kerb. Then `cross()`: the grown-up comes, both look to both sides, the light turns green for them, they go over by the hand, and only then the child walks on alone. `foot.held` (and `walk.held`) is true meanwhile. Stopping half-way (back button) puts both on a safe spot.
- Fields of a thing: `stand` (where the child stands to look at it), `soon` (a house that cannot be visited yet: "Opening soon!" at its door), `far` (answers from where the child stands, it is too far for a walk), `cross` (the crossing itself: go over).
- When a house opens (T12: the fire station), take away its `soon` and its `doorSoon` thing in `town.js`.
- Two rules in `foot.js` that must stay: nothing goes on before the grown-up is on the child's side, behind the kerb (`behind`), and the crossing begins only from the kerb (`close`). Whatever was still going on when a walk ended must not come later (`run`, `able`).
- Check: `python3 daytest.py 20 foot` (about 30 seconds) and `20 foot road` (the hard one), also with `games` and `hurry`, with several `seed`s: some faults showed only once in ten runs. The child walks at random, by tap and joystick, stops at any moment. It must never be on the road without the hand and the green light, never in a wall, a person or a vehicle.

## Who is lost? (`island/lost.js`)
- In four places an animal of another place stands near the middle: penguin on the farm, tiger in the desert, sheep in the savanna, camel on the ice (`GUESTS`). The child taps it, or its round button on the right, picks its home from two pictures, takes it to the train, rides home with it and brings it to its little one. A wrong picture only tells something. The round button always does the next step, and a hand points after `HINT` seconds of rest.
- Each animal is lost once until the page is opened again, and there is no guest in the place where one has just come home. Leaving at any moment is fine: before the ride the animal stands in its old spot at the next visit, after the ride it counts as home.
- **Memory:** the guest is a lighter copy (`models/a/guest-ID.json`, `sound/lost-ID.json`, made as told at the top of `making/src/lost.py`), let go with the place. At home it is the animal that lives there, put on the wagon while it is dark. So the jungle, which has no room left, is only a home and never has a guest.
- `phase` is here → ask → come → ride → back → end. `world.animals.lost` is the guest: skip an animal with `lost` when you go through all animals in a test. A beast with `guest` is walking with the child: it is not met and not walked round.
- The open wagon behind the engine is `train.hitch(true)` in `land.js`. It is only there while somebody needs it.
- **A new guest:** a line in `GUESTS`, its lines in `src/lost.py`, its light model. Its home must be a place on the ring where it has a little one that walks. Only add one where 45,000 triangles are free.

## Bedtime (`island/bed.js`)
- After `PLAY` (11) minutes the sun goes down while the child plays on (`FALL`, 60 seconds; the light of the night follows `world.night` between 0 and 1). Then it waits for a free moment and says good night, about 12 to 15 minutes from the start: the train, balloon or submarine goes home, everybody yawns, the camera visits one family after the other, and the picture gets darker and darker while the last family (the one the child was with last) yawns twice. At the end the place is let go and only a moon is left.
- **It does not cut in.** A free moment (`free`) is a few seconds without a touch, on the map, above a place or on foot, with nobody speaking. While an animal is open it waits for 15 quiet seconds, while feeding or in "Who is lost?" for 45. From the map the train first takes the child to a place.
- The moon: a tap says a short line, holding it for 2 seconds opens the game again (for a grown-up). If the page was away for more than half an hour the time starts again.
- **Try it:** `/island/?bed=1` makes bedtime come after 1 minute. The number is minutes. In a test, `app.bed.soon()`.
- `phase` is dusk → due → bed → asleep. In `main.js` the state is then `bed` and `asleep`. All animals are `held`, so the camera goes to a free side instead (`freeSide`).
- `yawn(b)` and `doze(b)` work for every animal: the jaw opens as wide as in `WIDE`, the sleeping pose is in `REST`. Without a line there it lies down (four legs) or just shuts its eyes (sea). An animal without a jaw stretches, shuts its eyes and lets bubbles go. Owl and bat wake up instead (`AWAKE`). Flyers land beside their little one (`LAND`).
- The lines are in `sound/bed.json` and `sound/bed-PLACE.json` (`making/src/bed.py`), loaded only when it is time.
- **A new place joins** with its animals in `src/bed.py`, a line in `REST` for any animal that looks wrong lying down, and `python3 bedtest.py PLACE above pics`, `... foot`, `... map`, `... focus`, `... feed` at `390x844` and `844x390`. Look at the sheet in `making/out/`.

- **The town has its own good night**, `island/nighttown.js`, because it has no animals: two friends yawn on the platform, the shop turns its lights off, fire station and hospital stay awake, the friends yawn at the door of a home, go in, and its window goes dark. It gets its tools from `bed.js` (`see`, `pause`, `both`, `darker`, and `each`, work for every moment). A view made by hand has a distance `d`. Lines: `sound/bed-town.json`. A game that runs is not cut off: bedtime waits for its end. Check: `python3 bedtest.py town above pics`, `... foot`, `... map`.
- `src/bed.py` writes the files of all places again. Keep only those you changed (`git checkout` the others).

## Add a place
1. Build and test it as a normal world with `ADD-A-WORLD.md`, up to and including its tests, but **do not** add it to the main menu in `index.html` unless asked. `app.open('name')` with `?test=1` opens it without a menu button. Keep everything that matters within 20 steps of the centre, and leave z > 13 free: the train is there.
2. Its name must be in `PLACES`. Add it to `READY`, and to `FREE` in `balloon.js`.
3. Its spoken line `i_name` must be in `making/src/island_sound.py` (`i_beach` is already there). If you change that file, run `cd making && python3 src/island_sound.py`.
4. It needs `pic/name.webp` (the cover): the map and the train stops show it.
5. Run `node make-offline.mjs`.

## Check it (`/island/?test=1`; time stands still, so call `app.step(.05)` in a loop)
- `app.travel('name')` from the map **and** from a neighbour on each side, and by balloon to `air` and by submarine to `sea` and back. `app.state` goes ride → load → ride → world.
- Pictures at 390x844 and 844x390, day and night: nothing floats, nothing stands on the rails or in the sea, no hard edge where the ground meets the island, the mountain shows behind.
- One animal does all four things (`app.done.id` has s, f, b, x). Back goes to the map.
- Every parent and baby can be fed: `cd making && python3 feedtest.py name above` and `... name foot`, at `390x844` and `844x390`.
- `app.gl.info.memory.textures` back on the map is the same as before the trip (8 today). Triangles in the place: at most 1.1 million.
- The guest of the place (`lost.js`) can be taken home from start to end, from above and on foot.
- Bedtime works there: `bedtest.py`, see "Bedtime".
- The other places and the main game still open without errors.

## Walking (`island/walk.js`)
In every place a button with a walking child (in the sea a swimming one) goes from the view from above to first person, at the height of a child (`EYE`, 1.2 steps, about 90 cm: the animals are built about a third larger than life). Back returns to the view from above. `state` is `walk`; while an animal's four activities are open on foot it is `focus` with `walk.on` true.
- **What is solid is not listed by hand.** On the first step into a place, `study()` draws every piece of scenery (anything whose shape is in `models/<place>.json`) between .45 and 1.5 steps above the ground into a map of squares of .2 steps. Ponds in `w.waters`, the railway and the edge of the place are added. Animals, things with `obj` (the tractor) and the gate move, so they are checked every moment.
- **To open another place for walking**, add it to `WALKS` in `walk.js`: `start` (x, z, direction) and, if needed, `soft` (plants to walk through), `gate` (opens by itself), `swing` (doors that move), `holes` (`[x, z, size]`, a hole in the ground that is not scenery, like the seal's), `reach` (`{ animal: steps }`, for one that stands in water, like the hippo: met from the shore), `front` (`{ animal: angle }`, for one in a tree, like the parrot and the sloth: only met from that side, 0 = from the sea; the child looks up at it and can walk under it), `sight` (`{ animal: [[x, z], ...] }`, spots that must be in view too while its activities are open, like the round the ostrich runs), `stand` (`{ thing: [x, z] }`, where to stand for a thing that is only nice from one side, like the open front of the tent). Then look at the map: `app.walk.map` has `solid` and `ok` (squares a child can reach), 270 x 210 squares from x -27, z -23.
- **Bridges:** `BRIDGES` in `island/land.js` puts a wooden bridge in a place that water cuts in two (the jungle: the parrot and the snake are across the river). It clears the reeds and grass under it, and `walk.floor(x, z)` gives the height to stand at: ground, top of the water, or bridge.
- Some scenery is put down at random, so it differs with the order in which places are visited. Check a place both straight from the map and after a ride through the others.
- A second grown-up of another kind (`a.mum`, the lioness) opens the same activities as the animal she belongs to.
- A tap finds a way round everything (`plan`). Reaching an animal, by tap or by joystick, opens its activities; `W.spot` picks where the child stands so that nothing is in between. Tapping a thing walks to it and then does what the thing does. Tapping the train walks to it and shows the stops.
- Check: a long random walk must never enter a `solid` square or an animal; all five animals reachable from the start, by tap and by joystick; all four activities on foot, both ways up; the view from above and the train as before; `app.gl.info.memory.textures` back on the map still 8.

## Rules
Change only what the new place needs. Do not change the existing worlds, `core.js` or the main menu. Branches and the record of the work: `making/PROGRESS.md`.
