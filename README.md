# The Cursed Tide

A point-and-click pirate escape room in the browser. Plain HTML/CSS/JS with Vite. All the art is SVG drawn in code.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5180. Port 5174 was already taken by another project on this machine, so the game uses 5180.

## Stages

Each stage is one puzzle with three cryptic hints, which nudge without naming the answer. Once all three are used and the stage is still unsolved, the hint button becomes "Reveal the answer", and it asks you to confirm first. Revealed answers are counted on the win screen.

| # | Stage | Puzzle | Answer (spoilers) |
|---|-------|--------|-------------------|
| 1 | The Brig | Find the hidden item, lure the dog, then match a key to the lock | Loose brick → bone → dog → key 3 |
| 2 | The Sea Chart | Follow the directions across a grid map | D6 |
| 3 | The Contrary Compass | Turn three rings to answer three riddles | Ship / full moon / hourglass |
| 4 | The Cave Hoard | Find the cursed coins in a heap of 115, including look-alike decoys, and count each mark to open a 3-dial lock | 7-4-9 |
| 5 | The Broken Medallion | Drag 9 scattered, turned pieces into a 3×3 frame and tap them to turn them upright | Skull in the centre, curved rims in the corners, lettered edges reading clockwise |
| 6 | The Moonlit Door | Pick up the note on the floor: it shows a message in the door's symbols with the English underneath. Work out the alphabet and decode the door, ignoring the tally marks and doodles | UNDYING (the note reads YOUNG ONES DIE AT SEA) |
| 7 | Cast Off | Raise the sails in the order the rhyme gives | Jib, Main, Mizzen, Fore |

Progress, time and hint use are saved in `localStorage` under `cursed-tide.save.v1`. "Start over" resets them.

## Code layout

- `src/main.js`: the screens (title, voyage map, stage, win), timer, hints and saving
- `src/stages/*.js`: one file per stage, each `{ title, place, intro, hints[3], answer, outro, mount(root, api) }`
- `src/stages/index.js`: the stage order. To add a room, add stage files and list them here.
- `src/icons.js`: shared line-art SVG icons
