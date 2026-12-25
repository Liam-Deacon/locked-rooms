// Drives an installed Chromium over its DevTools protocol, so that the browser
// tests need no extra package. Set BROWSER_PATH to choose a browser yourself.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const KEYS = {
  Escape: 27,
  Tab: 9,
  Enter: 13,
  ' ': 32,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
};

// A browser that Playwright has already installed, or an ordinary Chrome.
export function findBrowser() {
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  const caches = [join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), '.cache/ms-playwright')];
  for (const cache of caches.filter(existsSync)) {
    const builds = readdirSync(cache)
      .filter((name) => name.startsWith('chromium_headless_shell-'))
      .sort()
      .reverse();
    for (const build of builds) {
      for (const folder of readdirSync(join(cache, build))) {
        for (const name of ['chrome-headless-shell', 'headless_shell']) {
          const path = join(cache, build, folder, name);
          if (existsSync(path)) return path;
        }
      }
    }
  }
  return (
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    ].find(existsSync) ?? null
  );
}

export async function launch(path = findBrowser()) {
  if (!path) throw new Error('No Chromium found. Set BROWSER_PATH to a Chrome or Chromium program.');
  const profile = await mkdtemp(join(tmpdir(), 'locked-rooms-browser-'));
  const child = spawn(
    path,
    [
      '--headless',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-component-update',
      '--hide-scrollbars',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const address = await new Promise((resolve, reject) => {
    let log = '';
    const timer = setTimeout(() => reject(new Error(`The browser did not start.\n${log}`)), 20000);
    child.on('error', reject);
    child.on('exit', (code) => reject(new Error(`The browser stopped with code ${code}.\n${log}`)));
    child.stderr.on('data', (chunk) => {
      log += chunk;
      const found = /DevTools listening on (ws:\S+)/.exec(log);
      if (!found) return;
      clearTimeout(timer);
      resolve(found[1]);
    });
  });

  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('Could not connect to the browser.'));
  });

  let nextId = 0;
  const waiting = new Map();
  const listeners = new Map(); // One per page, by session.
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject, method } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(`${method}: ${message.error.message}`));
      else resolve(message.result);
    } else listeners.get(message.sessionId)?.(message.method, message.params);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      nextId += 1;
      waiting.set(nextId, { resolve, reject, method });
      socket.send(JSON.stringify({ id: nextId, method, params, sessionId }));
    });

  return {
    // Each page has its own storage, like a separate device.
    async page(options) {
      const { browserContextId } = await send('Target.createBrowserContext');
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      return createPage(
        (method, params) => send(method, params, sessionId),
        (listener) => listeners.set(sessionId, listener),
        options,
      );
    },
    async close() {
      child.removeAllListeners('exit');
      const gone = new Promise((resolve) => child.on('exit', resolve));
      await send('Browser.close').catch(() => {});
      socket.close();
      await Promise.race([gone, new Promise((resolve) => setTimeout(resolve, 3000))]);
      child.kill('SIGKILL');
      await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
    },
  };
}

async function createPage(send, listen, { width = 1280, height = 800, touch = false, scale = 1, reducedMotion = false } = {}) {
  const problems = []; // Uncaught errors, console errors and failed requests.
  const requests = [];
  let loaded = null;
  listen((method, params) => {
    if (method === 'Runtime.exceptionThrown') {
      problems.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    }
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      problems.push(params.args.map((arg) => arg.value ?? arg.description).join(' '));
    }
    if (method === 'Network.requestWillBeSent') requests.push(params.request.url);
    if (method === 'Network.responseReceived' && params.response.status >= 400) {
      problems.push(`${params.response.status} ${params.response.url}`);
    }
    if (method === 'Network.loadingFailed' && !params.canceled) problems.push(`failed: ${params.errorText}`);
    if (method === 'Page.loadEventFired') loaded?.();
  });
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Network.enable')]);

  const page = {
    problems,
    requests,
    async resize(next) {
      ({ width, height, touch, scale } = { width, height, touch, scale, ...next });
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: touch });
      await send('Emulation.setTouchEmulationEnabled', { enabled: touch });
    },
    reduceMotion: (reduce) =>
      send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }],
      }),
    // Plays every movement this many times faster. They all still happen.
    async hurry(rate) {
      await send('Animation.enable');
      await send('Animation.setPlaybackRate', { playbackRate: rate });
    },
    async open(url) {
      const done = new Promise((resolve) => {
        loaded = resolve;
      });
      await send('Page.navigate', { url });
      await done;
    },
    // Runs a function inside the page. It cannot see variables from the test, so
    // pass what it needs as arguments.
    async run(fn, ...args) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression: `(${fn})(...${JSON.stringify(args)})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    },
    async until(fn, ...args) {
      const end = Date.now() + 8000;
      while (Date.now() < end) {
        if (await page.run(fn, ...args)) return;
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      throw new Error(`Timed out waiting for ${fn}`);
    },
    // Presses the middle of an element, wherever that is on the screen. Fails if
    // something else is in the way, as it would for a player.
    async press(selector, text = null) {
      const spot = await page.run(
        (query, words) => {
          const all = [...document.querySelectorAll(query)];
          const node = words === null ? all[0] : all.find((one) => one.textContent.includes(words));
          if (!node) return { error: `nothing matches ${query} ${words ?? ''}` };
          node.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
          const box = node.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const hit = document.elementFromPoint(x, y);
          if (hit !== node && !node.contains(hit) && !(hit && hit.closest('label')?.control === node)) {
            return { error: `${query} ${words ?? ''} is covered by ${hit?.outerHTML.slice(0, 160)} at ${x},${y}` };
          }
          return { x, y };
        },
        selector,
        text,
      );
      if (spot.error) throw new Error(spot.error);
      if (touch) {
        await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: spot.x, y: spot.y }] });
        await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        const at = { x: spot.x, y: spot.y, button: 'left', clickCount: 1 };
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x, y: spot.y });
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
      }
    },
    async key(key) {
      const code = KEYS[key];
      const text = key === 'Enter' ? '\r' : key === ' ' ? ' ' : undefined;
      await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, windowsVirtualKeyCode: code, text });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code });
    },
    type: (text) => send('Input.insertText', { text }),
    async shot(path, options = {}) {
      const { data } = await send('Page.captureScreenshot', { format: path.endsWith('.jpg') ? 'jpeg' : 'png', ...options });
      await writeFile(path, Buffer.from(data, 'base64'));
    },
  };
  await page.resize({});
  await page.reduceMotion(reducedMotion);
  return page;
}
