import { test } from 'node:test';
import { playThrough } from './play.mjs';
import { DESKTOP, withSite } from './site.mjs';

test('Thornleigh Hall can be played to the end on a computer', { timeout: 180000 }, () =>
  withSite((site) => playThrough(site, 'manor', DESKTOP, 'end-manor')));
