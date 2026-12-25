// How much to read. The game shows the short version of what people say and what
// is noticed, with the full story a press away. Some players want all of it.

const KEY = 'the-locked-rooms:words';

// Kept apart from the room saves, like the choice about movement.
export function createWords(backend) {
  let full = false;
  try {
    full = backend?.getItem(KEY) === 'full';
  } catch {
    // Storage is blocked, so a choice lasts until the tab closes.
  }
  return {
    get full() {
      return full;
    },
    choose(next) {
      full = next;
      try {
        if (next) backend?.setItem(KEY, 'full');
        else backend?.removeItem(KEY);
      } catch {
        // As above.
      }
    },
  };
}
