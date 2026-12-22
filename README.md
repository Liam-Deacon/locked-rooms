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

- **Explore.** Choose a place, then read documents, look at objects, pick things up and talk to people. "New" marks anything you have not looked at yet, including new questions for someone you have already met.
- **Use the notebook.** Facts are written down for you, and clues move to a separate list once every puzzle that needs them is solved. There is also space for your own notes. On a small screen, open it with the **Notebook** button.
- **Solve.** Puzzles include ordering, seating plans, dials, combining objects, sharing out power, plotting a route, setting levers and finding words. Each one tells you how many of its sources you have found.
- **Take your time.** Wrong answers cost nothing. After two attempts, some puzzles also tell you how many parts are right.

| Input | Controls |
| --- | --- |
| Mouse or touch | Select any button, card, list or star on the chart |
| Keyboard | Tab and Shift+Tab to move, Enter or Space to choose, arrow keys in lists, Escape to go back or close the notebook |

Sound is optional, off by default, and never needed for a puzzle.

### Hints

Every puzzle has three optional hints: a nudge, a method, and the answer. The game asks for confirmation before it shows the answer. The number of hints used appears in the notebook and at the end, and has no other effect.

### Saves and privacy

Each room saves separately in this browser's `localStorage`. **Reset** asks for confirmation and clears one room only. If the browser blocks storage, you can still play until you close the tab.

There are no accounts, analytics, adverts or payments. The published game does not contact an API: it loads its own static files and nothing else.

### Playing on separate devices

One screen is enough to play together. For two devices on the same private Wi-Fi, one computer can run an optional host. In that mode only, the game exchanges progress with the host you started. See [LAN.md](LAN.md).

## Development

You need Node.js 20.19 or newer.

```sh
npm ci
npm run dev      # local development server
npm test         # engine, story data, full playthrough and save tests
npm run build    # static site in dist/
npm run preview  # serve the built site locally
```

`dev`, `build` and `test` first compile `src/engine.wat` to `src/generated/engine.wasm` with a pinned version of [wabt](https://www.npmjs.com/package/wabt). The compiled file is not committed.

### How it fits together

| Path | Purpose |
| --- | --- |
| `src/engine.wat` | The rules: prerequisites, answers, solved state, attempts, hints, progress and save repair |
| `src/engine.js` | Loads the WebAssembly module and passes text and numbers to it |
| `src/scenarios/` | Story, clues, puzzles and hints for each room |
| `src/game.js` | Connects a story to the engine and a save; has no page code |
| `src/storage.js` | Separate local saves, with a fallback when storage is blocked |
| `src/main.js`, `src/widgets.js`, `src/dom.js` | Pages, puzzle controls and accessible markup |
| `public/art/` | Original SVG scenes. The game still works if one is missing |
| `lan/` | Optional same-Wi-Fi co-op |

The game cannot start without the WebAssembly module, because JavaScript never checks an answer or unlocks anything by itself.

### Changing a puzzle

1. Edit the story, clues and hints in `src/scenarios/`.
2. If the answer or its prerequisites changed, update the matching line in `src/engine.wat`. An answer can be up to 63 bytes long.
3. Update `tests/solutions.mjs`, then run `npm test`.

The tests play every room from start to finish, check that each clue can be reached before it is needed, and work several answers out again from the clue text.

### Spoilers

Solutions are readable in this repository, in `src/engine.wat`, `src/scenarios/` and `tests/solutions.mjs`. They are also present in the published files, so a determined player can find them.

## Release

`.github/workflows/pages.yml` tests and builds every pull request, and deploys `main` to GitHub Pages. You can also start it by hand from the **Actions** tab.

To set it up, open **Settings → Pages** in the GitHub repository and choose **GitHub Actions** as the source. The build uses relative paths, so it works from any sub-path without changes.
