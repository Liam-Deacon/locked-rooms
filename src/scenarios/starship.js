// Scenario 2: the survey ship Perdita, adrift.
// Answers live in src/engine.wat. `evidence` lists every source a player needs
// for a puzzle; the tests check that each one is reachable in time.

const colours = [
  ['blue', 'Blue'],
  ['gold', 'Gold'],
  ['green', 'Green'],
  ['rose', 'Rose'],
  ['violet', 'Violet'],
  ['white', 'White'],
].map(([id, label]) => ({ id, label }));

export default {
  id: 'starship',
  index: 1,
  title: 'The Quiet Between Stars',
  setting: 'The survey ship Perdita, far from anywhere',
  tagline: 'Your ship woke you early, dimmed the lights, and will not say why.',
  art: 'art/starship.svg',
  artAlt: 'A damaged spacecraft bridge with cyan controls, a gold navigation display and a planet on the horizon.',
  tone: 'Tense, then tender. The crew are asleep and safe.',
  intro: [
    'You are the relief watch aboard the survey ship Perdita. You went to sleep expecting eleven quiet months. You have been woken after four.',
    'The engines are off. The heating is off. The ship is drifting along the edge of a ring of ice, and a distress call is repeating on every channel. The rest of the crew are still asleep in their pods.',
    'On the wall, a small amber light blinks beside the ship’s voice panel, as if WREN, the ship’s mind, is trying to remember a word.',
  ],
  goal: 'Wake the ship, find out who is calling for help, and take Perdita somewhere safe.',

  locations: [
    {
      id: 'cryo',
      name: 'Cryo Bay',
      requires: [],
      description:
        'Frost on the handrails and your breath in the air. Five sealed pods glow a calm blue. Across the aisle, the relief watch’s own pods stand open.',
    },
    {
      id: 'spine',
      name: 'The Spine',
      requires: ['coldstart'],
      description:
        'The long corridor that runs the length of the ship. The lights come on one after another ahead of you, politely, like someone holding doors.',
    },
    {
      id: 'garden',
      name: 'The Garden Deck',
      requires: ['pods'],
      description:
        'Four planting beds under dark lamps. The leaves are curled tight. The air is thin enough to make you notice breathing.',
    },
    {
      id: 'workshop',
      name: 'Dov’s Workshop',
      requires: ['pods'],
      description:
        'Every tool has a painted outline on the wall. Every outline is empty. The tools are on the floor, the bench, and in one case the ceiling.',
    },
    {
      id: 'listening',
      name: 'The Listening Room',
      requires: ['splice'],
      description:
        'A round, padded room at the ship’s bow. One wide window looks out on the ice, and the distress call ticks softly from every wall.',
    },
    {
      id: 'bridge',
      name: 'The Bridge',
      requires: ['splice'],
      description:
        'Two empty chairs and a great curve of dark glass. The star chart wakes as you walk in, and dust-motes of light drift across your hands.',
    },
  ],

  items: {
    coupler: {
      name: 'Cracked light-coupler',
      description: 'A glass knuckle that joins two bundles of light-cable. A hairline crack runs right through it.',
    },
    resin: {
      name: 'Pepperstem resin',
      description: 'Clear, sticky and quick to set. It smells of black pepper and pine.',
    },
    foil: {
      name: 'Gold foil',
      description: 'The wrapper from Juno’s emergency chocolate. Real gold, one atom of extravagance thick.',
    },
    tape: {
      name: 'Silver thermal tape',
      description: 'Holds anything to anything. Completely opaque, and proud of it.',
    },
    magnet: {
      name: 'Workshop magnet',
      description: 'It has already collected a spoon, two screws and your belt buckle.',
    },
    sketchbook: {
      name: 'Suri’s sketchbook',
      description: 'Drawings of small, round, glowing creatures, folded together like sleeping birds.',
    },
  },

  objects: [
    // ---- Cryo Bay ----
    {
      id: 'placard',
      location: 'cryo',
      kind: 'document',
      name: 'Emergency power placard',
      summary: 'Bolted beside the reserve cell',
      body: [
        { heading: 'Cold start procedure' },
        {
          list: [
            'The reserve cell holds 14 units. Spend all of them. Leftover charge flows back and trips everything.',
            'AIR must receive exactly twice what HEAT receives.',
            'Nothing may be set below zero, however strongly you feel about it.',
          ],
        },
      ],
      clue: 'Cold start: spend all 14 units. Air gets exactly twice as much as heat.',
    },
    {
      id: 'door-tag',
      location: 'cryo',
      kind: 'document',
      name: 'Tag on the door motor',
      summary: 'Handwritten in orange grease pencil',
      body: [
        { quote: 'She won’t budge on 1. She trips on 4. Give her something in between and speak nicely. Dov.' },
      ],
      clue: 'The doors need more than 1 unit and fewer than 4.',
    },
    {
      id: 'core-label',
      location: 'cryo',
      kind: 'document',
      name: 'Label on WREN’s core',
      summary: 'Engraved steel, very sure of itself',
      body: [
        { quote: 'MIND CORE. Draws one unit more than the doors. If it draws the same, it sulks. If it draws more than that, it sings.' },
      ],
      clue: 'WREN’s core needs exactly one unit more than the doors.',
    },
    {
      id: 'beacon-note',
      location: 'cryo',
      kind: 'observe',
      name: 'The beacon breaker',
      summary: 'Its switch is tied down with string',
      body: [
        'A note hangs from the string: “Beacon stays at ZERO until we know what it is attracting. Imara.”',
        'The knot is a neat one. It was not tied in a panic.',
      ],
      clue: 'Commander Imara’s order: the beacon gets zero power.',
    },
    {
      id: 'juno-drawer',
      location: 'cryo',
      kind: 'item',
      name: 'Juno’s bedside drawer',
      summary: 'It has popped open now that the pods are named',
      requires: ['pods'],
      body: [
        'A stethoscope, a joke book, and a bar of chocolate labelled “MEDICAL SUPPLIES”. The chocolate is long gone, but the gold foil has been smoothed flat and kept.',
        { quote: 'Real gold leaf. Conducts beautifully. Dov, this is NOT for repairs.' },
      ],
      item: 'foil',
      clue: 'Juno’s chocolate wrapper is real gold, which conducts very well.',
    },

    // ---- Spine ----
    {
      id: 'wren',
      location: 'spine',
      kind: 'person',
      name: 'WREN, the ship’s mind',
      summary: 'A warm voice, with pauses in unusual places',
      greeting: ['“Hello. I am WREN. I am running on three units and a great deal of goodwill. Please ask me small questions.”'],
      topics: [
        {
          id: 'what',
          q: 'What happened to the ship?',
          a: [
            '“I stopped us. I am nearly sure that I had a good reason. The reason is in a part of my memory that I cannot reach.”',
            '“I also seem to have forgotten which of my crew is in which pod. That is embarrassing. I would like to fix that one first.”',
          ],
          clue: 'WREN stopped the ship on purpose, but cannot remember why.',
        },
        {
          id: 'danger',
          q: 'Are the crew safe?',
          a: ['“Perfectly. I checked before I checked anything else. All five are warm and dreaming. Pell is dreaming about soup.”'],
        },
        {
          id: 'call',
          q: 'Who is sending the distress call?',
          requires: ['splice'],
          a: [
            '“I do not know. It comes from the ice, but there is nobody in the ice. It is written in our own ship’s alphabet, which I find unsettling.”',
          ],
          clue: 'The distress call uses Perdita’s own alphabet, yet it seems to come from the ice.',
        },
        {
          id: 'cradle',
          q: 'What does CRADLE mean?',
          requires: ['signal'],
          a: [
            '“I remember now. They came out of the ring ice, hundreds of them, small and bright. My hull was warm. They settled on it, and they had their young there.”',
            '“If I had fired the engines I would have hurt them. So I went quiet, and I made myself a cradle, and I called for somebody to help me think of something better.”',
            '“We must ask the young ones to come home to the ice, and tell them that it is safe. I have never learned how to say it.”',
          ],
          clue: 'WREN went quiet to protect creatures nesting on the hull. We need to tell their young: come home, it is safe.',
        },
        {
          id: 'leaving',
          q: 'How do we leave without frightening them?',
          requires: ['signal'],
          a: [
            '“Slowly, and in the right order. Until they have left, please do not move anything on the outside of the hull. That means the antenna, the sail and the anchor.”',
            '“And the sail must be open before the anchor lets go. Otherwise we tumble, and I shall be sick, if I can be sick.”',
          ],
          clue: 'WREN: do not move the antenna, sail or anchor until the creatures have gone. The sail must open before the anchor is released.',
        },
      ],
    },
    {
      id: 'bay-plan',
      location: 'spine',
      kind: 'document',
      name: 'Plan of the Cryo Bay',
      summary: 'Printed on the corridor wall, names worn away',
      body: [
        'The five crew pods stand in a single row.',
        {
          table: {
            caption: 'From the door inward',
            head: ['Pod 1', 'Pod 2', 'Pod 3', 'Pod 4', 'Pod 5'],
            rows: [['By the door', '', '', '', 'Shares a wall with the garden pump']],
          },
        },
      ],
      clue: 'Five pods in a row. Pod 1 is by the door. Pod 5 shares a wall with the garden pump.',
    },
    {
      id: 'regulation',
      location: 'spine',
      kind: 'document',
      name: 'Medical regulation 9',
      summary: 'Laminated, and signed by Juno with a heart',
      body: [
        { quote: 'The medical officer sleeps in the middle, so that no patient is ever more than two pods away.' },
      ],
      clue: 'Juno, the medical officer, sleeps in the middle pod.',
    },
    {
      id: 'complaints',
      location: 'spine',
      kind: 'document',
      name: 'The complaints board',
      summary: 'Three notes, none of them serious',
      body: [
        { quote: 'My pod hums all night because of the garden pump. I like it. I hum back. Suri (botanist).' },
        { quote: 'I sleep next to Suri. I now know every song about moss. There are more than you would think. Dov (engineer).' },
        { quote: 'Commander on one side of me, Juno on the other. One snores and the other laughs in her sleep, and I’m not saying which. Pell (navigator).' },
      ],
      clue: 'Suri’s pod is by the pump. Dov is next to Suri. Pell is between the Commander and Juno.',
    },

    // ---- Garden Deck ----
    {
      id: 'beds',
      location: 'garden',
      kind: 'observe',
      name: 'The four planting beds',
      summary: 'The labels have washed off, but the plants have not',
      body: [
        {
          table: {
            caption: 'What is growing',
            head: ['Bed', 'You see'],
            rows: [
              ['Bed 1', 'Silvery leaves pressed together in pairs, like praying hands'],
              ['Bed 2', 'A climber with tight corkscrew tendrils'],
              ['Bed 3', 'A low cushion with a bead of water on every tip'],
              ['Bed 4', 'Red stalks, and a smell that makes you sneeze'],
            ],
          },
        },
      ],
      clue: 'Bed 1: silver leaves folded in pairs. Bed 2: corkscrew climber. Bed 3: low, beaded with water. Bed 4: red stalks, makes you sneeze.',
    },
    {
      id: 'field-guide',
      location: 'garden',
      kind: 'document',
      name: 'Suri’s field guide',
      summary: 'Opinionated, with diagrams',
      body: [
        {
          table: {
            caption: 'What they are and what they want',
            head: ['Plant', 'Looks like', 'Lamp it needs'],
            rows: [
              ['Corkscrew bean', 'Climbs and coils', 'Amber. Always amber.'],
              ['Dewmoss', 'Low, always wet at the tips', 'Rose if it shares a water line with a bean. Otherwise violet.'],
              ['Moonfold', 'Silver, and folds up when worried', 'Blue, unless it shares a water line with pepperstem. Then violet.'],
              ['Pepperstem', 'Red stalks, bad for the nose', 'Contrary. Give it whichever colour nobody else has taken.'],
            ],
          },
        },
      ],
      clue: 'Bean: amber. Dewmoss: rose if on a water line with a bean, otherwise violet. Moonfold: blue, or violet if sharing water with pepperstem. Pepperstem: the colour left over.',
    },
    {
      id: 'water-lines',
      location: 'garden',
      kind: 'document',
      name: 'Water line diagram',
      summary: 'Two pipes, four beds',
      body: [
        {
          list: [
            'Line A waters the two end beds: 1 and 4.',
            'Line B waters the two middle beds: 2 and 3.',
          ],
        },
        'Below it hang four coloured lamp filters, one of each: amber, blue, rose and violet.',
      ],
      clue: 'Beds 1 and 4 share a water line. Beds 2 and 3 share the other. There is one lamp filter in each colour: amber, blue, rose, violet.',
    },
    {
      id: 'sketchbook-item',
      location: 'garden',
      kind: 'item',
      name: 'Suri’s sketchbook',
      summary: 'Slipped behind the seed trays',
      requires: ['signal'],
      body: [
        'Page after page of small round creatures with lights inside. Suri has called them lanterns.',
        { quote: 'They talk in colours! And they have grammar! They always say WHO first, then what to DO, then WHERE, and last of all how it FEELS. I tried it out of order and they turned their backs on me.' },
        { quote: 'If you want them to leave: finish the lullaby, then dim the hull lamps IMMEDIATELY. They follow the dark. Do anything else in between and they forget why they were going.' },
      ],
      item: 'sketchbook',
      clue: 'Lantern grammar: WHO, then DO, then WHERE, then how it FEELS. To make them leave, dim the hull lamps immediately after the lullaby.',
    },

    // ---- Workshop ----
    {
      id: 'bulletin',
      location: 'workshop',
      kind: 'document',
      name: 'Dov’s repair bulletin',
      summary: 'Pinned up with a screwdriver',
      body: [
        { heading: 'So you have cracked a light-coupler' },
        {
          list: [
            'You need three things and no more: the coupler, something thin that CONDUCTS, and something that HOLDS.',
            'Whatever holds it must be CLEAR. Light has to get through, or what is the point?',
            'Keep magnets away from it. WREN’s memory runs through that line, and she has opinions about magnets.',
          ],
        },
      ],
      clue: 'To mend a light-coupler: the coupler, something thin that conducts, and something clear that holds. No magnets.',
    },
    {
      id: 'coupler-item',
      location: 'workshop',
      kind: 'item',
      name: 'The memory line',
      summary: 'A bundle of glowing threads with a dark gap in the middle',
      body: ['The coupler that joins the two halves has cracked in the cold. You lift it out. This is why WREN cannot remember.'],
      item: 'coupler',
      clue: 'WREN’s memory line is broken by a cracked light-coupler.',
    },
    {
      id: 'tape-item',
      location: 'workshop',
      kind: 'item',
      name: 'A roll of silver tape',
      summary: 'Hanging from the ceiling, for reasons lost to history',
      body: ['Thermal tape. Dov has written “THE ANSWER” on the roll, and someone else has written “not always”.'],
      item: 'tape',
    },
    {
      id: 'magnet-item',
      location: 'workshop',
      kind: 'item',
      name: 'A large red magnet',
      summary: 'Holding the workbench shut',
      body: ['You prise it off. It attaches itself to you with enthusiasm.'],
      item: 'magnet',
    },
    {
      id: 'rating-plate',
      location: 'workshop',
      kind: 'document',
      name: 'Dov’s warranty card',
      summary: 'Filled in for your repair, in advance, by an optimist',
      requires: ['splice'],
      body: [
        { quote: 'Guaranteed for normal use. A patched coupler will carry the sail through any jump of 3 or less. Try a 4 and you will be mending it again, outside, in a hat.' },
      ],
      clue: 'With a patched coupler, no single jump may be longer than 3.',
    },
    {
      id: 'engine-notes',
      location: 'workshop',
      kind: 'document',
      name: 'Notes on a gentle departure',
      summary: 'Dov and Pell, arguing in two colours of pen',
      requires: ['splice'],
      body: [
        { quote: 'Thrusters are the LAST thing you warm. Everything else first. No exceptions. Dov.' },
        { quote: 'Fold the antenna in BEFORE you open the sail. Last time it snapped like a carrot. Pell.' },
      ],
      clue: 'Departure: warm the thrusters last of all. Fold in the antenna before opening the sail.',
    },

    // ---- Listening Room ----
    {
      id: 'pulses',
      location: 'listening',
      kind: 'document',
      name: 'The distress call',
      summary: 'Six frames of soft pulses, repeating',
      body: [
        'WREN prints the pulses as they arrive. Each frame has two groups.',
        {
          table: {
            caption: 'Frames in order of arrival',
            head: ['Frame', 'First group', 'Second group'],
            rows: [
              ['1', '●', '● ● ● ● ●'],
              ['2', '● ● ●', '●'],
              ['3', '●', '● ● ● ●'],
              ['4', '●', '●'],
              ['5', '● ● ● ●', '● ●'],
              ['6', '●', '● ● ●'],
            ],
          },
        },
      ],
      clue: 'Pulses in order of arrival (first group, second group): 1-5, 3-1, 1-4, 1-1, 4-2, 1-3.',
    },
    {
      id: 'letter-grid',
      location: 'listening',
      kind: 'document',
      name: 'Ship’s alphabet',
      summary: 'Painted on the wall for new crew',
      body: [
        'Each frame is one letter. Count the first group for the row and the second group for the column.',
        {
          table: {
            caption: 'I and J share a square',
            head: ['Row', '1', '2', '3', '4', '5'],
            rows: [
              ['1', 'A', 'B', 'C', 'D', 'E'],
              ['2', 'F', 'G', 'H', 'I/J', 'K'],
              ['3', 'L', 'M', 'N', 'O', 'P'],
              ['4', 'Q', 'R', 'S', 'T', 'U'],
              ['5', 'V', 'W', 'X', 'Y', 'Z'],
            ],
          },
        },
      ],
      clue: 'Ship’s alphabet: a 5 by 5 grid reading A to Z, with I and J sharing. First group is the row, second group is the column.',
    },
    {
      id: 'mirror-note',
      location: 'listening',
      kind: 'document',
      name: 'Pell’s note on echoes',
      summary: 'Stuck to the glass, facing the ice',
      body: [
        { quote: 'Careful with anything you hear off the ring. Ice is a mirror. A message bounced off it comes back LAST FRAME FIRST. The frames themselves are fine; it is only their order that turns round. I once spent a week answering myself.' },
      ],
      clue: 'A message reflected by the ice arrives with its last frame first. Each frame is still correct inside.',
    },
    {
      id: 'recordings',
      location: 'listening',
      kind: 'document',
      name: 'Five recovered recordings',
      summary: 'Short flashes from the hull, with WREN’s translations',
      requires: ['signal'],
      body: [
        'WREN can translate each pair of flashes, but not which flash means which word.',
        {
          table: {
            caption: 'The words are in no particular order',
            head: ['Recording', 'Colours', 'Together they mean'],
            rows: [
              ['A', 'Gold and blue', 'safe, young'],
              ['B', 'Blue and green', 'home, safe'],
              ['C', 'Green and rose', 'come, home'],
              ['D', 'Rose and white', 'bright, come'],
              ['E', 'White and violet', 'bright, danger'],
            ],
          },
        },
      ],
      clue: 'Colour pairs: gold + blue = safe, young. Blue + green = home, safe. Green + rose = come, home. Rose + white = bright, come. White + violet = bright, danger.',
    },
    {
      id: 'window',
      location: 'listening',
      kind: 'observe',
      name: 'The wide window',
      summary: 'Something out there is not a reflection',
      requires: ['signal'],
      body: [
        'You press your face to the glass and look back along the hull. It is covered in lights, each the size of a teacup, breathing slowly in and out.',
        'The smallest ones are tucked underneath the larger ones. One of them looks at you and turns, very briefly, gold.',
      ],
    },

    // ---- Bridge ----
    {
      id: 'catalogue',
      location: 'bridge',
      kind: 'document',
      name: 'Star catalogue',
      summary: 'Pell’s own copy, with remarks',
      body: [
        {
          table: {
            caption: 'Stars within reach',
            head: ['Star', 'Colour', 'Remarks'],
            rows: [
              ['Ember Gate', 'Red', 'Short hops, and very tempting'],
              ['Harbour', 'Gold', 'Rescue station. Hot showers.'],
              ['Lamplighter', 'Blue', 'Reliable'],
              ['Old Nan', 'Red', 'Enormous and grumpy'],
              ['Saltglass', 'Blue', 'Pretty'],
              ['Thistle', 'Gold', 'Everyone passes through Thistle'],
              ['Two Sisters', 'Gold', 'A pair. They argue.'],
            ],
          },
        },
      ],
      clue: 'Red stars: Ember Gate and Old Nan. Blue: Lamplighter and Saltglass. Gold: Thistle, Two Sisters and Harbour (the rescue station).',
    },
    {
      id: 'sail-manual',
      location: 'bridge',
      kind: 'document',
      name: 'Light-sail manual',
      summary: 'Open at the page headed “DON’T”',
      body: [
        { quote: 'DON’T sail to a red star. Red light is too weak to fill the sail, and you will sit there until someone fetches you. Any other colour will do.' },
      ],
      clue: 'The sail does not work in red light, so never stop at a red star.',
    },
  ],

  puzzles: [
    {
      id: 'coldstart',
      index: 0,
      location: 'cryo',
      requires: [],
      name: 'Cold start',
      type: 'allocate',
      total: 14,
      unit: 'units',
      prompt: 'Five dials, one reserve cell. Share out all 14 units and pull the handle.',
      rows: [
        { id: 'air', label: 'Air' },
        { id: 'heat', label: 'Heat' },
        { id: 'doors', label: 'Doors' },
        { id: 'core', label: 'WREN’s core' },
        { id: 'beacon', label: 'Beacon' },
      ],
      action: 'Pull the handle',
      evidence: ['placard', 'door-tag', 'core-label', 'beacon-note'],
      wrong: [
        'The lights swell, think better of it, and die. The reserve cell clunks back to full.',
        'Something in the wall says “pock”. Everything goes dark, then the emergency lamps return.',
      ],
      hints: [
        'Four notices in this room each give you a rule. Start with the beacon, then try the two possible settings for the doors.',
        'Doors must be 2 or 3, and the core is one more. Whatever is left is shared between air and heat. Air is twice heat, so the leftover must divide evenly by three.',
        'Air 6, heat 3, doors 2, WREN’s core 3, beacon 0.',
      ],
      success: [
        'A deep hum, felt more than heard. Warm air sighs from the vents and the door slides open.',
        '“Oh,” says a voice, slowly. “Good morning. I think I know you. Do I know you?”',
      ],
    },
    {
      id: 'pods',
      index: 1,
      location: 'spine',
      requires: ['coldstart'],
      name: 'Who is sleeping where?',
      type: 'assign',
      unique: true,
      partial: 'names are right',
      prompt: 'WREN has lost the names of her sleeping crew. Give them back to her.',
      rows: [1, 2, 3, 4, 5].map((n) => ({ id: `pod-${n}`, label: `Pod ${n}` })),
      options: [
        { id: 'dov', label: 'Dov, engineer' },
        { id: 'imara', label: 'Imara, commander' },
        { id: 'juno', label: 'Juno, medical officer' },
        { id: 'pell', label: 'Pell, navigator' },
        { id: 'suri', label: 'Suri, botanist' },
      ],
      action: 'Tell WREN',
      evidence: ['bay-plan', 'regulation', 'complaints'],
      wrong: [
        '“That does not feel right,” says WREN. “I would not like to wish somebody the wrong good night.”',
        '“I have tried those names against their heartbeats,” says WREN. “They do not all match.”',
      ],
      hints: [
        'Two pods can be named straight away: the one in the middle and the one beside the garden pump.',
        'Juno is in pod 3 and Suri is in pod 5. Dov is next to Suri. Pell has somebody on both sides.',
        'Pod 1 Imara, pod 2 Pell, pod 3 Juno, pod 4 Dov, pod 5 Suri.',
      ],
      success: [
        '“Imara. Pell. Juno. Dov. Suri,” says WREN, and each pod brightens as it is named. “There you all are.”',
        'Doors open along the Spine. “The air is still too thin,” she adds. “The garden is holding its breath. And there is a broken thread in my memory, somewhere in Dov’s workshop.”',
      ],
    },
    {
      id: 'garden',
      index: 2,
      location: 'garden',
      requires: ['pods'],
      name: 'The four grow-lamps',
      type: 'dials',
      partial: 'beds are stirring',
      prompt: 'Fit a coloured filter to the lamp over each bed. If all four plants are happy, they will breathe for the ship.',
      rows: [1, 2, 3, 4].map((n) => ({ id: `bed-${n}`, label: `Bed ${n}` })),
      options: [
        { id: 'amber', label: 'Amber' },
        { id: 'blue', label: 'Blue' },
        { id: 'rose', label: 'Rose' },
        { id: 'violet', label: 'Violet' },
      ],
      action: 'Switch on the lamps',
      evidence: ['beds', 'field-guide', 'water-lines'],
      wrong: [
        'A few leaves twitch, and then curl up again. Somewhere a plant is disappointed in you.',
        'The lamps glow. The garden declines to comment.',
      ],
      hints: [
        'Work out which plant is in which bed first, then check who shares a water line with whom.',
        'The beds hold moonfold, bean, dewmoss and pepperstem, in that order. Moonfold shares line A with pepperstem. Dewmoss shares line B with the bean.',
        'Bed 1 violet, bed 2 amber, bed 3 rose, bed 4 blue.',
      ],
      success: [
        'The silver leaves unfold first, then everything else, with a rustle like an audience sitting down. You take the first deep breath since waking.',
        'The pepperstem is so pleased that it weeps a bead of clear resin. You scoop it up before it sets.',
      ],
      grants: ['resin'],
    },
    {
      id: 'splice',
      index: 3,
      location: 'workshop',
      requires: ['garden'],
      name: 'A thread of memory',
      type: 'combine',
      prompt: 'WREN’s memory line needs a working coupler. Choose what you will use for the repair.',
      action: 'Make the repair',
      evidence: ['bulletin', 'coupler-item', 'juno-drawer'],
      wrong: [
        'The threads flicker and go dark. “Was that meant to tickle?” asks WREN.',
        'It holds for a second. Then it does not. You start again.',
      ],
      hints: [
        'Dov’s bulletin asks for three things. You may need to look outside the workshop for two of them.',
        'The garden has given you something clear that sticks. Something thin that conducts is in Juno’s drawer, back in the Cryo Bay.',
        'Use the cracked coupler, the gold foil and the pepperstem resin.',
      ],
      success: [
        'Light pours through the glass and off down the wall, room after room after room.',
        '“Oh, that is much better,” says WREN. “I have a bridge. I have a bow. And I can hear somebody calling.”',
      ],
    },
    {
      id: 'signal',
      index: 4,
      location: 'listening',
      requires: ['splice'],
      name: 'The word in the ice',
      type: 'text',
      prompt: 'Six frames, six letters, over and over. What is the message?',
      label: 'Six-letter word',
      maxLength: 6,
      action: 'Read it to WREN',
      evidence: ['pulses', 'letter-grid', 'mirror-note'],
      wrong: [
        '“I do not think that is a word I would have used,” says WREN.',
        'The pulses go on ticking, patient as a tap.',
      ],
      hints: [
        'Turn each frame into a letter with the painted alphabet. Then think about what the ice does to a message.',
        'The frames spell E, L, D, A, R, C. Pell says that a reflection arrives with the last frame first.',
        'CRADLE.',
      ],
      success: [
        '“Cradle,” says WREN. And then, very quietly, “That is my own voice. It was me. I was calling for help, and the ice sent it back.”',
        'Shutters roll up across the bow. The hull is covered in small, living lights.',
      ],
    },
    {
      id: 'course',
      index: 5,
      location: 'bridge',
      requires: ['splice'],
      name: 'A course to Harbour',
      type: 'route',
      prompt: 'Plot a course from Perdita to the rescue station at Harbour. The numbers are the length of each jump.',
      start: 'perdita',
      end: 'harbour',
      nodes: [
        { id: 'perdita', label: 'Perdita', x: 40, y: 150 },
        { id: 'lamplighter', label: 'Lamplighter', x: 130, y: 60 },
        { id: 'ember', label: 'Ember Gate', x: 170, y: 190 },
        { id: 'nan', label: 'Old Nan', x: 260, y: 40 },
        { id: 'thistle', label: 'Thistle', x: 285, y: 145 },
        { id: 'sisters', label: 'Two Sisters', x: 380, y: 230 },
        { id: 'saltglass', label: 'Saltglass', x: 410, y: 95 },
        { id: 'harbour', label: 'Harbour', x: 540, y: 150 },
      ],
      edges: [
        ['perdita', 'lamplighter', 2],
        ['perdita', 'ember', 1],
        ['perdita', 'thistle', 4],
        ['lamplighter', 'thistle', 3],
        ['lamplighter', 'nan', 1],
        ['ember', 'thistle', 1],
        ['nan', 'thistle', 2],
        ['nan', 'saltglass', 3],
        ['thistle', 'saltglass', 2],
        ['thistle', 'sisters', 1],
        ['saltglass', 'harbour', 2],
        ['sisters', 'harbour', 4],
      ],
      action: 'Lay in the course',
      evidence: ['catalogue', 'sail-manual', 'rating-plate'],
      wrong: [
        'The chart runs your course forward, and a small paper-white Perdita stops dead halfway. It resets.',
        '“I would prefer not to be fetched,” says WREN.',
      ],
      hints: [
        'Two rules narrow this down: one is about the colour of stars and the other is about the length of jumps.',
        'Cross off both red stars, Ember Gate and Old Nan. Then cross off every jump of 4. Dov’s warranty card, in the workshop, explains why.',
        'Lamplighter, Thistle, Saltglass, Harbour.',
      ],
      success: [
        'A silver line runs out across the dark: blue star, gold star, blue star, home.',
        '“Three days,” says WREN, “and then hot showers. I am told that people like those.”',
      ],
    },
    {
      id: 'lullaby',
      index: 6,
      location: 'listening',
      requires: ['signal'],
      name: 'How to say it in lanterns',
      type: 'sequence',
      style: 'colours',
      prompt: 'The hull lamps can shine in six colours. Tell the young lanterns to come home, and that it is safe. Use four flashes.',
      options: colours,
      max: 4,
      action: 'Light the hull lamps',
      evidence: ['recordings', 'sketchbook-item', 'wren#cradle'],
      wrong: [
        'A ripple of confused colour runs along the hull. A few of the large ones turn their backs.',
        'The lanterns blink at one another. You suspect you have just said something about furniture.',
      ],
      hints: [
        'Compare recordings that share a colour, and look for the word that they also share. Then read Suri’s sketchbook for the grammar.',
        'Blue is “safe”, green is “home”, rose is “come” and gold is “young”. The order is who, do, where, feels.',
        'Gold, Rose, Green, Blue: young, come, home, safe.',
      ],
      success: [
        'Gold. Rose. Green. Blue. For a moment nothing moves.',
        'Then one very small light answers you, a little out of tune: gold, rose, green, blue. Then ten of them. Then all of them.',
        '“They understand,” says WREN. “They will go when we sing it to them properly. We should be ready to leave.”',
      ],
      clue: 'The lullaby is gold, rose, green, blue. The lanterns understand it and will go when it is sung to them as we leave.',
    },
    {
      id: 'departure',
      index: 7,
      location: 'bridge',
      requires: ['course', 'lullaby'],
      name: 'A gentle departure',
      type: 'sequence',
      prompt: 'Six steps, each done once. Put them in an order that is safe for the ship and kind to her passengers.',
      options: [
        { id: 'antenna', label: 'Fold in the antenna' },
        { id: 'lamps', label: 'Dim the hull lamps' },
        { id: 'sail', label: 'Open the sail' },
        { id: 'lullaby', label: 'Shine the lullaby' },
        { id: 'anchor', label: 'Release the anchor' },
        { id: 'thrusters', label: 'Warm the thrusters' },
      ],
      max: 6,
      action: 'Begin',
      evidence: ['wren#leaving', 'sketchbook-item', 'engine-notes'],
      wrong: [
        'WREN runs the sequence in simulation. “Somebody would be unhappy,” she reports. “Possibly the anchor.”',
        '“Not in that order,” says WREN. “They are only small.”',
      ],
      hints: [
        'The rules are in three places: WREN herself, Suri’s sketchbook, and the notes that Dov and Pell left in the workshop.',
        'The lanterns come first: lullaby, then lamps straight after. The thrusters come last. That leaves three steps in the middle.',
        'Shine the lullaby, dim the hull lamps, fold in the antenna, open the sail, release the anchor, warm the thrusters.',
      ],
      success: ['WREN takes a breath she does not need. “Beginning,” she says.'],
    },
  ],

  ending: {
    title: 'Under way',
    text: [
      'The colours roll down the hull, and then the lamps go dark. For the space of a held breath there is nothing. Then the lanterns lift, in ones and twos and hundreds, and pour away toward the ring like a tide of candles.',
      'The antenna folds. The sail opens, vast and silent. The anchor lets go. Perdita turns her face to a small blue star.',
      'Behind you, five pods chime. Someone yawns. Someone asks whether there is any chocolate left, and there is an awkward silence.',
      '“I should like to log the reason for the delay,” says WREN. You ask her what she will put. She thinks it over for a full three seconds, which for her is an age.',
      '“Children on board,” she says.',
    ],
  },
};
