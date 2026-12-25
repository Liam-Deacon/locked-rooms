// Plays supplied music and effects through HTMLAudioElement. No element is made
// and no file is requested until the player turns it on. A sound that cannot
// play is dropped, so that it never gets in the way of the game.

const clamp = (value) => Math.min(1, Math.max(0, Number(value) || 0));

// `manifest` comes from readManifest(). Tests pass fake media objects.
export function createAudioPlayer({ manifest, base = './', createMedia = () => new Audio() }) {
  const levels = { music: 0.5, effects: 0.7 };
  const failed = new Set(); // Files that would not play. They are not asked for again.
  const effects = new Map(); // One element per effect file, for the current room.
  const listeners = new Set();

  let room = null;
  let enabled = false;
  let muted = false;
  let hidden = false;
  let blocked = false;
  let checkedLevels = false;
  let adjustable = true;

  // One element plays the music in every room, because phones may only allow
  // later playback on an element that a tap has already started.
  let music = null;
  let loaded = null;
  let turn = 0;

  const notify = () => listeners.forEach((listener) => listener());
  const usable = (src) => (src && !failed.has(src) ? src : null);

  function prepare(media, src, loop) {
    media.preload = 'none'; // Set before src, so that nothing loads until play().
    media.loop = loop;
    media.src = base + src;
    return media;
  }

  // Stops the sound and any download that is still running.
  function unload(media) {
    media.pause();
    media.removeAttribute('src');
    media.load();
  }

  // Async functions run up to their first `await` at once, so play() is still
  // called inside the tap or key press that led here.
  async function startMusic(src) {
    turn += 1;
    const mine = turn;
    try {
      music ??= createMedia();
      if (loaded !== src) {
        prepare(music, src, true);
        loaded = src;
      }
      music.volume = levels.music;
      await music.play();
    } catch (error) {
      if (mine !== turn) return; // Stopped or replaced while it was starting.
      if (error?.name === 'NotSupportedError') {
        failed.add(src);
        updateMusic();
      } else {
        blocked = true;
      }
      notify();
    }
  }

  // Makes the music match the current room and settings.
  function updateMusic() {
    const src = enabled ? usable(manifest[room]?.music) : null;
    blocked = false;
    if (loaded && loaded !== src) {
      turn += 1;
      unload(music);
      loaded = null;
    }
    if (!src || muted || hidden || !levels.music) {
      turn += 1;
      music?.pause();
    } else if (loaded === src && !music.paused) {
      music.volume = levels.music;
    } else {
      startMusic(src);
    }
  }

  function effectFor(names) {
    if (!enabled || muted || hidden || !levels.effects) return null;
    const files = manifest[room]?.effects ?? {};
    return names.map((name) => usable(files[name])).find(Boolean) ?? null;
  }

  async function startEffect(src) {
    try {
      if (!effects.has(src)) effects.set(src, prepare(createMedia(), src, false));
      const media = effects.get(src);
      media.volume = levels.effects;
      media.currentTime = 0;
      await media.play();
    } catch (error) {
      // A refused effect is never kept for later, when it would make no sense.
      if (error?.name !== 'NotSupportedError') return;
      failed.add(src);
      notify();
    }
  }

  const pauseEffects = () => effects.forEach((media) => media.pause());

  function dropEffects() {
    effects.forEach(unload);
    effects.clear();
  }

  // iPhones and iPads ignore volume changes, and may only show it a moment later.
  function checkLevels() {
    if (checkedLevels) return;
    checkedLevels = true;
    const probe = createMedia();
    probe.volume = 0.5;
    setTimeout(() => {
      if (probe.volume === 0.5) return;
      adjustable = false;
      notify();
    }, 0);
  }

  return {
    onChange: (listener) => listeners.add(listener),
    hasAudio: (id) => Boolean(manifest[id]),
    canPlay: (names) => effectFor(names) !== null,

    state() {
      const files = manifest[room] ?? { music: null, effects: {} };
      const sources = Object.values(files.effects);
      return {
        room,
        enabled,
        muted,
        blocked,
        adjustable,
        levels: { ...levels },
        channels: { music: Boolean(usable(files.music)), effects: sources.some(usable) },
        failed: [files.music, ...sources].some((src) => failed.has(src)),
      };
    },

    // Call from a tap or key press. Calling it again retries blocked music.
    enable() {
      if (!Object.keys(manifest).length) return;
      enabled = true;
      updateMusic();
      checkLevels();
      notify();
    },
    disable() {
      enabled = false;
      muted = false;
      dropEffects();
      updateMusic();
      notify();
    },
    setMuted(next) {
      muted = next;
      if (muted) pauseEffects();
      updateMusic();
      notify();
    },
    setLevel(channel, value) {
      levels[channel] = clamp(value);
      if (channel === 'music') {
        updateMusic();
      } else {
        effects.forEach((media) => {
          media.volume = levels.effects;
        });
        if (!levels.effects) pauseEffects();
      }
      notify();
    },
    // The scenario on screen, or null in the lobby.
    setRoom(id) {
      if (id === room) return;
      dropEffects();
      room = id;
      updateMusic();
      notify();
    },
    setHidden(next) {
      if (next === hidden) return;
      hidden = next;
      if (hidden) pauseEffects();
      updateMusic();
      notify();
    },
    // Call straight from a local action. Plays the first of `names` that has a file.
    cue(names) {
      const src = effectFor(names);
      if (src) startEffect(src);
    },
  };
}

// Silences the player while the page is in the background.
export function followPage(player, doc = document, win = window) {
  const update = () => player.setHidden(doc.hidden);
  doc.addEventListener('visibilitychange', update);
  win.addEventListener('pageshow', update);
  win.addEventListener('pagehide', () => player.setHidden(true));
  update();
}
