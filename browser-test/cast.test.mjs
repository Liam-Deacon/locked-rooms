import assert from 'node:assert/strict';
import { test } from 'node:test';
import { painter } from '../src/art/kit.js';
import { CAST, bust } from '../src/art/people.js';
import { withStudio } from './studio.mjs';

test('every character has a portrait that draws', { timeout: 30000 }, () =>
  withStudio(async (show) => {
    const pictures = Object.keys(CAST).map((id) => {
      const p = painter({ width: 300, height: 290 });
      p.rect(0, 0, 300, 290, p.radial([['#5a4a48', 0], ['#1a141c', 1]], 0.4, 0.4, 0.7));
      p.group({ transform: 'translate(150 125) scale(1.25)' }, () => bust(p, id));
      return p.finish();
    });
    const sizes = await show('cast', pictures, 300);
    assert.ok(sizes.every((size) => size.width === 300));
  }));
