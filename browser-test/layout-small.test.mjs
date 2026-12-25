import { test } from 'node:test';
import { everythingFits } from './layout.mjs';
import { withSite } from './site.mjs';

test('everything fits and can be pressed on the smallest phones', { timeout: 120000 }, () =>
  withSite(async (site) => {
    await test('upright', () => everythingFits(site, { width: 360, height: 640, touch: true, scale: 2 }));
    await test('held sideways', () => everythingFits(site, { width: 667, height: 375, touch: true, scale: 2 }));
  }));
