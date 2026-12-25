import { test } from 'node:test';
import { everythingFits } from './layout.mjs';
import { PORTRAIT, withSite } from './site.mjs';

test('everything fits and can be pressed on an upright phone', { timeout: 120000 }, () => withSite((site) => everythingFits(site, PORTRAIT)));
