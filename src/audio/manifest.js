// Supplied music and effects, by room. It stays empty until original files have
// been approved and added to public/audio/. See README.md in this folder.
import { CUES } from './cues.js';

export const audioManifest = {};

// Only files published with the game, in formats that phones can play.
const FILE = /^audio\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:mp3|m4a)$/;

function fileOf(asset) {
  const ready =
    asset?.approved === true &&
    typeof asset.licence === 'string' &&
    asset.licence.trim() !== '' &&
    typeof asset.src === 'string' &&
    FILE.test(asset.src);
  return ready ? asset.src : null;
}

// Keeps the usable files only. A room without any is left out altogether.
export function readManifest(raw, roomIds) {
  const rooms = {};
  for (const id of roomIds) {
    const music = fileOf(raw[id]?.music);
    const effects = {};
    for (const cue of CUES) {
      const src = fileOf(raw[id]?.effects?.[cue]);
      if (src) effects[cue] = src;
    }
    if (music || Object.keys(effects).length) rooms[id] = { music, effects };
  }
  return rooms;
}
