# Animal Worlds

A bright 3D game that teaches small children about animals, world by world. Everything is spoken aloud. There are no scores, no ads and nothing to read.

**Play it:** https://lucmanaly.github.io/animals/ (open it on a phone or tablet, then "Add to Home Screen")

| World | Animals |
|---|---|
| Farm | cow, horse, sheep, hen, goat |
| Savanna | lion, elephant, giraffe, zebra, hippo |
| Sea | dolphin, whale, shark, octopus, sea turtle |
| Ice | polar bear, penguin, seal, walrus, arctic fox |
| Jungle | monkey, tiger, parrot, snake, sloth |
| Air | eagle, owl, bat, butterfly, bee |

Tap an animal, then one of its four buttons: its sound, its food (drag it to the mouth, or tap), its baby, and what makes it special. Many other things answer a tap too, and every world but the sea has a night.

## Files

- `index.html`, `main.js`: the page, camera, touch and the four activities
- `farm.js`, `savanna.js`, `sea.js`, `ice.js`, `jungle.js`, `air.js`: one file per world
- `core.js`, `land.js`, `swim.js`: loading, light, materials, sound and how animals move
- `models/`, `sound/`, `pic/`: 3D models, recordings and voice, button pictures
- `lib/`: Three.js (MIT) and the Baloo 2 font (OFL), so the game needs no other website
- `sw.js`: makes it work offline
- `making/`: the workshop. `python3 aw.py` sculpts animals and scenery, records the voice, and tests a world. Start with `making/ADD-A-WORLD.md`

## Changing it

There is no build step: GitHub Pages serves the `main` branch as it is. After changing any game file, run this and commit the result, or phones will keep the old version:

    node make-offline.mjs

To try it on a computer: `python3 -m http.server`, then open http://localhost:8000

## Sounds

Most animal sounds are real recordings with open licences. Each one is credited behind the "i" button on the first screen, which also says which few are not real. Some are CC BY or CC BY-SA, so keep those credits with any copy.

## Animal Island (test)
`island/` puts the worlds on one island with a train between them, and a balloon to the top of its mountain: https://lucmanaly.github.io/animals/island/ . How it works and how to add a place: `making/ISLAND.md`.
