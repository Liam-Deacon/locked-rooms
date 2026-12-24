import './style.css';
import '../lan/style.css';
import { installLanPanel } from '../lan/panel.mjs';
import { mergeShared, wireSnapshot } from '../lan/state.mjs';
import wasmUrl from './generated/engine.wasm?url';
import { EngineError, loadEngine, MAX_HINTS, RESULT } from './engine.js';
import { createStorage, browserBackend, emptySave } from './storage.js';
import { createGame, emptyValue } from './game.js';
import { scenarios, scenarioById } from './scenarios/index.js';
import { button, confirmDialog, h, story } from './dom.js';
import { buildWidget } from './widgets.js';
import { playSolved, soundEnabled, toggleSound } from './sound.js';

const app = document.querySelector('#app');
const soloStorage = createStorage(browserBackend());
let lan = null;
let presentedLanRoom = null;
const storage = {
  get persistent() { return soloStorage.persistent; },
  load(id) { return soloStorage.load(id); },
  save(id, data) {
    if (lan?.active && lan.id === id) lan.publish();
    else soloStorage.save(id, data);
  },
  clear(id) { if (!(lan?.active && lan.id === id)) soloStorage.clear(id); },
};
const games = new Map();
const drafts = new Map(); // Unfinished answers, kept until the tab closes.

// What the player is looking at inside a room: null, or { type, id }.
let open = null;
let notebookOpen = false;

const KINDS = {
  document: 'Read',
  observe: 'Look closely',
  person: 'Talk to',
  item: 'Pick up',
};

const HINT_NAMES = ['a nudge', 'a method', 'the answer'];

// ---- Shared pieces --------------------------------------------------------

function art(scenario, className) {
  const image = h('img', {
    src: `${import.meta.env.BASE_URL}${scenario.art}`,
    alt: scenario.artAlt,
    width: 1280,
    height: 720,
    // The themed CSS backdrop behind the picture stands in if it is missing.
    onerror: () => image.remove(),
  });
  return h('div', { class: `art ${className}`, 'data-theme': scenario.id }, image);
}

function storageNotice() {
  return storage.persistent
    ? null
    : h(
        'p',
        { class: 'notice', role: 'note' },
        'This browser is not allowing saves. You can still play, but progress will be lost when you close the tab.',
      );
}

const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function progressBar(game) {
  const total = game.scenario.puzzles.length;
  const solved = game.solvedCount();
  return h(
    'div',
    { class: 'progress' },
    h('progress', { max: 100, value: game.progress(), 'aria-label': 'Puzzles solved' }),
    h('span', null, `${solved} of ${total} solved`),
  );
}

function clearDrafts(scenarioId) {
  for (const key of drafts.keys()) if (key.startsWith(`${scenarioId}:`)) drafts.delete(key);
}

async function resetRoom(game) {
  const { id, title } = game.scenario;
  if (lan?.active && lan.id === id) {
    await confirmDialog({title:'Shared room',text:'Leaving co-op returns you to your separate solo save. Restart the host only if everyone agrees to clear shared progress.',confirm:'Leave co-op',cancel:'Stay in room'}).then(yes=>{if(yes)lan.disconnect();});
    return;
  }
  const confirmed = await confirmDialog({
    title: `Reset ${title}?`,
    text: 'This erases your progress, clues, hints and notes for this room. The other rooms are not affected. It cannot be undone.',
    confirm: 'Reset this room',
    cancel: 'Keep my progress',
  });
  if (!confirmed) return;
  game.reset();
  clearDrafts(id);
  open = null;
  notebookOpen = false;
  render();
}

// ---- Lobby ----------------------------------------------------------------

function lobbyCard(scenario) {
  const game = games.get(scenario.id);
  const { started } = game.save;
  const done = game.isComplete();
  const action = done ? 'Look back' : started ? 'Continue' : 'Enter';
  return h(
    'li',
    { class: 'room-card', 'data-theme': scenario.id },
    art(scenario, 'thumb'),
    h(
      'div',
      { class: 'room-card-text' },
      h('p', { class: 'eyebrow' }, scenario.setting),
      h('h2', null, scenario.title),
      h('p', null, scenario.tagline),
      h('p', { class: 'muted' }, scenario.tone),
      h('p', { class: 'muted' }, `${count(scenario.puzzles.length, 'puzzle')}, roughly 45 to 60 minutes`),
      started && progressBar(game),
      h(
        'div',
        { class: 'actions' },
        h('a', { class: 'button primary', href: `#/${scenario.id}`, 'aria-label': `${action}: ${scenario.title}` }, action),
        started && button('Reset', () => resetRoom(game), { 'aria-label': `Reset ${scenario.title}` }),
      ),
    ),
  );
}

function lobby() {
  document.title = 'The Locked Rooms';
  document.body.dataset.theme = 'lobby';
  return [
    h(
      'main',
      { class: 'lobby' },
      h(
        'header',
        { class: 'hero' },
        h('h1', { tabindex: '-1', 'data-focus': true }, 'The Locked Rooms'),
        h('p', null, 'Three mysteries. Explore alone, share one screen, or play together on the same Wi-Fi.'),
        h('div', {'data-lan-mount': ''}),
      ),
      storageNotice(),
      h('ul', { class: 'room-cards' }, scenarios.map(lobbyCard)),
      h(
        'section',
        { class: 'how' },
        h('h2', null, 'How to play'),
        h(
          'ul',
          null,
          h('li', null, 'Explore each place. Read documents, look closely at objects and talk to people. New questions appear as the story moves on.'),
          h('li', null, 'Important facts go into your notebook automatically. Working out what they mean is up to you.'),
          h('li', null, 'Every puzzle can be solved from clues in the room. You never need outside knowledge.'),
          h('li', null, 'Each puzzle has three optional hints: a nudge, a method, and the answer.'),
          h('li', null, 'Playing together? Let one person read aloud while another keeps notes, then swap in the next place.'),
        ),
        h('h2', null, 'About the time'),
        h(
          'p',
          null,
          'The estimate allows five to seven minutes for each puzzle, including reading and talking it over. There is no clock and no penalty, so stop whenever you like and carry on later.',
        ),
        h('h2', null, 'About'),
        h('p', { class: 'muted' }, 'Merry Christmas Sunshine'),
        h('h2', null, 'Your saves'),
        h(
          'p',
          null,
          'Each room saves separately, in this browser only. There are no accounts and no tracking. Clearing your browser’s site data also clears your saves.',
        ),
      ),
    ),
  ];
}

// ---- Room: opening and ending ---------------------------------------------

function intro(game) {
  const { scenario } = game;
  return h(
    'main',
    { class: 'letter' },
    art(scenario, 'wide'),
    h(
      'div',
      { class: 'panel' },
      h('p', { class: 'eyebrow' }, scenario.setting),
      h('h1', { tabindex: '-1', 'data-focus': true }, scenario.title),
      story(scenario.intro),
      h('p', { class: 'goal' }, h('strong', null, 'Your task: '), scenario.goal),
      storageNotice(),
      h(
        'div',
        { class: 'actions' },
        button(
          'Begin',
          () => {
            game.start();
            render();
          },
          { class: 'primary' },
        ),
        h('a', { class: 'button', href: '#/' }, 'Choose another room'),
        h('span', {'data-lan-mount': ''}),
      ),
    ),
  );
}

function ending(game) {
  const { ending: end } = game.scenario;
  const hints = game.hintsUsed();
  return h(
    'section',
    { class: 'panel ending' },
    h('p', { class: 'eyebrow' }, 'The end'),
    h('h2', { tabindex: '-1', 'data-focus': true }, end.title),
    story(end.text),
    h(
      'p',
      { class: 'goal' },
      `All ${game.scenario.puzzles.length} puzzles solved, ${hints ? `with ${count(hints, 'hint')}` : 'without a single hint'}.`,
    ),
    h(
      'div',
      { class: 'actions' },
      h('a', { class: 'button primary', href: '#/' }, 'Choose another room'),
      button('Look around again', () => show(null)),
      button('Reset and play again', () => resetRoom(game)),
    ),
  );
}

// ---- Room: looking around -------------------------------------------------

function show(next) {
  open = next;
  render();
}

function lookAround(game, locationId) {
  const objects = game.objectsIn(locationId);
  const last = game.scenario.puzzles.at(-1);
  // Some puzzles would give the story away, so they stay hidden until ready.
  const puzzles = game.scenario.puzzles.filter(
    (puzzle) =>
      puzzle.location === locationId &&
      (game.isUnlocked(puzzle) || game.isSolved(puzzle) || (puzzle.type !== 'combine' && puzzle !== last)),
  );
  return h(
    'div',
    { class: 'panel' },
    puzzles.length > 0 && [
      h('h2', null, 'Puzzles here'),
      h(
        'ul',
        { class: 'cards' },
        puzzles.map((puzzle) => {
          const solved = game.isSolved(puzzle);
          if (!solved && !game.isUnlocked(puzzle)) {
            return h(
              'li',
              { class: 'card locked' },
              h('span', { class: 'card-kind' }, 'Not yet'),
              h('strong', null, puzzle.name),
              h('span', null, 'Something else has to happen first.'),
            );
          }
          return h(
            'li',
            null,
            button(
              [
                h('span', { class: 'card-kind' }, solved ? 'Solved' : 'Puzzle'),
                h('strong', null, puzzle.name),
                h('span', null, solved ? 'Read what happened again.' : 'Open now.'),
              ],
              () => show({ type: 'puzzle', id: puzzle.id }),
              { class: `card puzzle${solved ? ' solved' : ''}` },
            ),
          );
        }),
      ),
    ],
    h('h2', null, 'Look around'),
    h(
      'ul',
      { class: 'cards' },
      objects.map((object) =>
        h(
          'li',
          null,
          button(
            [
              h('span', { class: 'card-kind' }, KINDS[object.kind], game.isNew(object) && h('em', { class: 'new' }, 'New')),
              h('strong', null, object.name),
              h('span', null, object.summary),
            ],
            () => show({ type: 'object', id: object.id }),
            { class: 'card' },
          ),
        ),
      ),
    ),
  );
}

const backButton = (game) =>
  button(`← Back to ${game.location(game.currentLocation()).name}`, () => show(null), { class: 'back' });

function topicList(game, object) {
  // Kept with the view, so a co-op update does not close an open answer.
  const expanded = (open.expanded ??= new Set());
  return h(
    'ul',
    { class: 'topics' },
    game.openTopics(object).map((topic) => {
      const answer = h(
        'div',
        { class: 'answer', id: `answer-${topic.id}`, hidden: !expanded.has(topic.id) },
        story(topic.a),
      );
      const badge = !game.isAsked(object, topic) && h('em', { class: 'new' }, 'New');
      const question = button(
        [topic.q, badge],
        () => {
          const found = game.ask(object, topic);
          if (badge) badge.remove();
          answer.hidden = !answer.hidden;
          if (answer.hidden) expanded.delete(topic.id);
          else expanded.add(topic.id);
          question.setAttribute('aria-expanded', String(!answer.hidden));
          if (found) answer.append(h('p', { class: 'found' }, `You are now carrying: ${found.name}.`));
          paintNotebook(game);
        },
        {
          class: 'topic',
          'data-key': `topic-${topic.id}`,
          'aria-expanded': String(expanded.has(topic.id)),
          'aria-controls': `answer-${topic.id}`,
        },
      );
      return h('li', null, question, answer);
    }),
  );
}

function objectPanel(game, object) {
  const found = game.examine(object);
  return h(
    'article',
    { class: `panel object ${object.kind}` },
    backButton(game),
    h('p', { class: 'eyebrow' }, KINDS[object.kind]),
    h('h2', { tabindex: '-1', 'data-focus': true }, object.name),
    object.kind === 'person'
      ? [story(object.greeting), h('h3', null, 'Ask'), topicList(game, object)]
      : h('div', { class: 'story' }, story(object.body)),
    object.item &&
      h('p', { class: 'found' }, `${found ? 'You are now carrying' : 'Already taken'}: ${game.scenario.items[object.item].name}.`),
  );
}

// ---- Room: puzzles --------------------------------------------------------

function hintSection(game, puzzle) {
  const root = h('section', { class: 'hints', 'aria-labelledby': 'hints-title' });
  const paint = (focusLast) => {
    const level = game.hintLevel(puzzle);
    root.replaceChildren(
      h('h3', { id: 'hints-title' }, 'Hints'),
      level
        ? h(
            'ol',
            null,
            puzzle.hints.slice(0, level).map((hint, i) =>
              h('li', { tabindex: '-1', 'data-latest': i === level - 1 }, hint),
            ),
          )
        : h('p', { class: 'muted' }, 'Stuck? Hints are optional and come in three steps: a nudge, a method, then the answer.'),
    );
    if (level < MAX_HINTS) {
      root.append(
        button(`Show ${HINT_NAMES[level]} (${level + 1} of ${MAX_HINTS})`, async () => {
          if (level === MAX_HINTS - 1) {
            const sure = await confirmDialog({
              title: 'Show the answer?',
              text: 'The last hint gives the full solution to this puzzle.',
              confirm: 'Show the answer',
              cancel: 'Keep thinking',
            });
            if (!sure) return;
          }
          game.takeHint(puzzle);
          paint(true);
          paintNotebook(game);
        }),
      );
    }
    if (focusLast) root.querySelector('[data-latest]')?.focus();
  };
  paint(false);
  return root;
}

function solvedPanel(game, puzzle, opened = []) {
  const isLast = puzzle === game.scenario.puzzles.at(-1);
  return h(
    'article',
    { class: 'panel solved' },
    backButton(game),
    h('p', { class: 'eyebrow' }, 'Solved'),
    h('h2', { tabindex: '-1', 'data-focus': true }, puzzle.name),
    story(puzzle.success),
    (puzzle.grants ?? []).map((id) =>
      h(
        'div',
        { class: 'found' },
        h('strong', null, `You are now carrying: ${game.scenario.items[id].name}.`),
        h('p', null, game.scenario.items[id].description),
      ),
    ),
    opened.length > 0 && h('p', { class: 'found' }, `Now open: ${opened.join(', ')}.`),
    isLast && button('See how it ends', () => show({ type: 'ending' }), { class: 'primary' }),
  );
}

function puzzlePanel(game, puzzle) {
  if (game.isSolved(puzzle)) return solvedPanel(game, puzzle, open.opened);

  const key = `${game.scenario.id}:${puzzle.id}`;
  let value = drafts.get(key) ?? emptyValue(puzzle);
  const view = open;
  const feedback = h('p', { class: `feedback${view.wrong ? ' wrong' : ''}`, role: 'status' }, view.message);
  const found = puzzle.evidence.filter(game.evidenceFound).length;

  const submit = (event) => {
    event.preventDefault();
    const closed = game.scenario.locations.filter((location) => !game.locationOpen(location.id));
    const { result, message } = game.submit(puzzle, value);
    if (result === RESULT.SOLVED || result === RESULT.ALREADY_SOLVED) {
      drafts.delete(key);
      playSolved();
      const opened = closed.filter((location) => game.locationOpen(location.id)).map((location) => location.name);
      show({ type: 'puzzle', id: puzzle.id, opened });
      return;
    }
    // Clear first so that a repeated message is announced again.
    view.message = message;
    view.wrong = result === RESULT.WRONG;
    feedback.textContent = '';
    feedback.classList.toggle('wrong', view.wrong);
    requestAnimationFrame(() => {
      feedback.textContent = message;
    });
  };

  return h(
    'article',
    { class: 'panel puzzle-panel' },
    backButton(game),
    h('p', { class: 'eyebrow' }, 'Puzzle'),
    h('h2', { tabindex: '-1', 'data-focus': true }, puzzle.name),
    h('p', null, puzzle.prompt),
    h(
      'p',
      { class: 'muted' },
      found === puzzle.evidence.length
        ? 'You have found everything that matters here. The rest is thinking.'
        : `You have found ${found} of the ${count(puzzle.evidence.length, 'source')} that matter here.`,
    ),
    h(
      'form',
      { onsubmit: submit, novalidate: true },
      buildWidget(
        puzzle,
        value,
        (next) => {
          value = next;
          drafts.set(key, next);
        },
        { inventory: game.inventory() },
      ),
      h('button', { type: 'submit', class: 'primary' }, puzzle.action),
      feedback,
    ),
    hintSection(game, puzzle),
  );
}

// ---- Room: notebook -------------------------------------------------------

function notebookContents(game) {
  const clues = game.clues();
  const fresh = clues.filter((clue) => !clue.spent);
  const spent = clues.filter((clue) => clue.spent);
  const items = game.inventory();
  const puzzles = game.openPuzzles();

  const clueList = (list) =>
    h(
      'ul',
      { class: 'clues' },
      list.map((clue) => h('li', null, h('strong', null, clue.source), h('small', null, clue.place), h('p', null, clue.text))),
    );

  return [
    h(
      'div',
      { class: 'notebook-head' },
      h('h2', { id: 'notebook-title', tabindex: '-1' }, 'Notebook'),
      button('Close', () => setNotebook(false), { class: 'notebook-close' }),
    ),
    h('h3', null, 'Still to solve'),
    puzzles.length
      ? h(
          'ul',
          { class: 'todo' },
          puzzles.map((puzzle) =>
            h(
              'li',
              null,
              button([puzzle.name, h('small', null, game.location(puzzle.location).name)], () => {
                game.moveTo(puzzle.location);
                notebookOpen = false;
                show({ type: 'puzzle', id: puzzle.id });
              }),
            ),
          ),
        )
      : h('p', { class: 'muted' }, 'Nothing. You have done it all.'),
    h('h3', null, `Clues (${fresh.length})`),
    fresh.length ? clueList(fresh) : h('p', { class: 'muted' }, 'Look around and talk to people. What you learn is written here.'),
    spent.length > 0 && h('details', null, h('summary', null, `Clues already used (${spent.length})`), clueList(spent)),
    h('h3', null, `Carrying (${items.length})`),
    items.length
      ? h(
          'ul',
          { class: 'items' },
          items.map((item) => h('li', null, h('strong', null, item.name), h('p', null, item.description))),
        )
      : h('p', { class: 'muted' }, 'Nothing yet.'),
    h('p', { class: 'muted' }, `Hints used: ${game.hintsUsed()}`),
  ];
}

function paintNotebook(game) {
  app.querySelector('#notebook-live')?.replaceChildren(...notebookContents(game).filter(Boolean));
  app.querySelector('#places')?.replaceWith(places(game));
}

function setNotebook(next) {
  notebookOpen = next;
  app.querySelector('#notebook').classList.toggle('open', next);
  const toggle = app.querySelector('#notebook-toggle');
  toggle.setAttribute('aria-expanded', String(next));
  if (next) app.querySelector('#notebook-title').focus();
  else toggle.focus();
}

function notebook(game) {
  return h(
    'aside',
    { id: 'notebook', class: `notebook${notebookOpen ? ' open' : ''}`, 'aria-labelledby': 'notebook-title' },
    h('div', { id: 'notebook-live' }, notebookContents(game)),
    h('label', { for: 'notes' }, 'Our own notes'),
    h('textarea', {
      id: 'notes',
      rows: 6,
      maxlength: 20000,
      value: game.save.notes,
      oninput: (event) => game.setNotes(event.target.value),
    }),
    button('Reset this room', () => resetRoom(game)),
  );
}

// ---- Room: layout ---------------------------------------------------------

function places(game) {
  const here = game.currentLocation();
  return h(
    'nav',
    { id: 'places', class: 'places', 'aria-label': 'Places' },
    h(
      'ul',
      null,
      game.scenario.locations.map((location) =>
        h(
          'li',
          null,
          game.locationOpen(location.id)
            ? button(
                [location.name, game.hasNews(location.id) && h('em', { class: 'new' }, 'New')],
                () => {
                  game.moveTo(location.id);
                  show(null);
                },
                { 'aria-current': location.id === here ? 'location' : null },
              )
            : h('span', { class: 'locked' }, location.name, h('small', null, 'Locked')),
        ),
      ),
    ),
  );
}

function mainPanel(game, locationId) {
  if (open?.type === 'ending' && game.isComplete()) return ending(game);
  if (open?.type === 'object') {
    const object = game.object(open.id);
    if (object && game.objectOpen(object)) return objectPanel(game, object);
  }
  if (open?.type === 'puzzle') {
    const puzzle = game.puzzle(open.id);
    if (puzzle && (game.isUnlocked(puzzle) || game.isSolved(puzzle))) return puzzlePanel(game, puzzle);
  }
  return lookAround(game, locationId);
}

function room(game) {
  const { scenario } = game;
  const locationId = game.currentLocation();
  const location = game.location(locationId);
  // Built first, because looking at something updates the notebook and map.
  const panel = mainPanel(game, locationId);

  const sound = button(
    `Sound: ${soundEnabled() ? 'on' : 'off'}`,
    () => {
      const on = toggleSound();
      sound.textContent = `Sound: ${on ? 'on' : 'off'}`;
      sound.setAttribute('aria-pressed', String(on));
    },
    { 'aria-pressed': String(soundEnabled()) },
  );

  return [
    h(
      'header',
      { class: 'topbar' },
      h('a', { class: 'button', href: '#/' }, 'All rooms'),
      h('p', { class: 'topbar-title' }, scenario.title),
      progressBar(game),
      sound,
      h('span', {'data-lan-mount': ''}),
      button('Notebook', () => setNotebook(!notebookOpen), {
        id: 'notebook-toggle',
        'aria-expanded': String(notebookOpen),
        'aria-controls': 'notebook',
      }),
    ),
    h(
      'div',
      { class: 'layout' },
      h(
        'main',
        { class: 'stage' },
        storageNotice(),
        h(
          'section',
          { class: `scene${open ? ' compact' : ''}`, 'aria-labelledby': 'place-title' },
          art(scenario, 'wide'),
          h(
            'div',
            { class: 'scene-text' },
            h('h1', { id: 'place-title', tabindex: '-1', 'data-focus': !open }, location.name),
            h('p', null, location.description),
          ),
        ),
        places(game),
        game.isComplete() &&
          open?.type !== 'ending' &&
          h(
            'p',
            { class: 'notice' },
            'You have solved this room. ',
            button('Read the ending', () => show({ type: 'ending' })),
          ),
        panel,
      ),
      notebook(game),
    ),
  ];
}

// ---- Rendering and start-up -----------------------------------------------

const routeGame = () => {
  const scenario = scenarioById(window.location.hash.replace(/^#\/?/, ''));
  return scenario ? games.get(scenario.id) : null;
};

function render({ focus = true } = {}) {
  const game = routeGame();
  if (!game) {
    app.replaceChildren(...lobby().filter(Boolean));
  } else {
    document.title = `${game.scenario.title} | The Locked Rooms`;
    document.body.dataset.theme = game.scenario.id;
    app.replaceChildren(...(game.save.started ? room(game) : [intro(game)]));
  }
  const mount = app.querySelector('[data-lan-mount]');
  if (mount && lan?.button) mount.append(lan.button);
  if (!focus) return;
  const target = app.querySelector('[data-focus]');
  if (!target) return;
  target.focus({ preventScroll: true });
  if (open) target.closest('.panel').scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => {
  if (lan?.id && routeGame()?.scenario.id !== lan.id) lan.disconnect();
  open = null;
  notebookOpen = false;
  render();
});

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (notebookOpen) setNotebook(false);
  // In a field, Escape belongs to the browser (for example, to close a list).
  else if (open && !event.target.closest?.('select, input, textarea')) show(null);
});

function startupError(error) {
  console.error(error);
  const message =
    error instanceof EngineError ? error.message : 'Something went wrong while setting up the rooms.';
  app.replaceChildren(
    h(
      'main',
      { class: 'loading' },
      h('h1', null, 'The door is stuck'),
      h('p', { role: 'alert' }, message),
      h('p', null, 'Your saved progress has not been changed.'),
      h('p', null, button('Try again', () => window.location.reload(), { class: 'primary' })),
    ),
  );
}

try {
  const engine = await loadEngine(wasmUrl);
  for (const scenario of scenarios) games.set(scenario.id, createGame(engine, scenario, storage));
  const detached = document.createElement('span');
  lan = installLanPanel({
    mount: detached,
    gameRoom: () => routeGame()?.scenario ?? null,
    applyState(id, state) {
      const game = games.get(id);
      if (!game || routeGame() !== game) return;
      const first = presentedLanRoom !== id;
      if (first) { open = null; notebookOpen = false; clearDrafts(id); }
      const focus = document.activeElement;
      const focusKey = app.contains(focus) && (focus.id ? '#' + CSS.escape(focus.id) :
        focus.dataset.key ? '[data-key="' + CSS.escape(focus.dataset.key) + '"]' : null);
      const previous = first ? emptySave() : game.save;
      const merged = mergeShared(previous, state, game.scenario.puzzles.length);
      if (!first && JSON.stringify(merged) === JSON.stringify(previous)) return;
      game.restoreSession(merged);
      presentedLanRoom = id;
      render({focus: false});
      if (focusKey) app.querySelector(focusKey)?.focus({preventScroll:true});
    },
    captureState(id) { return games.has(id) ? wireSnapshot(games.get(id).save) : null; },
    onDisconnect(id) {
      const game = games.get(id);
      if (presentedLanRoom === id && game) game.restoreSession(soloStorage.load(id));
      presentedLanRoom = null;
      clearDrafts(id);
      open = null;
      notebookOpen = false;
      render({focus:false});
    },
  });
  if (location.protocol !== 'http:') lan.showPublicNote();
  render({ focus: false });
} catch (error) {
  startupError(error);
}
