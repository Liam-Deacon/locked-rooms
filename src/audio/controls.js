// The "Music and effects" button and its dialog. Neither is made unless files
// have been supplied for the room.
import { button, h } from '../dom.js';

const CHANNELS = { music: 'Music', effects: 'Effects' };

export function describeAudio({ enabled, muted, blocked, failed }) {
  if (!enabled) return { label: 'off', text: 'Off. Turning this on downloads sound files from this site.' };
  if (muted) return { label: 'muted', text: 'Muted.' };
  if (blocked) return { label: 'paused', text: 'This browser has paused the music. Choose “Try again” to start it.' };
  if (failed) return { label: 'on', text: 'Some sound files could not be played. The game works without them.' };
  return { label: 'on', text: 'On.' };
}

export function createAudioControls(player) {
  let parts = null;

  function build() {
    const status = h('p', { role: 'status' });
    const power = button('', () => (player.state().enabled ? player.disable() : player.enable()), { class: 'primary' });
    const retry = button('Try again', () => {
      player.enable();
      power.focus(); // This button is about to be hidden.
    });
    const mute = button('Mute', () => player.setMuted(!player.state().muted));

    const channels = Object.entries(CHANNELS).map(([name, label]) => {
      const slider = h('input', {
        type: 'range',
        id: `audio-${name}-level`,
        min: 0,
        max: 100,
        step: 5,
        oninput: () => player.setLevel(name, slider.value / 100),
      });
      const box = h('input', {
        type: 'checkbox',
        id: `audio-${name}-on`,
        onchange: () => player.setLevel(name, box.checked ? 1 : 0),
      });
      return {
        name,
        slider,
        box,
        level: h('div', { class: 'row' }, h('label', { for: slider.id }, `${label} level`), slider),
        // Used where the browser leaves volume to the device's own buttons.
        choice: h('label', { class: 'item-choice', for: box.id }, box, h('span', null, label)),
      };
    });

    const dialog = h(
      'dialog',
      { 'aria-labelledby': 'audio-title' },
      h('h2', { id: 'audio-title' }, 'Music and effects'),
      h('p', null, 'Optional, and never needed for a puzzle.'),
      status,
      channels.map(({ level, choice }) => [level, choice]),
      h('div', { class: 'actions' }, power, retry, mute, button('Close', () => dialog.close())),
    );
    document.body.append(dialog);

    const launch = button('', () => dialog.showModal(), { id: 'audio-launch', 'aria-haspopup': 'dialog' });
    return { status, power, retry, mute, channels, dialog, launch };
  }

  // Updates in place, so that a slider keeps focus while it is being moved.
  function paint() {
    if (!parts) return;
    const state = player.state();
    const { label, text } = describeAudio(state);
    const { status, power, retry, mute, channels, dialog, launch } = parts;

    launch.textContent = `Music and effects: ${label}`;
    if (status.textContent !== text) status.textContent = text;
    power.textContent = state.enabled ? 'Turn off' : 'Turn on';
    retry.hidden = !state.blocked;
    mute.hidden = !state.enabled;
    mute.setAttribute('aria-pressed', String(state.muted));

    for (const { name, slider, box, level, choice } of channels) {
      const shown = state.enabled && state.channels[name];
      const percent = Math.round(state.levels[name] * 100);
      level.hidden = !shown || !state.adjustable;
      choice.hidden = !shown || state.adjustable;
      slider.value = percent;
      slider.setAttribute('aria-valuetext', `${percent}%`);
      box.checked = percent > 0;
    }

    if (dialog.open && !player.hasAudio(state.room)) dialog.close();
  }

  player.onChange(paint);

  return {
    buttonFor(room) {
      if (!player.hasAudio(room)) return null;
      parts ??= build();
      paint();
      return parts.launch;
    },
  };
}
