// Small DOM builder. Text always becomes text nodes, never parsed HTML.
const SVG_NS = 'http://www.w3.org/2000/svg';

function fill(node, props, children) {
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name === 'value') continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  // A <select> can only take a value once its options exist.
  if (props?.value !== undefined && props.value !== null) node.value = props.value;
  return node;
}

export const h = (tag, props, ...children) => fill(document.createElement(tag), props, children);

export const svg = (tag, props, ...children) => fill(document.createElementNS(SVG_NS, tag), props, children);

export const button = (label, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, label);

function table({ caption, head, rows }) {
  return h(
    'div',
    // A table with many columns is laid out row by row on a narrow screen.
    { class: `table-wrap${head.length > 5 ? ' broad' : ''}`, role: 'region', 'aria-label': caption, tabindex: '0' },
    h(
      'table',
      null,
      h('caption', null, caption),
      h('thead', null, h('tr', null, head.map((cell) => h('th', { scope: 'col' }, cell)))),
      h(
        'tbody',
        null,
        rows.map((row) =>
          h('tr', null, row.map((cell, i) => (i === 0 ? h('th', { scope: 'row' }, cell) : h('td', { 'data-head': head[i] }, cell)))),
        ),
      ),
    ),
  );
}

// Renders the story blocks used in scenario data.
export function story(blocks) {
  return blocks.map((block) => {
    if (typeof block === 'string') return h('p', null, block);
    if (block.heading) return h('h3', null, block.heading);
    if (block.quote) return h('blockquote', null, block.quote);
    if (block.list) return h('ul', null, block.list.map((entry) => h('li', null, entry)));
    if (block.table) return table(block.table);
    throw new Error('Unknown story block');
  });
}

// Resolves to true when the player confirms.
export function confirmDialog({ title, text, confirm, cancel }) {
  return new Promise((resolve) => {
    const opener = document.activeElement;
    const dialog = h(
      'dialog',
      { class: 'confirm', 'aria-labelledby': 'confirm-title', 'aria-describedby': 'confirm-text' },
      h('h2', { id: 'confirm-title' }, title),
      h('p', { id: 'confirm-text' }, text),
      h(
        'div',
        { class: 'actions' },
        button(cancel, () => dialog.close('no'), { autofocus: true }),
        button(confirm, () => dialog.close('yes'), { class: 'primary' }),
      ),
    );
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (opener?.isConnected) opener.focus();
      resolve(dialog.returnValue === 'yes');
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
