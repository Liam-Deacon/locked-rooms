// Known solutions, written as the values that the on-screen controls produce.
// SPOILERS for all three rooms.
export const solutions = {
  manor: {
    bells: ['blue', 'conservatory', 'dining', 'music'],
    seating: {
      head: 'honoria',
      'window-upper': 'colonel',
      'window-lower': 'cecily',
      foot: 'edmund',
      'fire-lower': 'julian',
      'fire-upper': 'odette',
    },
    cabinet: ['c', 'a', 'b', 'b', 'a', 'g', 'e'],
    lemon: ['spirit-lamp', 'blank-sheet'],
    orrery: { mercury: 'virgo', venus: 'taurus', mars: 'libra', jupiter: 'aquarius', saturn: 'aries' },
    writingbox: 'Homes',
    alibis: {
      honoria: 'conservatory',
      edmund: 'motor',
      cecily: 'roof',
      julian: 'library',
      odette: 'blue',
      colonel: 'music',
    },
    ferncase: ['snowdrop', 'rosemary', 'hyacinth', 'bluebell'],
    truth: { who: 'honoria', helper: 'crane', what: 'paste', why: 'valuer' },
  },
  starship: {
    coldstart: { air: 6, heat: 3, doors: 2, core: 3, beacon: 0 },
    pods: { 'pod-1': 'imara', 'pod-2': 'pell', 'pod-3': 'juno', 'pod-4': 'dov', 'pod-5': 'suri' },
    garden: { 'bed-1': 'violet', 'bed-2': 'amber', 'bed-3': 'rose', 'bed-4': 'blue' },
    splice: ['resin', 'coupler', 'foil'],
    signal: 'CRADLE',
    course: ['lamplighter', 'thistle', 'saltglass', 'harbour'],
    lullaby: ['gold', 'rose', 'green', 'blue'],
    departure: ['lullaby', 'lamps', 'antenna', 'sail', 'anchor', 'thrusters'],
  },
  'night-train': {
    cocktail: ['grenadine', 'cacao', 'curacao', 'cognac'],
    luggage: { violin: 'coralie', carpet: 'livia', hatbox: 'theo', crocodile: 'roth', trunk: 'valcour' },
    clock: { hour: '11', minute: '24' },
    menu: 'linen',
    lantern: ['plan', 'lantern', 'blue-glass'],
    nightingale: { head: 'right', wing: 'left', tail: 'low', stone: 'jade' },
    impostor: { who: 'roth', first: 'watch', second: 'crocodile', courier: 'telegram' },
    levers: { north: true, mill: false, lock: true, home: true, distant: true, siding: false, gate: false },
  },
};
