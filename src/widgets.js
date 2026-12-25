// Puzzle controls. Each builder returns an element that edits `value` through
// `change(next)`. All of them work by keyboard, touch and pointer. The classes
// `struck` and `fresh` mark what the player just did, for motion.css.
//
// Pictures come from `context`: item(id) and person(id) give an image or null.
import { handAt, optionAt, turnTo } from './motion.js';
import { h, svg, button } from './dom.js';
import {
  battery, bell, bottle, diningTable, flower, growLamp, housePlan, initial, installDefs, luggage, pod, sign, songbird, tallGlass,
} from './looks.js';
import { playOption } from './sound.js';

const labelOf = (options, id) => options.find((option) => option.id === id)?.label ?? id;

// Rebuilds a widget's inside while keeping keyboard focus on the same control,
// or moves it to the control called `next`.
function repaint(root, build, next) {
  const key = next ?? (root.contains(document.activeElement) ? document.activeElement.dataset.key : null);
  root.replaceChildren(...build().filter(Boolean));
  if (!key) return;
  const target = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (target && !target.disabled) target.focus({ preventScroll: true });
  else root.querySelector('button:not(:disabled), select, input')?.focus({ preventScroll: true });
}

function chosenList(chosen, emptyText, added) {
  const last = chosen.length - 1;
  return h(
    'div',
    { class: 'chosen', role: 'status' },
    chosen.length
      ? h(
          'ol',
          { 'aria-label': 'Your order so far' },
          chosen.map(({ id, label }, i) => h('li', { class: added && i === last ? 'fresh' : null, 'data-tone': id }, label)),
        )
      : h('p', { class: 'muted' }, emptyText),
  );
}

// ---- Putting things in order ----------------------------------------------

const OPTION_ART = {
  bells: bell,
  ferncase: flower,
  cocktail: bottle,
  departure: sign,
};

function sequence(puzzle, value, change) {
  const root = h('div', { class: `widget sequence ${puzzle.style ?? puzzle.id}` });
  let struck = null; // The option just chosen, so that its key, bell or lamp answers.
  const paint = () =>
    repaint(root, () => {
      const full = value.length >= puzzle.max;
      return [
        h(
          'div',
          { class: 'options', role: 'group', 'aria-label': 'Choices' },
          puzzle.options.map((option) =>
            button(
              [OPTION_ART[puzzle.id]?.(option.id), h('span', { class: 'option-name' }, option.label)],
              () => {
                playOption(puzzle.style, option.id);
                set([...value, option.id]);
              },
              {
                class: `option${option.id === struck ? ' struck' : ''}${value.includes(option.id) ? ' used' : ''}`,
                'data-key': option.id,
                'data-tone': option.id,
                disabled: full || (!puzzle.repeat && value.includes(option.id)),
              },
            ),
          ),
        ),
        puzzle.style === 'pour' && h('div', { class: 'glass' }, tallGlass(value, puzzle.max, struck !== null)),
        h(
          'div',
          { class: 'so-far' },
          chosenList(value.map((id) => ({ id, label: labelOf(puzzle.options, id) })), 'Nothing chosen yet.', struck !== null),
          button('Undo last', () => set(value.slice(0, -1)), { 'data-key': '_undo', disabled: !value.length }),
          button('Clear', () => set([]), { 'data-key': '_clear', disabled: !value.length }),
        ),
      ];
    });
  const set = (next) => {
    struck = next.length > value.length ? next.at(-1) : null;
    value = next;
    change(value);
    paint();
  };
  paint();
  return root;
}

// ---- A course between stars -----------------------------------------------

function route(puzzle, value, change) {
  const nodes = new Map(puzzle.nodes.map((node) => [node.id, node]));
  const root = h('div', { class: 'widget route' });
  let plotted = false; // Whether the last jump was just added.
  const length = (a, b) => puzzle.edges.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2];

  const paint = () =>
    repaint(root, () => {
      const path = [puzzle.start, ...value];
      const here = path.at(-1);
      const onPath = (a, b) => path.some((id, i) => (id === a && path[i + 1] === b) || (id === b && path[i + 1] === a));
      const next = here === puzzle.end ? [] : puzzle.nodes.filter((node) => !path.includes(node.id) && length(here, node.id));
      const total = path.slice(1).reduce((sum, id, i) => sum + length(path[i], id), 0);

      // Every star is drawn alike: their colours are for the player to find.
      const chart = svg(
        'svg',
        { viewBox: '0 -14 600 299', class: 'chart', 'aria-hidden': 'true' },
        [60, 110, 165, 225].map((r) => svg('circle', { class: 'range', cx: nodes.get(puzzle.start).x, cy: nodes.get(puzzle.start).y, r: r * 2.4 })),
        puzzle.edges.map(([a, b, distance]) => {
          const from = nodes.get(a);
          const to = nodes.get(b);
          const x = (from.x + to.x) / 2;
          const y = (from.y + to.y) / 2;
          // The newest jump is drawn outwards from the star it leaves.
          const fresh = plotted && [a, b].includes(here) && [a, b].includes(path.at(-2));
          const [start, finish] = fresh && a === here ? [to, from] : [from, to];
          return svg(
            'g',
            { class: `edge${onPath(a, b) ? ' on' : ''}${fresh ? ' fresh' : ''}` },
            svg('line', { x1: start.x, y1: start.y, x2: finish.x, y2: finish.y, pathLength: fresh ? 1 : null }),
            svg('circle', { cx: x, cy: y, r: 11 }),
            svg('text', { x, y: y + 5 }, String(distance)),
          );
        }),
        puzzle.nodes.map((node) => {
          const reachable = next.includes(node);
          return svg(
            'g',
            {
              class: `node${path.includes(node.id) ? ' on' : ''}${reachable ? ' reachable' : ''}${node.id === here ? ' here' : ''}`,
              onclick: reachable ? () => set([...value, node.id]) : null,
            },
            svg('circle', { cx: node.x, cy: node.y, r: 24, class: 'hit' }),
            svg('path', { class: 'star', d: 'M0 -15L3 -3L15 0L3 3L0 15L-3 3L-15 0L-3 -3Z', transform: `translate(${node.x} ${node.y})` }),
            svg('circle', { cx: node.x, cy: node.y, r: 6 }),
            // The highest stars are named above, clear of the numbers below them.
            svg('text', { x: node.x, y: node.y + (node.y > 60 ? 41 : -30) }, node.label),
          );
        }),
      );

      return [
        chart,
        h(
          'details',
          { class: 'chart-text' },
          h('summary', null, 'Read the chart as a list'),
          h(
            'ul',
            null,
            puzzle.edges.map(([a, b, distance]) =>
              h('li', null, `${nodes.get(a).label} to ${nodes.get(b).label}: ${distance}`),
            ),
          ),
        ),
        h(
          'p',
          { role: 'status' },
          `Course: ${path.map((id) => nodes.get(id).label).join(' → ')}. Total length ${total}.`,
        ),
        next.length > 0 &&
          h(
            'div',
            { class: 'options', role: 'group', 'aria-label': `Jumps from ${nodes.get(here).label}` },
            next.map((node) =>
              button(`${node.label} (${length(here, node.id)})`, () => set([...value, node.id]), {
                class: 'option',
                'data-key': node.id,
              }),
            ),
          ),
        h(
          'div',
          { class: 'actions' },
          button('Undo last', () => set(value.slice(0, -1)), { 'data-key': '_undo', disabled: !value.length }),
          button('Clear', () => set([]), { 'data-key': '_clear', disabled: !value.length }),
        ),
      ];
    });
  const set = (next) => {
    plotted = next.length > value.length;
    value = next;
    change(value);
    paint();
  };
  paint();
  return root;
}

// ---- Matching things up ---------------------------------------------------

function select(id, options, current, onchange) {
  return h(
    'select',
    { id, 'data-key': id, value: current ?? '', onchange },
    h('option', { value: '' }, 'Choose…'),
    options.map((option) => h('option', { value: option.id }, option.label)),
  );
}

// How each board is laid out. `flip` puts the rows of the answer in the tray and
// its options on the board, so that people are always what is moved.
const BOARDS = {
  seating: { back: diningTable, hold: 'a guest', put: 'a place at the table' },
  alibis: { flip: true, back: housePlan, hold: 'someone', put: 'a room' },
  luggage: { art: luggage, hold: 'a name', put: 'a piece of luggage', none: 'No name yet' },
  pods: { art: (id) => pod(id.replace('pod-', '')), hold: 'a name', put: 'a pod', none: 'No name yet' },
};

function board(puzzle, value, change, { person }) {
  const { flip, back, art, hold, put, none = 'Empty' } = BOARDS[puzzle.id];
  const cards = flip ? puzzle.rows : puzzle.options;
  const slots = flip ? puzzle.options : puzzle.rows;
  const cardIn = (slot) => (flip ? puzzle.rows.find((row) => value[row.id] === slot)?.id : value[slot]);
  const slotOf = (card) => slots.find((slot) => cardIn(slot.id) === card)?.id;
  const nameOf = (card) => labelOf(cards, card);

  let held = null; // The card picked up, whether from the tray or the board.
  let landed = null; // The slot that was just filled.
  let word = '';
  const root = h('div', { class: `widget board ${puzzle.id}` });

  // Lists for anyone who would rather not use the board. Both stay in step.
  const lists = puzzle.rows.map((row) => {
    const id = `${puzzle.id}-${row.id}`;
    const control = select(id, puzzle.options, value[row.id], (event) => {
      const chosen = event.target.value || undefined;
      const next = { ...value };
      // Each choice fits one line only, so picking it again moves it.
      for (const other of puzzle.rows) if (chosen && next[other.id] === chosen) next[other.id] = undefined;
      next[row.id] = chosen;
      held = null;
      update(next, chosen ? `${labelOf(puzzle.options, chosen)}: ${row.label}.` : '');
    });
    return { row, id, control };
  });

  const update = (next, message, focus) => {
    value = next;
    word = message;
    change(value);
    for (const { row, control } of lists) control.value = value[row.id] ?? '';
    paint(focus);
  };

  const write = (next, card, slot) => {
    if (flip) next[card] = slot;
    else if (slot) next[slot] = card;
  };

  function place(card, slot) {
    const next = { ...value };
    const from = slotOf(card);
    const there = cardIn(slot);
    if (from && !flip) next[from] = undefined;
    // Whoever was there changes places, or goes back to the tray.
    if (there && there !== card) write(next, there, from);
    write(next, card, slot);
    held = null;
    landed = slot;
    update(next, `${nameOf(card)}: ${labelOf(slots, slot)}.`, `slot-${slot}`);
  }

  function putBack(slot) {
    const card = cardIn(slot);
    const next = { ...value };
    next[flip ? card : slot] = undefined;
    held = null;
    update(next, `${nameOf(card)} is back in the tray.`, `held-${card}`);
  }

  const pick = (card, focus) => {
    held = card;
    landed = null;
    word = `${nameOf(card)}. Now press ${put}.`;
    paint(focus);
  };

  const face = (card) => person?.(card) ?? initial();

  const paint = (focus) =>
    repaint(
      root,
      () => [
        h(
          'div',
          { class: `ground${held ? ' placing' : ''}`, role: 'group', 'aria-label': 'Places' },
          back?.(),
          slots.map((slot) => {
            const card = cardIn(slot.id);
            return button(
              [
                art && h('span', { class: 'slot-art' }, art(slot.id)),
                h('span', { class: 'slot-name' }, slot.label),
                card
                  ? h('span', { class: `sitting${slot.id === landed ? ' fresh' : ''}` }, face(card), h('strong', null, nameOf(card)))
                  : h('span', { class: 'empty' }, none),
              ],
              () => {
                if (held && held === card) putBack(slot.id);
                else if (held) place(held, slot.id);
                else if (card) pick(card, `slot-${slot.id}`);
                else {
                  word = `Press ${hold} first, then ${put}.`;
                  paint(`slot-${slot.id}`);
                }
              },
              { class: `slot${card ? ' filled' : ''}`, 'data-key': `slot-${slot.id}`, 'data-slot': slot.id, 'aria-pressed': String(Boolean(card) && held === card) },
            );
          }),
        ),
        h('p', { class: 'word', role: 'status' }, word || `Press ${hold}, then ${put}.`),
        h(
          'div',
          { class: 'tray', role: 'group', 'aria-label': 'Still to place' },
          cards.filter((card) => !slotOf(card.id)).map((card) =>
            button([face(card.id), h('strong', null, card.label)], () => (held === card.id ? ((held = null), (word = ''), paint()) : pick(card.id)), {
              class: 'piece',
              'data-key': `held-${card.id}`,
              'aria-pressed': String(held === card.id),
            }),
          ),
        ),
        plain,
      ],
      focus,
    );

  const plain = h(
    'details',
    { class: 'as-lists' },
    h('summary', null, 'Use lists instead'),
    lists.map(({ row, id, control }) => h('div', { class: 'row' }, h('label', { for: id }, row.label), control)),
  );
  paint();
  return root;
}

// An account in several parts. Each part has its own answers to choose from.
function statement(puzzle, value, change, { person }) {
  return h(
    'div',
    { class: 'widget statement' },
    puzzle.rows.map((row) => {
      const faces = row.options.map((option) => person?.(option.id));
      const pictured = row.id === 'who' && faces.some(Boolean);
      return h(
        'fieldset',
        { class: pictured ? 'faces' : null },
        h('legend', null, row.label),
        row.options.map((option, i) => {
          const id = `${puzzle.id}-${row.id}-${option.id}`;
          return h(
            'label',
            { for: id },
            h('input', {
              type: 'radio',
              id,
              name: `${puzzle.id}-${row.id}`,
              'data-key': id,
              checked: value[row.id] === option.id,
              onchange: () => {
                value = { ...value, [row.id]: option.id };
                change(value);
              },
            }),
            pictured && (faces[i] ?? initial()),
            h('span', null, option.label),
          );
        }),
      );
    }),
  );
}

const assign = (puzzle, ...rest) => (BOARDS[puzzle.id] ? board : statement)(puzzle, ...rest);

// ---- Dials ----------------------------------------------------------------

// A face whose hands point at the chosen options and can be dragged round. The
// list and arrow buttons beside it do everything it does, so it is hidden from
// assistive technology. List the shortest hand first: it is held by its tip.
function dialFace(className, ticks, hands, { back = [], tip } = {}) {
  let held = null;
  for (const hand of hands) {
    hand.angle = 0;
    hand.node = svg('g', { class: 'hand' }, svg('path', { d: `M0 5V-${hand.reach}` }), tip?.(hand));
  }

  const drag = (event) => {
    const box = node.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 64 - 32;
    const y = ((event.clientY - box.top) / box.height) * 64 - 32;
    const distance = Math.hypot(x, y);
    if (distance < 4) return; // Too near the middle to point anywhere.
    held ??= tip ? nearestRing(distance, hands) : handAt(x, y, hands);
    const at = optionAt(Math.atan2(x, -y) / (2 * Math.PI), held.count, held.offset);
    if (at !== held.at) held.pick(at);
  };

  const node = svg(
    'svg',
    {
      class: `dial-face ${className}`,
      viewBox: '0 0 64 64',
      'aria-hidden': 'true',
      onpointerdown: (event) => {
        if (event.button !== 0) return;
        node.setPointerCapture(event.pointerId);
        held = null;
        drag(event);
      },
      onpointermove: (event) => {
        if (node.hasPointerCapture(event.pointerId)) drag(event);
      },
    },
    svg(
      'g',
      { transform: 'translate(32 32)' },
      svg('circle', { class: 'rim', r: 30 }),
      back,
      Array.from({ length: ticks }, (_, i) =>
        svg('path', { class: 'tick', d: 'M0 -28V-25', transform: `rotate(${(i * 360) / ticks})` }),
      ),
      hands.map((hand) => hand.node),
      svg('circle', { class: 'cap', r: hands.length > 1 ? 3 : 8 }),
    ),
  );

  return {
    node,
    // `at` is the option's position, or -1 when nothing is chosen yet.
    point(hand, at) {
      hand.at = at;
      hand.angle = turnTo(hand.angle, at < 0 ? 0 : ((at + hand.offset) * 360) / hand.count);
      hand.node.classList.toggle('unset', at < 0);
      hand.node.style.transform = `rotate(${hand.angle}deg)`;
      hand.settle?.();
    },
  };
}

// Each planet keeps to its own ring, so the ring pressed says which one is meant.
const nearestRing = (distance, hands) => hands.reduce((best, hand) => (Math.abs(hand.reach - distance) < Math.abs(best.reach - distance) ? hand : best));

// Words round a face. `along` lays them along the rim, and never upside down.
const onRim = (labels, r, className, along = false) =>
  labels.map((label, i) => {
    const turn = (i * 360) / labels.length;
    const below = turn > 90 && turn < 270;
    const upright = along ? `rotate(${turn}) translate(0 ${-r}) rotate(${below ? 180 : 0})` : `rotate(${turn}) translate(0 ${-r}) rotate(${-turn})`;
    return svg('text', { class: className, transform: upright }, label);
  });

// The faces that are larger than a knob, and shared by every row.
const FACES = {
  clock: (hands) =>
    dialFace('clock-face', 60, hands, { back: onRim(Array.from({ length: 12 }, (_, i) => String(i || 12)), 22, 'numeral') }),
  // Every arm is the same plain brass. What the plates call them is all it says.
  orrery: (hands, puzzle) =>
    dialFace('orrery-face', 0, hands, {
      back: [
        ...hands.map((hand) => svg('circle', { class: 'ring', r: hand.reach })),
        ...puzzle.options.map((_, i) => svg('path', { class: 'spoke', d: 'M0 -26.5V-30', transform: `rotate(${((i + 0.5) * 360) / puzzle.options.length})` })),
        ...onRim(puzzle.options.map((option) => option.label), 26.8, 'sign-name', true),
      ],
      tip: (hand) => {
        const name = svg('g', { class: 'plate' }, svg('circle', { r: 2.1 }), svg('text', null, hand.name));
        // The name stays upright while its arm turns.
        hand.settle = () => { name.style.transform = `translateY(-${hand.reach}px) rotate(${-hand.angle}deg)`; };
        return name;
      },
    }),
};

function dials(puzzle, value, change) {
  const kind = puzzle.style ?? puzzle.id;
  const shared = FACES[kind];
  const setters = [];
  const hands = puzzle.rows.map((row, i) => {
    const options = row.options ?? puzzle.options;
    const hour = kind === 'clock' && i === 0;
    return {
      count: options.length,
      offset: row.offset ?? (hour ? 1 : 0), // The first hour is one step past the top.
      reach: kind === 'orrery' ? 5.6 + i * 4.25 : hour ? 13 : 19,
      name: (row.label.match(/“(\w+)”/)?.[1] ?? row.label).slice(0, 2),
      pick: (at) => setters[i](options[at].id),
    };
  });
  const sharedFace = shared?.(hands, puzzle);
  const bird = kind === 'nightingale' ? songbird() : null;

  const rows = puzzle.rows.map((row, i) => {
    const options = row.options ?? puzzle.options;
    const id = `${puzzle.id}-${row.id}`;
    const lamp = kind === 'garden' ? growLamp() : null;
    const face = lamp ? null : (sharedFace ?? dialFace('knob', options.length, [hands[i]]));
    const position = () => options.findIndex((option) => option.id === value[row.id]);
    const show = () => {
      face?.point(hands[i], position());
      if (lamp) lamp.dataset.tone = value[row.id] ?? '';
      if (bird) bird.dataset[row.id] = value[row.id] ?? '';
    };
    const set = (chosen) => {
      value = { ...value, [row.id]: chosen || undefined };
      control.value = chosen;
      show();
      change(value);
    };
    const step = (by) => {
      const at = position();
      const next = at < 0 ? (by > 0 ? 0 : options.length - 1) : (at + by + options.length) % options.length;
      set(options[next].id);
    };
    const control = select(id, options, value[row.id], (event) => set(event.target.value));
    setters[i] = set;
    show();
    return h(
      'div',
      { class: 'row dial' },
      lamp ? h('div', { class: 'bed', onclick: () => step(1) }, lamp) : !sharedFace && face.node,
      h('label', { for: id }, row.label),
      h(
        'div',
        { class: 'stepper' },
        button('‹', () => step(-1), { 'aria-label': `${row.label}: previous` }),
        control,
        button('›', () => step(1), { 'aria-label': `${row.label}: next` }),
      ),
    );
  });
  const display = sharedFace?.node ?? bird;
  return h('div', { class: `widget dials ${kind}` }, display && h('div', { class: 'display' }, display), h('div', { class: 'rows' }, rows));
}

// ---- Sharing out power ----------------------------------------------------

function allocate(puzzle, value, change) {
  const root = h('div', { class: 'widget allocate' });
  let charged = null; // The row that was just given a unit.
  const most = Math.ceil(puzzle.total * 0.75);
  const paint = () =>
    repaint(root, () => {
      const left = puzzle.total - puzzle.rows.reduce((sum, row) => sum + value[row.id], 0);
      return [
        h(
          'div',
          { class: 'reserve' },
          battery(left, puzzle.total),
          h('p', { role: 'status', class: 'remaining' }, `${left} of ${puzzle.total} ${puzzle.unit} left`),
        ),
        h(
          'div',
          { class: 'gauges' },
          puzzle.rows.map((row) =>
            h(
              'div',
              { class: 'gauge' },
              h('span', { class: 'gauge-name', id: `${puzzle.id}-${row.id}` }, sign(row.id), row.label),
              h(
                'span',
                { class: 'cells', 'aria-hidden': 'true' },
                Array.from({ length: Math.max(most, value[row.id]) }, (_, i) =>
                  h('i', { class: i < value[row.id] ? (row.id === charged && i === value[row.id] - 1 ? 'full fresh' : 'full') : null }),
                ),
              ),
              h(
                'div',
                { class: 'stepper', role: 'group', 'aria-labelledby': `${puzzle.id}-${row.id}` },
                button('−', () => set(row.id, -1), {
                  'aria-label': `${row.label}: less`,
                  'data-key': `${row.id}-less`,
                  disabled: value[row.id] === 0,
                }),
                h('output', { 'aria-label': `${row.label}: ${value[row.id]}` }, String(value[row.id])),
                button('+', () => set(row.id, 1), {
                  'aria-label': `${row.label}: more`,
                  'data-key': `${row.id}-more`,
                  disabled: left === 0,
                }),
              ),
            ),
          ),
        ),
      ];
    });
  const set = (id, by) => {
    charged = by > 0 ? id : null;
    value = { ...value, [id]: value[id] + by };
    change(value);
    paint();
  };
  paint();
  return root;
}

// ---- Using what is carried ------------------------------------------------

function combine(puzzle, value, change, { inventory, item }) {
  if (!inventory.length) return h('p', { class: 'muted' }, 'You are not carrying anything yet.');
  return h(
    'fieldset',
    { class: 'widget combine' },
    h('legend', null, 'What you are carrying'),
    inventory.map((thing) => {
      const id = `${puzzle.id}-${thing.id}`;
      return h(
        'label',
        { class: 'item-choice', for: id },
        h('input', {
          type: 'checkbox',
          id,
          'data-key': id,
          checked: value.includes(thing.id),
          onchange: (event) => {
            value = event.target.checked ? [...value, thing.id] : value.filter((other) => other !== thing.id);
            change(value);
          },
        }),
        item?.(thing.id),
        h('span', null, h('strong', null, thing.name), h('small', null, thing.description)),
      );
    }),
  );
}

// ---- Letter-wheels --------------------------------------------------------

const A = 'A'.charCodeAt(0);

function text(puzzle, value, change) {
  const id = `${puzzle.id}-text`;
  const letterAt = (typed, i) => typed[i]?.toUpperCase() ?? '';
  const windows = Array.from({ length: puzzle.maxLength }, (_, i) => h('span', { class: 'letter' }, h('b', null, letterAt(value, i))));

  const show = (typed) => {
    value = typed;
    change(typed);
    windows.forEach((wheel, i) => {
      const letter = letterAt(typed, i);
      if (wheel.textContent !== letter) wheel.replaceChildren(h('b', { class: 'fresh' }, letter));
    });
  };

  // Turning a wheel sets any blank one before it to A, as real wheels would be.
  const turn = (i, by) => {
    const letters = Array.from({ length: Math.max(i + 1, value.length) }, (_, at) => letterAt(value, at) || 'A');
    const blank = !letterAt(value, i);
    const code = letters[i].charCodeAt(0) - A;
    letters[i] = String.fromCharCode(A + (blank ? (by > 0 ? 0 : 25) : (code + by + 26) % 26));
    input.value = letters.join('');
    show(input.value);
  };

  const input = h('input', {
    id,
    type: 'text',
    maxlength: puzzle.maxLength,
    autocomplete: 'off',
    autocapitalize: 'characters',
    spellcheck: 'false',
    value,
    oninput: (event) => show(event.target.value),
  });

  // The field is the control. The wheels do the same thing for a finger.
  const nudge = (i, by) => button(by > 0 ? '▲' : '▼', () => turn(i, by), { class: 'nudge', tabindex: '-1' });
  return h(
    'div',
    { class: `widget text ${puzzle.id}` },
    h(
      'div',
      { class: 'wheels', 'aria-hidden': 'true' },
      windows.map((wheel, i) => {
        wheel.addEventListener('click', () => input.focus());
        return h('div', { class: 'wheel' }, nudge(i, 1), wheel, nudge(i, -1));
      }),
    ),
    h('label', { for: id }, puzzle.label),
    input,
  );
}

// ---- Levers ---------------------------------------------------------------

function toggle(puzzle, value, change) {
  return h(
    'div',
    { class: 'widget levers' },
    puzzle.rows.map((row, i) => {
      const state = h('span', { class: 'state', 'aria-hidden': 'true' }, value[row.id] ? puzzle.on : puzzle.off);
      const control = h(
        'button',
        {
          type: 'button',
          class: 'lever',
          'data-key': row.id,
          'aria-pressed': String(Boolean(value[row.id])),
          onclick: () => {
            const on = !value[row.id];
            value = { ...value, [row.id]: on };
            control.setAttribute('aria-pressed', String(on));
            state.textContent = on ? puzzle.on : puzzle.off;
            change(value);
          },
        },
        h('span', { class: 'quadrant', 'aria-hidden': 'true' }, h('span', { class: 'arm' }), h('span', { class: 'number' }, String(i + 1))),
        h('span', { class: 'lever-name' }, row.label),
        state,
      );
      return control;
    }),
  );
}

const builders = { sequence, route, assign, dials, allocate, combine, text, toggle };

export function buildWidget(puzzle, value, change, context) {
  installDefs();
  return builders[puzzle.type](puzzle, value, change, context);
}
