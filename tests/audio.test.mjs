// No sound is made or read here. Every media element is a fake, and the file
// names below do not exist.
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { describe, test } from 'node:test';
import { mergeShared } from '../lan/state.mjs';
import { createAudioControls, describeAudio } from '../src/audio/controls.js';
import { CUES, cuesFor } from '../src/audio/cues.js';
import { audioManifest, readManifest } from '../src/audio/manifest.js';
import { createAudioPlayer, followPage } from '../src/audio/player.js';
import { createGame, emptyValue } from '../src/game.js';
import { scenarios, scenarioById } from '../src/scenarios/index.js';
import { createStorage } from '../src/storage.js';
import { memoryBackend, newEngine, newStorage } from './helpers.mjs';
import { solutions } from './solutions.mjs';

const roomIds = scenarios.map((scenario) => scenario.id);
const manor = scenarioById('manor');

const asset = (src) => ({ src, licence: 'Fake entry for tests', approved: true });
const MANOR_MUSIC = 'audio/manor/ambience.mp3';
const SHIP_MUSIC = 'audio/starship/ambience.m4a';
const SOLVED = 'audio/manor/solved.mp3';
const UNLOCK = 'audio/manor/unlock.mp3';
const supplied = readManifest(
  {
    manor: { music: asset(MANOR_MUSIC), effects: { solved: asset(SOLVED), unlock: asset(UNLOCK) } },
    starship: { music: asset(SHIP_MUSIC) },
  },
  roomIds,
);

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
const failure = (name) => Object.assign(new Error(name), { name });

class FakeMedia {
  #browser;
  #volume = 1;
  src = '';
  preload = 'auto';
  loop = false;
  paused = true;
  currentTime = 0;
  plays = 0;

  constructor(browser) {
    this.#browser = browser;
  }
  get volume() {
    return this.#volume;
  }
  set volume(value) {
    if (!this.#browser.fixedVolume) this.#volume = value;
  }
  play() {
    this.plays += 1;
    return this.#browser.play(this);
  }
  pause() {
    this.paused = true;
  }
  removeAttribute(name) {
    if (name === 'src') this.src = '';
  }
  load() {}
}

const playsNormally = (media) => {
  media.paused = false;
  return Promise.resolve();
};

function setUp(manifest = supplied) {
  const made = [];
  const browser = { fixedVolume: false, play: playsNormally };
  const player = createAudioPlayer({
    manifest,
    createMedia() {
      const media = new FakeMedia(browser);
      made.push(media);
      return media;
    },
  });
  return { player, browser, made, find: (src) => made.find((media) => media.src === `./${src}`) };
}

function turnedOn(room = 'manor') {
  const all = setUp();
  all.player.setRoom(room);
  all.player.enable();
  return all;
}

describe('audio manifest', () => {
  const files = (rooms) =>
    Object.values(rooms)
      .flatMap(({ music, effects = {} }) => [music, ...Object.values(effects)])
      .filter(Boolean);

  test('every file listed for release is approved, licensed and present', async () => {
    const accepted = files(readManifest(audioManifest, roomIds));
    assert.deepEqual(accepted.toSorted(), files(audioManifest).map((entry) => entry.src).toSorted());
    for (const src of accepted) await access(new URL(`../public/${src}`, import.meta.url));
  });

  test('leaves out anything unapproved, unlicensed, remote or unexpected', () => {
    const good = asset(MANOR_MUSIC);
    const bad = [
      null,
      { ...good, approved: false },
      { ...good, approved: 'yes' },
      { ...good, licence: ' ' },
      { src: MANOR_MUSIC, approved: true },
      asset('https://example.com/audio/song.mp3'),
      asset('//example.com/song.mp3'),
      asset('audio/../../song.mp3'),
      asset('data:audio/mpeg;base64,'),
      asset('audio/manor/song.ogg'),
    ];
    for (const entry of bad) {
      assert.deepEqual(readManifest({ manor: { music: entry, effects: { door: entry } } }, roomIds), {});
    }
    assert.deepEqual(readManifest({ attic: { music: good }, manor: { effects: { whistle: good } } }, roomIds), {});
  });
});

describe('audio player', () => {
  test('with no files, nothing is offered, made or requested', async () => {
    const { player, made } = setUp(readManifest({}, roomIds));
    const controls = createAudioControls(player);
    for (const id of roomIds) {
      player.setRoom(id);
      player.enable();
      player.cue(CUES);
      // There is no document in these tests, so building a control would throw.
      assert.equal(controls.buttonFor(id), null);
    }
    await settle();
    assert.equal(player.state().enabled, false);
    assert.equal(player.canPlay(CUES), false);
    assert.equal(made.length, 0);
  });

  test('makes and requests nothing until it is turned on', () => {
    const { player, made, find } = setUp();
    player.setRoom('manor');
    player.setLevel('music', 0.4);
    player.setHidden(true);
    player.setHidden(false);
    player.cue(['solved']);
    assert.equal(made.length, 0);

    player.enable();
    const music = find(MANOR_MUSIC);
    assert.equal(music.plays, 1);
    assert.equal(music.loop, true);
    assert.equal(music.preload, 'none');
    assert.equal(music.volume, 0.4);
    assert.equal(find(SOLVED), undefined, 'effects wait until they are needed');
  });

  test('changes music with the room, on one element, and stops in the lobby', () => {
    const { player, find } = turnedOn();
    const music = find(MANOR_MUSIC);
    player.cue(['solved']);
    const effect = find(SOLVED);

    player.setRoom('manor');
    assert.equal(music.plays, 1, 'drawing the same room again does not restart it');

    player.setRoom('starship');
    assert.equal(find(SHIP_MUSIC), music);
    assert.equal(music.plays, 2);
    assert.deepEqual([effect.paused, effect.src], [true, '']);

    player.setRoom('night-train');
    assert.deepEqual([music.paused, music.src], [true, ''], 'a room without files is silent');

    player.setRoom('manor');
    player.setRoom(null);
    assert.deepEqual([music.paused, music.src], [true, '']);
  });

  test('music and effects have separate levels', () => {
    const { player, find } = turnedOn();
    const music = find(MANOR_MUSIC);
    player.setLevel('music', 0.2);
    player.setLevel('effects', 0.9);
    player.cue(['solved']);
    assert.equal(music.volume, 0.2);
    assert.equal(find(SOLVED).volume, 0.9);

    player.setLevel('music', 0);
    assert.equal(music.paused, true);
    player.cue(['solved']);
    assert.equal(find(SOLVED).plays, 2, 'effects carry on without music');

    player.setLevel('effects', 0);
    assert.equal(find(SOLVED).paused, true);
    player.cue(['solved']);
    assert.equal(find(SOLVED).plays, 2);
    player.setLevel('effects', 7);
    assert.equal(player.state().levels.effects, 1);
  });

  test('mute silences everything, and turning off unloads it', () => {
    const { player, find } = turnedOn();
    const music = find(MANOR_MUSIC);
    player.cue(['solved']);
    const effect = find(SOLVED);

    player.setMuted(true);
    player.cue(['solved']);
    assert.deepEqual([music.paused, effect.paused, effect.plays], [true, true, 1]);

    player.setMuted(false);
    assert.equal(music.paused, false);

    player.disable();
    assert.deepEqual([music.src, effect.src], ['', '']);
    player.setRoom('starship');
    assert.equal(music.src, '');
  });

  test('is silent in the background and does not catch up on effects', () => {
    const { player, find } = turnedOn();
    const doc = Object.assign(new EventTarget(), { hidden: false });
    const win = new EventTarget();
    followPage(player, doc, win);
    const music = find(MANOR_MUSIC);

    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(music.paused, true);
    player.cue(['solved']);

    doc.hidden = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(music.paused, false);
    assert.equal(find(SOLVED), undefined);

    win.dispatchEvent(new Event('pagehide'));
    assert.equal(music.paused, true);
    win.dispatchEvent(new Event('pageshow'));
    assert.equal(music.paused, false);
  });

  test('a browser that refuses playback can be asked again', async () => {
    const { player, browser, find } = setUp();
    browser.play = () => Promise.reject(failure('NotAllowedError'));
    player.setRoom('manor');
    player.enable();
    player.cue(['solved']);
    await settle();
    assert.equal(player.state().blocked, true);
    assert.equal(find(MANOR_MUSIC).plays, 1, 'it does not keep trying by itself');

    browser.play = playsNormally;
    player.enable();
    await settle();
    assert.equal(player.state().blocked, false);
    assert.equal(find(MANOR_MUSIC).paused, false);
    assert.equal(find(SOLVED).plays, 1, 'the refused effect is not played late');
  });

  test('a refusal that arrives after leaving the room is ignored', async () => {
    const { player, browser } = setUp();
    let refuse;
    browser.play = () =>
      new Promise((_, reject) => {
        refuse = reject;
      });
    player.setRoom('manor');
    player.enable();
    player.setRoom(null);
    refuse(failure('NotAllowedError'));
    await settle();
    assert.equal(player.state().blocked, false);
  });

  test('a file that will not play is not requested again', async () => {
    const { player, browser, made } = setUp();
    browser.play = (media) => {
      media.paused = false;
      return Promise.reject(failure('NotSupportedError'));
    };
    player.setRoom('manor');
    player.enable();
    player.cue(['solved']);
    await settle();
    const { failed, blocked, channels } = player.state();
    assert.deepEqual([failed, blocked], [true, false]);
    assert.deepEqual(channels, { music: false, effects: true }, 'the unlock effect is still untried');

    const count = made.length;
    player.setMuted(true);
    player.setMuted(false);
    player.cue(['solved']);
    assert.equal(made.length, count);
    assert.equal(made.reduce((sum, media) => sum + media.plays, 0), 2);
  });

  test('a play() that throws does not reach the game', async () => {
    const { player, browser } = setUp();
    browser.play = () => {
      throw new Error('broken');
    };
    player.setRoom('manor');
    player.enable();
    const game = createGame(await newEngine(), manor, newStorage(), (event) => player.cue(cuesFor(event)));
    game.submit(manor.puzzles[0], solutions.manor.bells);
    await settle();
    assert.equal(game.solvedCount(), 1);
    assert.equal(player.state().blocked, true);
  });

  test('notices when only the device can change the volume', async () => {
    const { player, browser, find } = setUp();
    browser.fixedVolume = true;
    player.setRoom('manor');
    player.enable();
    await settle();
    assert.equal(player.state().adjustable, false);
    player.setLevel('music', 0);
    assert.equal(find(MANOR_MUSIC).paused, true, 'music can still be switched off by itself');
    assert.equal(player.canPlay(['solved']), true);
  });

  test('plays the first choice that has a file, or nothing', () => {
    const { player, find } = turnedOn();
    player.cue(['unlock', 'solved']);
    assert.equal(find(UNLOCK).plays, 1);
    assert.equal(find(SOLVED), undefined);
    player.cue(['complete', 'solved']);
    assert.equal(find(SOLVED).plays, 1);
    assert.equal(player.canPlay(['machine']), false);
  });

  test('describes its state in words', () => {
    const on = { enabled: true, muted: false, blocked: false, failed: false };
    assert.equal(describeAudio({ ...on, enabled: false }).label, 'off');
    assert.equal(describeAudio(on).label, 'on');
    assert.equal(describeAudio({ ...on, muted: true }).label, 'muted');
    assert.match(describeAudio({ ...on, blocked: true }).text, /Try again/);
    assert.match(describeAudio({ ...on, failed: true }).text, /works without/);
  });
});

describe('sound cues', () => {
  async function record(scenario, storage = newStorage()) {
    const events = [];
    const game = createGame(await newEngine(), scenario, storage, (event) => events.push(event));
    return { game, events };
  }

  test('follow local actions, once each', async () => {
    const { game, events } = await record(manor);
    const [bells] = manor.puzzles;
    game.start();
    game.start();
    game.moveTo('hall'); // Already here.
    game.moveTo('dining'); // Still locked.
    game.moveTo('passage');
    game.submit(bells, emptyValue(bells));
    game.submit(bells, ['library']);
    game.submit(bells, solutions.manor.bells);
    game.submit(bells, solutions.manor.bells);
    game.moveTo('dining');
    game.examine(game.object('shawl'));
    game.takeHint(manor.puzzles[1]);
    game.setNotes('Look again');
    game.reset();
    assert.deepEqual(events.map((event) => cuesFor(event)[0]), ['door', 'footsteps', 'unlock', 'door']);
  });

  test('machine controls sound the same whatever they are set to', () => {
    for (const puzzle of scenarios.flatMap((scenario) => scenario.puzzles)) {
      const expected = ['allocate', 'dials', 'toggle'].includes(puzzle.type) ? ['machine'] : [];
      assert.deepEqual(cuesFor({ type: 'adjust', puzzle }), expected, puzzle.id);
    }
  });

  for (const scenario of scenarios) {
    test(`${scenario.title}: one cue per solve, and saves are unchanged`, async () => {
      const heard = memoryBackend();
      const plain = memoryBackend();
      const { game, events } = await record(scenario, createStorage(heard));
      const silent = createGame(await newEngine(), scenario, createStorage(plain));
      for (const puzzle of scenario.puzzles) {
        game.submit(puzzle, solutions[scenario.id][puzzle.id]);
        silent.submit(puzzle, solutions[scenario.id][puzzle.id]);
      }
      assert.equal(events.length, scenario.puzzles.length);
      assert.deepEqual(events.map((event) => event.complete), scenario.puzzles.map((_, i, all) => i === all.length - 1));
      const known = events.flatMap(cuesFor).every((name) => CUES.includes(name));
      assert.ok(known);
      assert.deepEqual(heard.data, plain.data);

      const reloaded = await record(scenario, createStorage(heard));
      assert.equal(reloaded.game.isComplete(), true);
      assert.deepEqual(reloaded.events, [], 'a finished save loads in silence');
    });
  }

  test('a local solve is heard, but saved and co-op progress is not', async () => {
    const { player, find } = turnedOn();
    const storage = newStorage();
    const playCue = (event) => player.cue(cuesFor(event));
    const game = createGame(await newEngine(), manor, storage, playCue);

    const remote = { solved: 1, clues: [], items: [], hints: {} };
    game.restoreSession(mergeShared(game.save, remote, manor.puzzles.length));
    assert.equal(game.solvedCount(), 1);
    assert.equal(find(UNLOCK), undefined);

    game.submit(manor.puzzles[1], solutions.manor.seating);
    assert.equal(find(UNLOCK).plays, 1);

    const reloaded = createGame(await newEngine(), manor, storage, playCue);
    assert.equal(reloaded.solvedCount(), 2);
    assert.equal(find(UNLOCK).plays, 1);
  });
});
