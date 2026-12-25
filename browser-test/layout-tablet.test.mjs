import { test } from 'node:test';
import { everythingFits } from './layout.mjs';
import { withSite } from './site.mjs';

test('everything fits and can be pressed on a tablet', { timeout: 120000 }, () =>
  withSite(async (site) => {
    await test('upright', () => everythingFits(site, { width: 768, height: 1024, touch: true, scale: 2 }));
    await test('on its side', () => everythingFits(site, { width: 1024, height: 768, touch: true, scale: 2 }));
  }));
