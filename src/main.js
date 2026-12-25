import './style.css';
import '../lan/style.css';
import './motion.css';
import './game.css';
import './papers.css';
import './widgets.css';
import { installLanPanel } from '../lan/panel.mjs';
import { mergeShared, wireSnapshot } from '../lan/state.mjs';
import wasmUrl from './generated/engine.wasm?url';
import { EngineError, loadEngine, MAX_HINTS, RESULT } from './engine.js';
import { createStorage, browserBackend, emptySave } from './storage.js';
import { createGame, emptyValue } from './game.js';
import { scenarios, scenarioById } from './scenarios/index.js';
import { createMotion, cueFor, viewOf } from './motion.js';
import { ambient, openLock } from './scenery.js';
import { button, confirmDialog, h, story, svg } from './dom.js';
import { buildWidget } from './widgets.js';
import { closePicture, itemPicture, personPicture, roomPicture } from './pictures.js';
import { inShort, leaves } from './papers.js';
import { buildPan, buildWorld, doorway, leaveBehind, puzzlesIn, spotsOf, verbFor } from './stage.js';
import { createWords } from './words.js';
import { playSolved, soundEnabled, toggleSound } from './sound.js';
import { createAudioControls } from './audio/controls.js';
import { cuesFor } from './audio/cues.js';
import { audioManifest, readManifest } from './audio/manifest.js';
import { createAudioPlayer, followPage } from './audio/player.js';

const app = document.querySelector('#app');

// Supplied music and effects. Silent and invisible while the manifest is empty.
const audio = createAudioPlayer({
  manifest: readManifest(audioManifest, scenarios.map((scenario) => scenario.id)),
  base: import.meta.env.BASE_URL,
});
const audioControls = createAudioControls(audio);
const playCue = (event) => {
  try { audio.cue(cuesFor(event)); } catch { /* Optional feedback must never interrupt gameplay. */ }
};
followPage(audio);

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

// What the player is looking at inside a room: null, or { type, id }. The types
// are object, puzzle, list and ending.
let open = null;
let notebookOpen = false;
let menuOpen = false;
let aboutOpen = false;
let last = null; // What was open in the view before this one.
let shown = null; // The last view drawn, compared with the next to choose a movement.
let standing = null; // The picture on screen, so that it can be left behind.

const deviceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motion = createMotion(browserBackend(), deviceMotion);
const words = createWords(browserBackend());

const HINT_NAMES = ['a nudge', 'a method', 'the answer'];

// ---- Shared pieces --------------------------------------------------------

function art(scenario, className) {
  const image = h('img', {
    src: `${import.meta.env.BASE_URL}${scenario.art}`,
    alt: scenario.artAlt,
    width: 1280,
    height: 720,
    // The themed CSS backdrop behind the picture stands in if it is missing.
    onerror: () => camera.remove(),
  });
  const camera = h('div', { class: 'camera' }, image, ambient(scenario.id));
  const life = games.get(scenario.id).progress() / 100;
  return h('div', { class: `art ${className}`, 'data-theme': scenario.id, style: `--life: ${life}` }, camera);
}

const ICONS = {
  back: 'M15 5L8 12L15 19',
  list: 'M9 6H20M9 12H20M9 18H20M4 6H4.01M4 12H4.01M4 18H4.01',
  book: 'M5 4H17A2 2 0 0 1 19 6V20H7A2 2 0 0 1 5 18ZM5 18A2 2 0 0 1 7 16H19M9 8H15',
  more: 'M5 12H5.01M12 12H12.01M19 12H19.01',
  lock: 'M8 11V8A4 4 0 0 1 16 8V11M6 11H18V20H6Z',
  about: 'M12 11V17M12 7H12.01M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21Z',
};
const icon = (name) => svg('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] }));

function applyMotion() {
  document.documentElement.dataset.motion = motion.reduced ? 'reduced' : 'full';
  // Without this, switching motion back on would replay the last movement.
  delete app.dataset.cue;
}

function motionChoice() {
  return h(
    'label',
    { class: 'motion-choice' },
    h('input', {
      type: 'checkbox',
      checked: motion.reduced,
      disabled: motion.byDevice,
      onchange: (event) => {
        motion.choose(event.target.checked);
        applyMotion();
      },
    }),
    motion.byDevice ? 'Reduce motion (set by your device)' : 'Reduce motion',
  );
}

function wordsChoice() {
  return h(
    'label',
    { class: 'motion-choice' },
    h('input', {
      type: 'checkbox',
      checked: words.full,
      onchange: (event) => {
        words.choose(event.target.checked);
        if (!open) return;
        render({ focus: false });
        app.querySelector('[data-key="words"]')?.focus({ preventScroll: true });
      },
      'data-key': 'words',
    }),
    'Always show the full story text',
  );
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
    h('span', null, `${solved} of ${total}`, h('span', { class: 'wordy' }, ' solved')),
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
  forgetView();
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
        h(
          'details',
          null,
          h('summary', null, 'How to play'),
          h(
            'ul',
            null,
            h('li', null, 'Press anything in the picture that catches the light. Look closely, talk to people, and go through the doors.'),
            h('li', null, 'Important facts go into your notebook automatically. Working out what they mean is up to you.'),
            h('li', null, 'Every puzzle can be solved from clues in the room. You never need outside knowledge.'),
            h('li', null, 'Each puzzle has three optional hints: a nudge, a method, and the answer.'),
            h('li', null, 'You see the short version of each story. Press “In full” to read more, or choose to see all of it below.'),
            h('li', null, 'If a picture is hard to use, “List” names everything in the room.'),
          ),
          h('p', null, 'There is no clock and no penalty, so stop whenever you like and carry on later.'),
        ),
        h(
          'details',
          null,
          h('summary', null, 'Choices and saves'),
          motionChoice(),
          wordsChoice(),
          h('p', null, 'No puzzle depends on movement. You can also change these in a room’s menu.'),
          h(
            'p',
            null,
            'Each room saves separately, in this browser only. There are no accounts and no tracking. Clearing your browser’s site data also clears your saves.',
          ),
        ),
        h('h2', null, 'About'),
        h('p', { class: 'muted' }, 'Merry Christmas Sunshine'),
      ),
    ),
  ];
}

// ---- Room: opening and ending ---------------------------------------------

const wholeStory = (scenario) => h('details', { class: 'tale' }, h('summary', null, 'The story so far'), story(scenario.intro));

function intro(game) {
  const { scenario } = game;
  roomPicture(game, game.currentLocation()); // Painted now, so that it is ready behind the door.
  return h(
    'main',
    { class: 'cover' },
    art(scenario, 'wide'),
    h(
      'div',
      { class: 'cover-text' },
      h('p', { class: 'eyebrow' }, scenario.setting),
      h('h1', { tabindex: '-1', 'data-focus': true }, scenario.title),
      h('p', { class: 'goal' }, scenario.goal),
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
        audioControls.buttonFor(scenario.id),
        h('span', {'data-lan-mount': ''}),
      ),
      wholeStory(scenario),
    ),
  );
}

function ending(game) {
  const { ending: end } = game.scenario;
  const hints = game.hintsUsed();
  const draw = (name) => closePicture(game, name, '', { class: 'close-art' });
  return h(
    'section',
    { class: 'panel ending' },
    backButton(game),
    // Where a story has no picture for its ending, its last puzzle shows it.
    draw('ending') ?? draw(game.scenario.puzzles.at(-1).id),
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

// ---- Room: moving between views -------------------------------------------

// A close-up is one step further in, so the browser's own Back leaves it. `near`
// in the history marks that step.
let leaving = false;
const stepsIn = () => window.history.state?.near === true;

function forgetView() {
  open = null;
  notebookOpen = false;
  menuOpen = false;
  aboutOpen = false;
  if (stepsIn()) {
    leaving = true;
    window.history.back();
  }
}

function show(next) {
  menuOpen = false;
  aboutOpen = false;
  if (!next) {
    forgetView();
  } else {
    if (!stepsIn()) window.history.pushState({ near: true }, '');
    open = next;
  }
  render();
}

function goTo(game, place) {
  game.moveTo(place);
  show(null);
}

// A short word about something that cannot be done yet.
function say(message) {
  const toast = app.querySelector('.toast');
  if (!toast) return;
  toast.textContent = '';
  toast.classList.remove('told');
  requestAnimationFrame(() => {
    toast.textContent = message;
    toast.classList.add('told');
  });
}

function press(game, spot) {
  if (spot.kind === 'exit') {
    if (spot.locked) say(`${spot.name} is locked.`);
    else goTo(game, spot.place);
  } else if (spot.locked) say(`${spot.name}. Something else has to happen first.`);
  else show(spot.view);
}

// ---- Room: everything in it, as a list ------------------------------------

function listPanel(game, locationId) {
  const puzzles = puzzlesIn(game, locationId);
  return h(
    'div',
    { class: 'panel list' },
    backButton(game),
    h('h2', { tabindex: '-1', 'data-focus': true }, 'Everything here'),
    h('p', { class: 'muted' }, game.location(locationId).description),
    puzzles.length > 0 && [
      h('h3', null, 'Puzzles'),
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
              [h('span', { class: 'card-kind' }, solved ? 'Solved' : 'Puzzle'), h('strong', null, puzzle.name)],
              () => show({ type: 'puzzle', id: puzzle.id }),
              { class: `card puzzle${solved ? ' solved' : ''}`, 'data-key': `card-${puzzle.id}` },
            ),
          );
        }),
      ),
    ],
    h('h3', null, 'Things and people'),
    h(
      'ul',
      { class: 'cards' },
      game.objectsIn(locationId).map((object) =>
        h(
          'li',
          null,
          button(
            [
              h('span', { class: 'card-kind' }, verbFor(game, object), game.isNew(object) && h('em', { class: 'new' }, 'New')),
              h('strong', null, object.name),
              h('span', null, object.summary),
            ],
            () => show({ type: 'object', id: object.id }),
            { class: 'card', 'data-key': `card-${object.id}` },
          ),
        ),
      ),
    ),
  );
}

// ---- Room: close-ups ------------------------------------------------------

const backButton = (game) =>
  button([icon('back'), 'Back'], () => show(null), { class: 'back', 'data-key': 'back', 'aria-label': `Back to ${game.location(game.currentLocation()).name}` });

// Tells something briefly, with the rest one press away.
function tell(game, blocks, clue, key) {
  const { id } = game.scenario;
  const short = words.full ? null : inShort(blocks, clue);
  if (!short) return leaves(blocks, id, key);
  // Kept with the view, so a co-op update does not close it again.
  const expanded = (open.expanded ??= new Set());
  return [
    leaves(short.written, id, key),
    h('p', { class: 'short' }, short.clue),
    h(
      'details',
      {
        class: 'in-full',
        open: expanded.has(`full-${key}`),
        ontoggle: (event) => {
          if (event.currentTarget.open) expanded.add(`full-${key}`);
          else expanded.delete(`full-${key}`);
        },
      },
      h('summary', { 'data-key': `full-${key}` }, 'In full'),
      story(short.prose),
    ),
  ];
}

const carrying = (game, id, first = true) =>
  h(
    'p',
    { class: 'found' },
    itemPicture(game, id, { class: 'item-art' }),
    h('span', null, first ? 'You are now carrying: ' : 'Already taken: ', h('strong', null, game.scenario.items[id].name), '.'),
  );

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
        tell(game, topic.a, topic.clue, `${object.id}#${topic.id}`),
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
          if (found) answer.append(carrying(game, topic.item));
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

const title = (name) => h('h2', { tabindex: '-1', 'data-focus': true }, name);

function objectPanel(game, object) {
  const found = game.examine(object);
  const describe = `${object.name}. ${object.summary}.`;
  const picture =
    object.kind === 'person'
      ? (closePicture(game, object.id, describe, { class: 'close-art' }) ?? personPicture(game, object.id, describe, { class: 'close-art sitter' }))
      : closePicture(game, object.id, describe, { class: 'close-art' });
  return h(
    'article',
    { class: `panel object ${object.kind}${picture ? ' pictured' : ''}` },
    backButton(game),
    picture,
    h(
      'div',
      { class: 'words' },
      title(object.name),
      object.kind === 'person'
        ? [h('div', { class: 'greeting' }, story(object.greeting)), h('h3', null, 'Ask'), topicList(game, object)]
        : h('div', { class: 'story' }, tell(game, object.body, object.kind === 'document' ? null : object.clue, object.id)),
      object.item && carrying(game, object.item, Boolean(found)),
    ),
  );
}

// ---- Room: puzzles --------------------------------------------------------

function hintSection(game, puzzle) {
  const root = h('section', { class: 'hints', 'aria-labelledby': 'hints-title' });
  const paint = (focusLast) => {
    const level = game.hintLevel(puzzle);
    root.replaceChildren(
      h('h3', { id: 'hints-title' }, level ? 'Hints' : 'Stuck?'),
      ...(level
        ? [
            h(
              'ol',
              null,
              puzzle.hints.slice(0, level).map((hint, i) =>
                h('li', { tabindex: '-1', 'data-latest': i === level - 1 }, hint),
              ),
            ),
          ]
        : []),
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
  const picture = closePicture(game, puzzle.id, '', { class: 'close-art' });
  return h(
    'article',
    { class: `panel solved${picture ? ' pictured' : ''}` },
    backButton(game),
    picture,
    h(
      'div',
      { class: 'words' },
      openLock(game.scenario.id),
      h('p', { class: 'eyebrow' }, 'Solved'),
      title(puzzle.name),
      story(puzzle.success),
      (puzzle.grants ?? []).map((id) =>
        h(
          'div',
          { class: 'found' },
          itemPicture(game, id, { class: 'item-art' }),
          h('div', null, h('strong', null, `You are now carrying: ${game.scenario.items[id].name}.`), h('p', null, game.scenario.items[id].description)),
        ),
      ),
      opened.length > 0 && [
        h('p', { class: 'opened' }, `Now open: ${opened.map((id) => game.location(id).name).join(', ')}.`),
        h(
          'div',
          { class: 'actions' },
          opened.map((id) => button(`Go to ${game.location(id).name}`, () => goTo(game, id))),
        ),
      ],
      isLast && h('div', { class: 'actions' }, button('See how it ends', () => show({ type: 'ending' }), { class: 'primary' })),
    ),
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
      const opened = closed.filter((location) => game.locationOpen(location.id)).map((location) => location.id);
      // A fresh solve may use existing feedback only when no supplied cue is enabled.
      if (result === RESULT.SOLVED && !audio.canPlay(cuesFor({ type: 'solved', opened: opened.length > 0, complete: game.isComplete() }))) playSolved();
      show({ type: 'puzzle', id: puzzle.id, opened });
      return;
    }
    // Clear first so that a repeated message is announced again.
    view.message = message;
    view.wrong = result === RESULT.WRONG;
    feedback.textContent = '';
    feedback.classList.toggle('wrong', view.wrong);
    if (view.wrong && !motion.reduced) {
      // The mechanism catches and settles back. It can still be used meanwhile.
      const catches = ['0', '-5px', '4px', '-2px', '0'].map((x) => ({ transform: `translateX(${x})` }));
      event.currentTarget.querySelector('.widget')?.animate?.(catches, { duration: 340, easing: 'ease-out' });
    }
    requestAnimationFrame(() => {
      feedback.textContent = message;
    });
  };

  return h(
    'article',
    { class: 'panel puzzle-panel', 'data-puzzle': puzzle.id },
    backButton(game),
    title(puzzle.name),
    h('p', { class: 'prompt' }, puzzle.prompt),
    h(
      'form',
      { onsubmit: submit, novalidate: true },
      buildWidget(
        puzzle,
        value,
        (next) => {
          value = next;
          drafts.set(key, next);
          playCue({ type: 'adjust', puzzle });
        },
        {
          scenario: game.scenario.id,
          inventory: game.inventory(),
          item: (id) => itemPicture(game, id),
          person: (id) => personPicture(game, id),
        },
      ),
      h('div', { class: 'try' }, h('button', { type: 'submit', class: 'primary' }, puzzle.action), feedback),
    ),
    h(
      'p',
      { class: 'muted evidence' },
      found === puzzle.evidence.length
        ? 'You have found everything that matters here. The rest is thinking.'
        : `You have found ${found} of the ${count(puzzle.evidence.length, 'source')} that matter here.`,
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
    h('p', { class: 'goal' }, game.scenario.goal),
    h('h3', null, `Carrying (${items.length})`),
    items.length
      ? h(
          'ul',
          { class: 'items' },
          items.map((item) => h('li', null, itemPicture(game, item.id, { class: 'item-art' }), h('div', null, h('strong', null, item.name), h('p', null, item.description)))),
        )
      : h('p', { class: 'muted' }, 'Nothing yet.'),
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
    h('p', { class: 'muted' }, `Hints used: ${game.hintsUsed()}`),
  ];
}

function paintNotebook(game) {
  app.querySelector('#notebook-live')?.replaceChildren(...notebookContents(game).filter(Boolean));
  app.querySelector('#places')?.replaceWith(places(game));
  showPlace();
}

// Brings the place you are in into view, in the bar or in the rail.
function showPlace() {
  const here = app.querySelector('#places [aria-current]');
  if (!here) return;
  const bar = here.closest('ul');
  const [from, to] = [bar.getBoundingClientRect(), here.getBoundingClientRect()];
  bar.scrollLeft += to.left + to.width / 2 - from.left - from.width / 2;
  bar.scrollTop += to.top + to.height / 2 - from.top - from.height / 2;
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
    wholeStory(game.scenario),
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
                () => goTo(game, location.id),
                { 'aria-current': location.id === here ? 'location' : null, 'data-key': `place-${location.id}` },
              )
            : h('span', { class: 'locked' }, location.name, icon('lock'), h('small', { class: 'unseen' }, ' (locked)')),
        ),
      ),
    ),
  );
}

function menu(game) {
  const sound = button(
    `Sound: ${soundEnabled() ? 'on' : 'off'}`,
    () => {
      const on = toggleSound();
      sound.textContent = `Sound: ${on ? 'on' : 'off'}`;
      sound.setAttribute('aria-pressed', String(on));
    },
    { 'aria-pressed': String(soundEnabled()) },
  );
  return h(
    'details',
    {
      class: 'menu',
      open: menuOpen,
      ontoggle: (event) => {
        menuOpen = event.currentTarget.open;
      },
    },
    h('summary', { id: 'menu-toggle', class: 'button', 'aria-label': 'Menu' }, icon('more')),
    h(
      'div',
      { class: 'menu-body' },
      sound,
      audioControls.buttonFor(game.scenario.id),
      !coOpInView() && h('span', {'data-lan-mount': ''}),
      motionChoice(),
      wordsChoice(),
      button('Reset this room', () => resetRoom(game)),
    ),
  );
}

// While playing together, the state of the connection stays in view.
const coOpInView = () => Boolean(lan?.active || lan?.connecting);

function closePanel(game, locationId) {
  if (open?.type === 'ending' && game.isComplete()) return ending(game);
  if (open?.type === 'list') return listPanel(game, locationId);
  if (open?.type === 'object') {
    const object = game.object(open.id);
    if (object && game.objectOpen(object)) return objectPanel(game, object);
  }
  if (open?.type === 'puzzle') {
    const puzzle = game.puzzle(open.id);
    if (puzzle && (game.isUnlocked(puzzle) || game.isSolved(puzzle))) return puzzlePanel(game, puzzle);
  }
  return null;
}

let settle = () => {}; // Puts a new view of the room back where it was looking.

function room(game) {
  const { scenario } = game;
  const locationId = game.currentLocation();
  const location = game.location(locationId);
  // Built first, because looking at something updates the notebook and map.
  const panel = closePanel(game, locationId);
  const picture = roomPicture(game, locationId);
  const world = buildWorld({
    picture,
    spots: spotsOf(game, locationId, picture),
    near: (open ?? last)?.id,
    press: (spot) => press(game, spot),
  });
  const pan = buildPan(`${scenario.id}/${locationId}`, world, {
    focus: picture.focus,
    inert: Boolean(panel),
    smooth: () => !motion.reduced,
  });
  settle = pan.settle;
  standing = { game, picture };

  const about = h('p', { id: 'about', class: 'about', hidden: !aboutOpen }, location.description);
  const aboutToggle = button(
    icon('about'),
    () => {
      aboutOpen = !aboutOpen;
      about.hidden = !aboutOpen;
      aboutToggle.setAttribute('aria-expanded', String(aboutOpen));
    },
    { class: 'plain', 'aria-label': 'About this place', 'aria-expanded': String(aboutOpen), 'aria-controls': 'about', 'data-key': 'about' },
  );

  return [
    h(
      'div',
      { class: `game${panel ? ' close-up' : ''}`, 'data-theme': scenario.id },
      h(
        'header',
        { class: 'hud' },
        h('a', { class: 'button', href: '#/', 'aria-label': 'All rooms' }, icon('back'), h('span', { class: 'wordy' }, 'All rooms')),
        h('div', { class: 'place' }, h('h1', { id: 'place-title', tabindex: '-1', 'data-focus': !panel }, location.name), aboutToggle),
        progressBar(game),
        coOpInView() && h('span', {'data-lan-mount': ''}),
        button([icon('list'), h('span', { class: 'wordy' }, 'List')], () => show(open?.type === 'list' ? null : { type: 'list' }), {
          id: 'list-toggle',
          'aria-label': 'List everything here',
        }),
        button([icon('book'), h('span', { class: 'wordy' }, 'Notebook')], () => setNotebook(!notebookOpen), {
          id: 'notebook-toggle',
          'aria-label': 'Notebook',
          'aria-expanded': String(notebookOpen),
          'aria-controls': 'notebook',
        }),
        menu(game),
      ),
      h(
        'main',
        { class: 'stage wide', 'data-theme': scenario.id, 'aria-labelledby': 'place-title' },
        pan.nodes,
        about,
        h('p', { class: 'toast', role: 'status' }),
        !panel &&
          h(
            'div',
            { class: 'notices' },
            storageNotice(),
            game.isComplete() &&
              h(
                'p',
                { class: 'notice' },
                'You have solved this room. ',
                button('Read the ending', () => show({ type: 'ending' })),
              ),
          ),
        panel && h('div', { class: 'near' }, panel),
      ),
      places(game),
      notebook(game),
    ),
  ];
}

// ---- Rendering and start-up -----------------------------------------------

const routeGame = () => {
  const scenario = scenarioById(window.location.hash.replace(/^#\/?/, ''));
  return scenario ? games.get(scenario.id) : null;
};

// What was pressed to reach the view now being left.
const wayIn = (from) => (from.type === 'list' ? '#list-toggle' : `[data-key="${CSS.escape(`spot-${from.id}`)}"]`);

// Everything the player does moves the focus. Page loads and shared progress do
// not, and those never set off a movement either.
function render({ focus = true } = {}) {
  const game = routeGame();
  audio.setRoom(game?.scenario.id ?? null);
  const view = game ? viewOf(game, open) : null;
  const cue = cueFor(shown, view, focus && !motion.reduced);
  const before = standing;
  const box = before?.picture.canvas.isConnected ? before.picture.canvas.getBoundingClientRect() : null;
  const scrolled = view && shown?.open === view.open ? app.querySelector('.near')?.scrollTop : 0;
  shown = view;
  standing = null;
  settle = () => {};
  delete app.dataset.cue;
  document.body.classList.toggle('playing', Boolean(game?.save.started));
  if (!game) {
    app.replaceChildren(...lobby().filter(Boolean));
  } else {
    document.title = `${game.scenario.title} | The Locked Rooms`;
    document.body.dataset.theme = game.scenario.id;
    app.replaceChildren(...(game.save.started ? room(game) : [intro(game)]));
  }
  settle();
  showPlace();
  const near = app.querySelector('.near');
  if (near && scrolled) near.scrollTop = scrolled;
  const mount = app.querySelector('[data-lan-mount]');
  if (mount && lan?.button) mount.append(lan.button);

  // The view before this one moves away, towards the door if there was one.
  if (cue && box?.width && standing && standing.picture.canvas !== before.picture.canvas && before.game === standing.game) {
    leaveBehind(app.querySelector('.stage'), before.picture.canvas, box, ['onward', 'back'].includes(cue) ? doorway(before.picture, game.currentLocation()) : null, standing.picture.ready);
  }

  const from = last;
  last = open;
  if (!focus) return;
  const target = (!open && from && app.querySelector(wayIn(from))) || app.querySelector('[data-focus]');
  if (!target) return;
  target.focus({ preventScroll: true });
  if (!game?.save.started) window.scrollTo(0, 0);
  // Last, so that measuring sees the page at rest.
  if (cue) app.dataset.cue = cue;
}

applyMotion();
deviceMotion.addEventListener('change', () => {
  applyMotion();
  app.querySelector('.motion-choice')?.replaceWith(motionChoice());
});

window.addEventListener('hashchange', () => {
  if (lan?.id && routeGame()?.scenario.id !== lan.id) lan.disconnect();
  open = null;
  notebookOpen = false;
  menuOpen = false;
  aboutOpen = false;
  render();
});

window.addEventListener('popstate', () => {
  if (leaving) {
    leaving = false; // This step back was made by the page itself.
    return;
  }
  // The browser's Back, from a close-up to the room it is in.
  if (!open || stepsIn() || routeGame()?.scenario.id !== shown?.room) return;
  open = null;
  render();
});

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (notebookOpen) setNotebook(false);
  else if (menuOpen) {
    app.querySelector('.menu').open = false;
    app.querySelector('#menu-toggle').focus();
  }
  // In a field, Escape belongs to the browser (for example, to close a list).
  else if (open && !event.target.closest?.('select, input, textarea')) show(null);
});

// Pressing anywhere else puts the menu and the drawer away.
window.addEventListener('pointerdown', (event) => {
  const { target } = event;
  if (menuOpen && !target.closest?.('.menu, dialog')) app.querySelector('.menu').open = false;
  if (notebookOpen && target.closest?.('.stage')) setNotebook(false);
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
  // A reload starts in the room itself, so the step into a close-up is forgotten.
  if (stepsIn()) window.history.replaceState(null, '');
  const engine = await loadEngine(wasmUrl);
  for (const scenario of scenarios) games.set(scenario.id, createGame(engine, scenario, storage, playCue));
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
