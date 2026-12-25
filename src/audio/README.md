# Music and effects

This folder can play an ambient track and short effects in each room. **No sound files are supplied yet**, so `audioManifest` is empty, the "Music and effects" button does not appear, and nothing is requested.

The older **Sound** button is separate. It controls the simple tones in `src/sound.js`.

## Adding files

1. Use original recordings or generated audio whose terms allow publication in a public repository and on a public website. Keep a copy of those terms.
2. Have the project owner listen to and approve each file.
3. Put the files in `public/audio/<room>/`. Use `.mp3` or `.m4a`, with lower-case letters, digits and hyphens in the name.
4. List them in `manifest.js`. Rooms are `manor`, `starship` and `night-train`:

   ```js
   export const audioManifest = {
     manor: {
       music: { src: 'audio/manor/ambience.mp3', licence: 'Who made it, how, when, and the terms', approved: true },
       effects: {
         door: { src: 'audio/manor/door.mp3', licence: '…', approved: true },
       },
     },
   };
   ```

5. Run `npm test`. It fails if a listed file is missing, unapproved, has no licence note, or is not a local `.mp3` or `.m4a`.

Every entry is optional. If a licence asks for a visible credit, add one to the game as well.

| Effect | Plays when the player on this device | If missing |
| --- | --- | --- |
| `door` | begins a room, or walks into a place that had to be unlocked | `footsteps` (walking only) |
| `footsteps` | walks into a place that was always open | `door` |
| `machine` | moves a dial, lever or power control, right or wrong | silence |
| `solved` | solves a puzzle | silence |
| `unlock` | solves a puzzle that opens a new place | `solved` |
| `complete` | solves the last puzzle | `solved` |

Tips: keep files small, because players may be on mobile data. Make music that loops cleanly, since browsers can leave a short gap between repeats. Keep effects under about two seconds. Do not let a sound hint at an answer.

## How it behaves

- It is off until the player turns it on, and off again after a reload. The choice is not saved.
- Files load only when they are first needed. Music stops in the lobby, when muted, and when the page is in the background.
- Effects come from local actions only. Loading a save or receiving co-op progress is silent.
- Finding objects has no effect. The game records a find while it draws the page, which co-op updates also do.
- On devices that ignore volume changes, such as iPhones and iPads, the level sliders become on/off boxes.

## Checks before release

`npm test` uses fake media objects, so it cannot tell how anything sounds or how a real browser behaves. With approved files in place, check by hand on a computer, an iPhone or iPad, and an Android phone or tablet:

- [ ] Before turning it on, the browser's network panel shows no request for `audio/`.
- [ ] Music starts from the button, loops acceptably, and changes with the room, including with the browser's Back button.
- [ ] Each effect plays once, at a comfortable level against the music.
- [ ] Mute, both levels (or both boxes) and Turn off all work.
- [ ] Sound stops when the phone is locked or another app is opened, and the lock-screen controls do not restart it. Music returns with the page, or "Try again" appears.
- [ ] Silent mode, headphones and an incoming call behave sensibly.
- [ ] The dialog works by touch, keyboard and screen reader, in portrait and landscape.
- [ ] In a co-op session, a partner's progress is silent on this device, and files play from the LAN host.
