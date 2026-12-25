// Which effect goes with which local action. Each list is in order of
// preference, so a room with only a few files still has something fitting.
export const CUES = ['door', 'footsteps', 'machine', 'solved', 'unlock', 'complete'];

// These controls sound the same for right and wrong settings.
const MACHINES = new Set(['allocate', 'dials', 'toggle']);

export function cuesFor(event) {
  switch (event.type) {
    case 'start':
      return ['door'];
    case 'move':
      // Places that had to be unlocked are behind a door.
      return event.location.requires?.length ? ['door', 'footsteps'] : ['footsteps', 'door'];
    case 'adjust':
      return MACHINES.has(event.puzzle.type) ? ['machine'] : [];
    case 'solved':
      if (event.complete) return ['complete', 'solved'];
      return event.opened ? ['unlock', 'solved'] : ['solved'];
    default:
      return [];
  }
}
