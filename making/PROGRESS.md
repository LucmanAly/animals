# Progress

The record of the work, one entry for each finished step. Branches: `next` holds all finished steps, each step is made on `step/<id>` and merged into `next` when its checks pass. `main` is the live page and changes only when the owner says so. Nothing personal in this file: the repo is public.

## The queue
| | Step | State |
|---|---|---|
| A | Mouths mended | done |
| B | Feed parent, baby or both | done, check point 1 |
| 1 | Bigger island: a sixth place, the desert, between farm and savanna | done |
| 2 | Desert scenery | next |
| 3 | Desert animals and babies | |
| 4 | Desert sounds, food, activities | |
| 5 | Desert: train, walking, night, full check | check point 2 |
| 7 | Air on the mountain top | |
| 8 | Sea as a stop | |
| T1 | Town: ground, roads, outsides of the buildings | |
| T2 | Town: people | |
| T3 | Town: vehicles | |
| T4 | Town: the running day | |
| T5 | Town: crossing the road, bus ride | |
| T6 | Town: shop | |
| T7 | Town: school and school bus | |
| T8 | Town: train, walking, night, full check | check point 3 |
| T10 | Town: home | |
| T11 | Town: hospital and ambulance | |
| T12 | Town: fire station, fire truck, full check | check point 4 |
| S1 | Beach scenery | |
| S2 | Beach animals and babies | |
| S3 | Beach sounds, food, activities | |
| S4 | Beach: train, walking, night, full check | check point 5 |
| D1 | Dinosaur land and the way in | |
| D2 | Five dinosaurs and babies | |
| D3 | Dinosaur sounds, food, activities | |
| D4 | Walking, night, full check of the whole world | check point 6 |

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
