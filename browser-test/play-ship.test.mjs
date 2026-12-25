import { test } from 'node:test';
import { playThrough } from './play.mjs';
import { LANDSCAPE, withSite } from './site.mjs';

test('the Perdita can be played to the end on a phone held sideways', { timeout: 180000 }, () =>
  withSite((site) => playThrough(site, 'starship', LANDSCAPE, 'end-ship')));
