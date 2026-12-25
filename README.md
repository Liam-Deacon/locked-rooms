# The Locked Rooms

Three original escape rooms to play in a browser, made for adults solving together.

| Room | Setting | Puzzles |
| --- | --- | --- |
| The Thornleigh Star | A country house on midsummer night, 1926 | 9 |
| The Quiet Between Stars | A survey ship adrift beside a ring of ice | 8 |
| The Midnight Meridian | An art deco sleeper train, 1934 | 8 |

Each room is designed to take roughly 45 to 60 minutes on a first play without hints. That is an estimate of five to seven minutes per puzzle, including reading and discussion. It has not been measured with players. There is no countdown.

Nobody is harmed in any of the stories.

## How to play

- **Explore.** Each place is a picture. Press whatever catches the light to look at it closely, talk to people, and go through the doors. The brightest marks are things you have not looked at yet. On a narrow screen, swipe or use the arrows to look along the room.
- **Read as little as you like.** Most things say one line. Press **In full** for the rest, or choose **Always show the full story text** in the menu.
- **Use the notebook.** Facts are written down for you, and clues move to a separate list once every puzzle that needs them is solved. There is also space for your own notes, and the story so far.
- **Use the list instead.** **List** names everything in the room, if a picture is hard to see or press.
- **Solve.** Puzzles include ordering, seating plans, dials, combining objects, sharing out power, plotting a route, setting levers and finding words. Each one tells you how many of its sources you have found.
- **Take your time.** Wrong answers cost nothing. After two attempts, some puzzles also tell you how many parts are right.

| Input | Controls |
| --- | --- |
| Mouse or touch | Press anything marked in the picture. **Back**, or the browser's own Back, returns to the room |
| Keyboard | Tab and Shift+Tab to move, Enter or Space to choose, arrow keys in lists, Escape to go back or close the notebook |
| Screen reader | Everything in the picture is a named button, and clues are real text, never only a picture |

Sound is optional, off by default, and never needed for a puzzle.

### Hints

Every puzzle has three optional hints: a nudge, a method, and the answer. The game asks for confirmation before it shows the answer. The number of hints used appears in the notebook and at the end, and has no other effect.

### Movement

You step into rooms and up to things, and doors, dials, locks and lamps move as you play. Once a room is still, only its lights keep moving, slowly. The game follows your device's reduced motion setting. You can also tick **Reduce motion** on the opening page or in a room's menu, and this browser remembers it. No puzzle depends on movement.

### Saves and privacy

Each room saves separately in this browser's `localStorage`. **Reset** asks for confirmation and clears one room only. If the browser blocks storage, you can still play until you close the tab.

There are no accounts, analytics, adverts or payments. The published game does not contact an API: it loads its own static files and nothing else.

### Playing on separate devices

One screen is enough to play together. For two devices on the same private Wi-Fi, one computer can run an optional host. In that mode only, the game exchanges progress with the host you started. See [LAN.md](LAN.md).

## Development

You need Node.js 20.19 or newer.

```sh
npm ci
npm run dev           # local development server
npm test              # engine, story data, full playthrough, pictures, save and audio tests
npm run test:browser  # plays the built site in a real browser
npm run build         # static site in dist/
npm run preview       # serve the built site locally
```

The browser tests need Node.js 22 or newer and a Chromium. They use one that Playwright has installed, or Google Chrome. Set `BROWSER_PATH` to choose another. They save pictures of what they see in `.shots/`, which is not committed. The release workflow does not run them.

`dev`, `build` and `test` first compile `src/engine.wat` to `src/generated/engine.wasm` with a pinned version of [wabt](https://www.npmjs.com/package/wabt). The compiled file is not committed.

### How it fits together

| Path | Purpose |
| --- | --- |
| `src/engine.wat` | The rules: prerequisites, answers, solved state, attempts, hints, progress and save repair |
| `src/engine.js` | Loads the WebAssembly module and passes text and numbers to it |
| `src/scenarios/` | Story, clues, puzzles and hints for each room |
| `src/game.js` | Connects a story to the engine and a save; has no page code |
| `src/storage.js` | Separate local saves, with a fallback when storage is blocked |
| `src/main.js`, `src/dom.js` | Pages, close-ups, notebook and accessible markup |
| `src/stage.js` | The room on screen: its picture, what can be pressed in it, and the step from one view to the next |
| `src/art/` | Every room, close-up, item and portrait, drawn in code as SVG. `kit.js` is the paintbox: perspective, light, shadow and texture |
| `src/pictures.js` | Chooses the picture for what has been found and solved, and paints it once |
| `src/widgets.js`, `src/looks.js` | Puzzle controls: bells, piano, clock, place cards, star chart and so on |
| `src/papers.js`, `src/words.js` | What each document is written on, and how much of the story to show |
| `src/audio/` | Optional music and effects. Hidden until files are supplied: see [its README](src/audio/README.md) |
| `src/motion.js`, `src/motion.css`, `src/scenery.js` | What moves and when, how it moves, and the lights drawn over the scenes |
| `public/art/` | The three opening pictures. The game still works if one is missing |
| `lan/` | Optional same-Wi-Fi co-op |

The game cannot start without the WebAssembly module, because JavaScript never checks an answer or unlocks anything by itself.

### Changing a puzzle

1. Edit the story, clues and hints in `src/scenarios/`.
2. If the answer or its prerequisites changed, update the matching line in `src/engine.wat`. An answer can be up to 63 bytes long.
3. Update `tests/solutions.mjs`, then run `npm test`.

The tests play every room from start to finish, check that each clue can be reached before it is needed, and work several answers out again from the clue text.

### Changing a picture

Rooms are in `src/art/manor.js`, `ship.js` and `train.js`, and close-ups are in `src/art/close/`. A room is drawn in metres, so anything placed in it lands in the right perspective. `p.spot(id, …)` marks where something can be pressed.

A picture is told what has been found and solved, and may change with it, but must never give away an answer. `tests/scenes.test.mjs` checks this. It also checks that everything in the story can be pressed, that nothing is covered, and that solving a puzzle changes its room.

### Spoilers

Solutions are readable in this repository, in `src/engine.wat`, `src/scenarios/` and `tests/solutions.mjs`. They are also present in the published files, so a determined player can find them.

## Release

`.github/workflows/pages.yml` tests and builds every pull request, and deploys `main` to GitHub Pages. You can also start it by hand from the **Actions** tab.

To set it up, open **Settings → Pages** in the GitHub repository and choose **GitHub Actions** as the source. The build uses relative paths, so it works from any sub-path without changes.
