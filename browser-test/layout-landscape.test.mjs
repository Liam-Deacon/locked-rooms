import { test } from 'node:test';
import { everythingFits } from './layout.mjs';
import { LANDSCAPE, withSite } from './site.mjs';

test('everything fits and can be pressed on a phone held sideways', { timeout: 120000 }, () => withSite((site) => everythingFits(site, LANDSCAPE)));
