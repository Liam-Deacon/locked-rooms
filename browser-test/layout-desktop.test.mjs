import { test } from 'node:test';
import { everythingFits } from './layout.mjs';
import { DESKTOP, withSite } from './site.mjs';

test('everything fits and can be pressed on a computer', { timeout: 120000 }, () => withSite((site) => everythingFits(site, DESKTOP)));
