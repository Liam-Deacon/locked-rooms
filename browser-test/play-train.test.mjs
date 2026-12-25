import { test } from 'node:test';
import { playThrough } from './play.mjs';
import { PORTRAIT, withSite } from './site.mjs';

test('the Midnight Meridian can be played to the end on an upright phone', { timeout: 180000 }, () =>
  withSite((site) => playThrough(site, 'night-train', PORTRAIT, 'end-train')));
