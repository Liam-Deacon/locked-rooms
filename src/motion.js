// Movement: whether it is allowed, and which change of view deserves one.
// No page access, so every decision here can be unit tested.

const KEY = 'the-locked-rooms:motion';

// The device setting always wins. Otherwise the player's own choice is kept,
// apart from the room saves. `device` is a matchMedia result.
export function createMotion(backend, device) {
  let chosen = false;
  try {
    chosen = backend?.getItem(KEY) === 'reduced';
  } catch {
    // Storage is blocked, so a choice lasts until the tab closes.
  }
  return {
    get byDevice() {
      return device.matches;
    },
    get reduced() {
      return device.matches || chosen;
    },
    choose(reduced) {
      chosen = reduced;
      try {
        if (reduced) backend?.setItem(KEY, 'reduced');
        else backend?.removeItem(KEY);
      } catch {
        // As above.
      }
    },
  };
}

// The few facts about a view that decide a movement. All of them are already
// on screen, so a movement can never give anything away.
export function viewOf(game, open) {
  const { scenario, save } = game;
  return {
    room: scenario.id,
    started: save.started,
    place: scenario.locations.findIndex((location) => location.id === game.currentLocation()),
    open: open ? `${open.type}:${open.id ?? ''}` : null,
    solved: open?.type === 'puzzle' && game.isSolved(game.puzzle(open.id)),
  };
}

// Names the movement between two views, or null for none. A view is null in the
// lobby. Only the player's own step moves anything: a page load, a restored save
// or a partner's progress simply appears, and is never celebrated later.
export function cueFor(from, to, byPlayer) {
  if (!byPlayer || !to) return null;
  const newRoom = from?.room !== to.room;
  if (!to.started) return newRoom || from.started ? 'arrive' : null;
  if (newRoom || !from.started) return 'enter';
  if (to.open) {
    if (to.open !== from.open) return 'approach';
    return to.solved && !from.solved ? 'unlock' : null;
  }
  if (to.place !== from.place) return to.place > from.place ? 'onward' : 'back';
  return from.open ? 'withdraw' : null;
}

// The angle to turn to, in degrees, going the shorter way round.
export function turnTo(from, to) {
  return from + ((((to - from) % 360) + 540) % 360) - 180;
}

// The option a dial points at. `turn` is a fraction of a circle, clockwise from
// the top, and `offset` is how many steps past the top the first option sits.
export function optionAt(turn, count, offset = 0) {
  return (((Math.round(turn * count) - offset) % count) + count) % count;
}

// Choose the visible hand nearest a touch. If neither hand has been set yet,
// or the press is away from either hand, use the midpoint of their reaches.
// A single knob always has a single hand; central presses are ignored by the widget.
export function handAt(x, y, hands) {
  if (hands.length === 1) return hands[0];
  const distance = Math.hypot(x, y);
  const ranked = hands.filter((hand) => hand.at >= 0).map((hand) => {
    const radians = hand.angle * Math.PI / 180;
    const dx = Math.sin(radians) * hand.reach;
    const dy = -Math.cos(radians) * hand.reach;
    const projection = Math.min(1, Math.max(0, (x * dx + y * dy) / (hand.reach ** 2)));
    return { hand, lineDistance: Math.hypot(x - projection * dx, y - projection * dy), tipDistance: Math.hypot(x - dx, y - dy) };
  }).sort((a, b) => a.lineDistance - b.lineDistance || a.tipDistance - b.tipDistance);
  if (ranked[0]?.lineDistance <= 5) return ranked[0].hand;
  const shortest = hands[0];
  const longest = hands.at(-1);
  return distance <= (shortest.reach + longest.reach) / 2 ? shortest : longest;
}
