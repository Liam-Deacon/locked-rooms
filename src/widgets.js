// Puzzle controls. Each builder returns an element that edits `value` through
// `change(next)`. All of them work by keyboard, touch and pointer.
import { h, svg, button } from './dom.js';
import { playOption } from './sound.js';

const labelOf = (options, id) => options.find((option) => option.id === id)?.label ?? id;

// Rebuilds a widget's inside while keeping keyboard focus on the same control.
function repaint(root, build) {
  const key = root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  root.replaceChildren(...build().filter(Boolean));
  if (!key) return;
  const target = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (target && !target.disabled) target.focus();
  else root.querySelector('button:not(:disabled), select, input')?.focus();
}

function chosenList(labels, emptyText) {
  return h(
    'div',
    { class: 'chosen', role: 'status' },
    labels.length
      ? h('ol', { 'aria-label': 'Your order so far' }, labels.map((label) => h('li', null, label)))
      : h('p', { class: 'muted' }, emptyText),
  );
}

function sequence(puzzle, value, change) {
  const root = h('div', { class: `widget sequence ${puzzle.style ?? ''}` });
  const paint = () =>
    repaint(root, () => {
      const full = value.length >= puzzle.max;
      return [
        h(
          'div',
          { class: 'options', role: 'group', 'aria-label': 'Choices' },
          puzzle.options.map((option) =>
            button(
              option.label,
              () => {
                playOption(puzzle.style, option.id);
                set([...value, option.id]);
              },
              {
                class: 'option',
                'data-key': option.id,
                'data-tone': option.id,
                disabled: full || (!puzzle.repeat && value.includes(option.id)),
              },
            ),
          ),
        ),
        chosenList(value.map((id) => labelOf(puzzle.options, id)), 'Nothing chosen yet.'),
        h(
          'div',
          { class: 'actions' },
          button('Undo last', () => set(value.slice(0, -1)), { 'data-key': '_undo', disabled: !value.length }),
          button('Clear', () => set([]), { 'data-key': '_clear', disabled: !value.length }),
        ),
      ];
    });
  const set = (next) => {
    value = next;
    change(value);
    paint();
  };
  paint();
  return root;
}

function route(puzzle, value, change) {
  const nodes = new Map(puzzle.nodes.map((node) => [node.id, node]));
  const root = h('div', { class: 'widget route' });
  const length = (a, b) => puzzle.edges.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2];

  const paint = () =>
    repaint(root, () => {
      const path = [puzzle.start, ...value];
      const here = path.at(-1);
      const onPath = (a, b) => path.some((id, i) => (id === a && path[i + 1] === b) || (id === b && path[i + 1] === a));
      const next = here === puzzle.end ? [] : puzzle.nodes.filter((node) => !path.includes(node.id) && length(here, node.id));
      const total = path.slice(1).reduce((sum, id, i) => sum + length(path[i], id), 0);

      const chart = svg(
        'svg',
        { viewBox: '0 0 600 270', class: 'chart', 'aria-hidden': 'true' },
        puzzle.edges.map(([a, b, distance]) => {
          const from = nodes.get(a);
          const to = nodes.get(b);
          const x = (from.x + to.x) / 2;
          const y = (from.y + to.y) / 2;
          return svg(
            'g',
            { class: onPath(a, b) ? 'edge on' : 'edge' },
            svg('line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y }),
            svg('circle', { cx: x, cy: y, r: 11 }),
            svg('text', { x, y: y + 5 }, String(distance)),
          );
        }),
        puzzle.nodes.map((node) => {
          const reachable = next.includes(node);
          return svg(
            'g',
            {
              class: `node${path.includes(node.id) ? ' on' : ''}${reachable ? ' reachable' : ''}`,
              onclick: reachable ? () => set([...value, node.id]) : null,
            },
            svg('circle', { cx: node.x, cy: node.y, r: 22, class: 'hit' }),
            svg('circle', { cx: node.x, cy: node.y, r: 9 }),
            svg('text', { x: node.x, y: node.y + 28 }, node.label),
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
    value = next;
    change(value);
    paint();
  };
  paint();
  return root;
}

function select(id, options, current, onchange) {
  return h(
    'select',
    { id, 'data-key': id, value: current ?? '', onchange },
    h('option', { value: '' }, 'Choose…'),
    options.map((option) => h('option', { value: option.id }, option.label)),
  );
}

function assign(puzzle, value, change) {
  const status = h('p', { class: 'muted', role: 'status' });
  const selects = new Map();
  const rows = puzzle.rows.map((row) => {
    const options = row.options ?? puzzle.options;
    const id = `${puzzle.id}-${row.id}`;
    const control = select(id, options, value[row.id], (event) => {
      const chosen = event.target.value;
      const next = { ...value, [row.id]: chosen || undefined };
      status.textContent = '';
      if (puzzle.unique && chosen) {
        // Each choice fits one line only, so picking it again moves it.
        for (const other of puzzle.rows) {
          if (other.id !== row.id && next[other.id] === chosen) {
            next[other.id] = undefined;
            selects.get(other.id).value = '';
            status.textContent = `${labelOf(options, chosen)} moved here from “${other.label}”.`;
          }
        }
      }
      value = next;
      change(value);
    });
    selects.set(row.id, control);
    return h('div', { class: 'row' }, h('label', { for: id }, row.label), control);
  });
  return h('div', { class: 'widget assign' }, rows, status);
}

function dials(puzzle, value, change) {
  const rows = puzzle.rows.map((row) => {
    const options = row.options ?? puzzle.options;
    const id = `${puzzle.id}-${row.id}`;
    const set = (chosen) => {
      value = { ...value, [row.id]: chosen || undefined };
      control.value = chosen;
      change(value);
    };
    const step = (by) => {
      const at = options.findIndex((option) => option.id === value[row.id]);
      const next = at < 0 ? (by > 0 ? 0 : options.length - 1) : (at + by + options.length) % options.length;
      set(options[next].id);
    };
    const control = select(id, options, value[row.id], (event) => set(event.target.value));
    return h(
      'div',
      { class: 'row dial' },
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
  return h('div', { class: `widget dials ${puzzle.style ?? ''}` }, rows);
}

function allocate(puzzle, value, change) {
  const root = h('div', { class: 'widget allocate' });
  const paint = () =>
    repaint(root, () => {
      const left = puzzle.total - puzzle.rows.reduce((sum, row) => sum + value[row.id], 0);
      return [
        h('p', { role: 'status', class: 'remaining' }, `${left} of ${puzzle.total} ${puzzle.unit} left`),
        ...puzzle.rows.map((row) =>
          h(
            'div',
            { class: 'row' },
            h('span', { id: `${puzzle.id}-${row.id}` }, row.label),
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
            h(
              'span',
              { class: 'cells', 'aria-hidden': 'true' },
              Array.from({ length: value[row.id] }, () => h('i')),
            ),
          ),
        ),
      ];
    });
  const set = (id, by) => {
    value = { ...value, [id]: value[id] + by };
    change(value);
    paint();
  };
  paint();
  return root;
}

function combine(puzzle, value, change, { inventory }) {
  if (!inventory.length) return h('p', { class: 'muted' }, 'You are not carrying anything yet.');
  return h(
    'fieldset',
    { class: 'widget combine' },
    h('legend', null, 'What you are carrying'),
    inventory.map((item) => {
      const id = `${puzzle.id}-${item.id}`;
      return h(
        'label',
        { class: 'item-choice', for: id },
        h('input', {
          type: 'checkbox',
          id,
          checked: value.includes(item.id),
          onchange: (event) => {
            value = event.target.checked ? [...value, item.id] : value.filter((other) => other !== item.id);
            change(value);
          },
        }),
        h('span', null, h('strong', null, item.name), h('small', null, item.description)),
      );
    }),
  );
}

function text(puzzle, value, change) {
  const id = `${puzzle.id}-text`;
  return h(
    'div',
    { class: 'widget text' },
    h('label', { for: id }, puzzle.label),
    h('input', {
      id,
      type: 'text',
      maxlength: puzzle.maxLength,
      autocomplete: 'off',
      autocapitalize: 'characters',
      spellcheck: 'false',
      value,
      oninput: (event) => change(event.target.value),
    }),
  );
}

function toggle(puzzle, value, change) {
  return h(
    'div',
    { class: 'widget levers' },
    puzzle.rows.map((row) => {
      const state = h('span', { class: 'state', 'aria-hidden': 'true' }, value[row.id] ? puzzle.on : puzzle.off);
      const control = h(
        'button',
        {
          type: 'button',
          class: 'lever',
          'aria-pressed': String(Boolean(value[row.id])),
          onclick: () => {
            const on = !value[row.id];
            value = { ...value, [row.id]: on };
            control.setAttribute('aria-pressed', String(on));
            state.textContent = on ? puzzle.on : puzzle.off;
            change(value);
          },
        },
        h('span', { class: 'arm', 'aria-hidden': 'true' }),
        h('span', null, row.label),
        state,
      );
      return control;
    }),
  );
}

const builders = { sequence, route, assign, dials, allocate, combine, text, toggle };

export const buildWidget = (puzzle, value, change, context) => builders[puzzle.type](puzzle, value, change, context);
