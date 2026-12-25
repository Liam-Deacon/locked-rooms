// Scenario 3: the Midnight Meridian, a luxury sleeper train, 1934.
// Answers live in src/engine.wat. `evidence` lists every source a player needs
// for a puzzle; the tests check that each one is reachable in time.

const travellers = [
  { id: 'coralie', label: 'Mme Coralie Duval' },
  { id: 'livia', label: 'Contessa Livia Marchetti' },
  { id: 'roth', label: 'Professor Anselm Roth' },
  { id: 'theo', label: 'Mr Theo Blackwood' },
  { id: 'valcour', label: 'M. Valcour, the courier' },
];

const pad = (n) => String(n).padStart(2, '0');

export default {
  id: 'night-train',
  index: 2,
  title: 'The Midnight Meridian',
  setting: 'A sleeper train through the mountains, 1934',
  tagline: 'One stolen songbird, five charming travellers, and a junction coming up in the dark.',
  art: 'art/night-train.svg',
  artAlt: 'A lamp, tea and a pocket watch on an Art Deco train table, with mountains outside the rain-streaked window.',
  tone: 'A stylish caper with cocktails. No violence.',
  intro: [
    'The Midnight Meridian left Paris at four, in the last of the winter light, all brass and velvet. On board is the Nightingale, a mechanical songbird on its way to the Vienna Exhibition.',
    'Somewhere in the mountains the lights went out, only for a few minutes. When they came back the conductor was gone, the sleeping cars were locked, and you found a note under your glass.',
    '“They mean to send the train down the wrong line before dawn. Yours was the only booking I made myself, so you are the only passengers I trust. Begin with Lucien. Order the Meridian. B. Moreau, Conductor.”',
  ],
  goal: 'Find the conductor and the Nightingale, unmask the impostor, and set the junction before the train reaches it.',

  locations: [
    {
      id: 'bar',
      name: 'Bar Car “Le Zénith”',
      requires: [],
      description:
        'Black lacquer, mirrored shelves, and a brass sunburst over the bar. The bottles chime against each other at every bend.',
    },
    {
      id: 'salon',
      name: 'The Blue Salon',
      requires: ['cocktail'],
      description:
        'Midnight-blue velvet and a tiny stage. A wall clock with no key-hole hangs beside the piano, showing no particular time.',
    },
    {
      id: 'sleeping',
      name: 'The Sleeping Car',
      requires: ['cocktail'],
      description:
        'A corridor of walnut doors and shaded lamps. The carpet swallows every footstep, which has been convenient for somebody.',
    },
    {
      id: 'van',
      name: 'The Baggage Van',
      requires: ['cocktail'],
      description: 'Cold, loud and unvarnished. Five pieces of luggage sway together in a net like conspirators.',
    },
    {
      id: 'dining',
      name: 'The Dining Car',
      requires: ['clock'],
      description:
        'White cloths, folded swans, and a tall champagne cabinet. A narrow linen cupboard near the galley has a lettered lock.',
    },
    {
      id: 'desk',
      name: 'The Signal Desk',
      requires: ['impostor'],
      description:
        'A cramped cabin behind the engine. Seven polished levers command the junction ahead by wireless, the pride of the line and the terror of its accountants.',
    },
  ],

  items: {
    'blue-glass': {
      name: 'Curve of blue glass',
      description: 'The smooth base of a broken curaçao bottle. Everything looks like midnight through it.',
    },
    'opera-glasses': {
      name: 'Opera glasses',
      description: 'Mother-of-pearl. They bring distant things nearer, including people who would rather you did not.',
    },
    matchbook: {
      name: 'Matchbook from Le Zénith',
      description: 'Black and gold, with one match left.',
    },
    'winding-key': {
      name: 'Silver winding key',
      description: 'Shaped like a small feather. It was tucked under the velvet in the courier’s trunk.',
    },
    lantern: {
      name: 'Conductor’s lantern',
      description: 'A good bright signal lamp with a slot for a coloured glass. The glass is missing.',
    },
    plan: {
      name: 'Carriage plan',
      description: 'A plan of the train, printed all over with dense blue hatching. There may be something in red underneath it.',
    },
    nightingale: {
      name: 'The Nightingale',
      description: 'Silver feathers, jointed wings, and an expression of great patience.',
    },
    'desk-key': {
      name: 'Key to the Signal Desk',
      description: 'It was in the Professor’s watch pocket, where a horologist would keep a better watch.',
    },
  },

  objects: [
    // ---- Bar car ----
    {
      id: 'lucien',
      location: 'bar',
      kind: 'person',
      name: 'Lucien, the barman',
      summary: 'Polishing a glass that was already clean',
      greeting: [
        '“Good evening. If you want a drink, I pour it. If you want the Meridian, you pour it, and I watch.”',
        'He glances at the locked door to the sleeping cars, and then, meaningfully, at you.',
      ],
      topics: [
        {
          id: 'meridian',
          q: 'What is in a Meridian?',
          a: [
            '“Four liqueurs in four bands, the four colours of the company’s crest. Nothing else. The heaviest goes in first and the lightest goes in last, so that each floats on the one before.”',
            '“If they mix, it is not a Meridian. It is a puddle.”',
          ],
          clue: 'A Meridian has four bands, in the four colours of the company crest. Pour the heaviest first and the lightest last.',
        },
        {
          id: 'weights',
          q: 'Which liqueurs are the heaviest?',
          a: [
            '“Syrup of grenadine sinks through everything. Curaçao will float on crème de cacao, though people never believe me. Cream floats on curaçao.”',
            '“And cognac floats on all of them, like a duke.”',
          ],
          clue: 'Grenadine sinks through everything. Curaçao floats on cacao. Cream floats on curaçao. Cognac floats on all of them.',
        },
        {
          id: 'moreau',
          q: 'Where is the conductor?',
          a: [
            '“Moreau? He walked through here before the lights went out, looking for somebody. He had that face he wears when a ticket is the wrong colour.”',
            '“The night steward will open the sleeping cars if I send her a perfect Meridian. It is our little signal that all is well.”',
          ],
        },
      ],
    },
    {
      id: 'crest',
      location: 'bar',
      kind: 'observe',
      name: 'The company crest',
      summary: 'Enamel, set into the front of the bar',
      body: [
        'A compass star above a shield of four bars. From the top they are gold, red, blue and brown.',
        'The motto underneath reads “In good order, and on time”.',
      ],
      clue: 'The crest’s four colours are gold, red, blue and brown. They are not necessarily in pouring order.',
    },
    {
      id: 'bottles',
      location: 'bar',
      kind: 'document',
      name: 'The liqueur shelf',
      summary: 'Six bottles, lit from behind',
      body: [
        {
          list: [
            'Chartreuse: green',
            'Cognac: gold',
            'Cream: white',
            'Crème de cacao: brown',
            'Curaçao: blue',
            'Grenadine: red',
          ],
        },
      ],
      clue: 'Colours: chartreuse green, cognac gold, cream white, cacao brown, curaçao blue, grenadine red.',
    },
    {
      id: 'glass-item',
      location: 'bar',
      kind: 'item',
      name: 'A broken curaçao bottle',
      summary: 'Swept into a tray behind the bar',
      requires: ['cocktail'],
      body: ['It fell when the lights went out. The thick blue base has come away clean and smooth. Lucien shrugs. “Take it. A souvenir.”'],
      item: 'blue-glass',
    },
    {
      id: 'match-item',
      location: 'bar',
      kind: 'item',
      name: 'A matchbook',
      summary: 'On the bar, beside your glass',
      body: ['Le Zénith, in gold on black. There is one match left. You pocket it.'],
      item: 'matchbook',
    },

    // ---- Salon ----
    {
      id: 'coralie',
      location: 'salon',
      kind: 'person',
      name: 'Mme Coralie Duval',
      summary: 'Singer, in silver sequins, resting her feet on a drum',
      greeting: ['“Darling, I was magnificent for one and a half songs.”'],
      topics: [
        {
          id: 'lights',
          q: 'When did the lights go out?',
          a: [
            '“Exactly halfway through my second song. I know, because I had just taken the big breath. I finished it in the dark, naturally.”',
          ],
          clue: 'The lights went out exactly halfway through Mme Duval’s second song.',
        },
        {
          id: 'luggage',
          q: 'Which piece of luggage is yours?',
          a: [
            '“The one shaped like something I cannot play. It has seen more stages than I have. Songs and gloves, darling. It carries songs and gloves.”',
          ],
          clue: 'Mme Duval’s case is shaped like an instrument she cannot play. It holds songs and gloves.',
        },
      ],
    },
    {
      id: 'song-programme',
      location: 'salon',
      kind: 'document',
      name: 'Tonight’s programme',
      summary: 'Silver ink on blue card',
      body: [
        { heading: 'Mme Duval sings' },
        {
          list: [
            'First song at ten minutes past ten',
            'Every song lasts eight minutes',
            'Two minutes’ rest between songs',
            'Hours are those of Paris, where Madame’s heart remains',
          ],
        },
      ],
      clue: 'First song at 10.10. Each lasts 8 minutes, with 2 minutes between songs. The programme uses Paris time.',
    },
    {
      id: 'clock-card',
      location: 'salon',
      kind: 'document',
      name: 'Card below the wall clock',
      summary: 'From the conductor, in green ink',
      body: [
        { quote: 'This clock opens for whoever can tell me when the lights went out. In RAILWAY time, please. The railway keeps Vienna’s hour, which is one hour later than Paris. B.M.' },
      ],
      clue: 'Set the salon clock to the moment the lights went out, in railway time. Railway time is one hour later than Paris time.',
    },
    {
      id: 'timetable',
      location: 'salon',
      kind: 'document',
      name: 'Working timetable',
      summary: 'Railway time throughout, by order',
      body: [
        {
          table: {
            caption: 'Night section',
            head: ['Place', 'Railway time'],
            rows: [
              ['Frontier halt', '21.40'],
              ['Col de Vair tunnel, enter', '23.22'],
              ['Col de Vair tunnel, leave', '23.29'],
              ['Meridian Junction', '04.15'],
            ],
          },
        },
      ],
      clue: 'In railway time, the train was in the Col de Vair tunnel from 23.22 to 23.29.',
    },
    {
      id: 'poster',
      location: 'salon',
      kind: 'observe',
      name: 'Exhibition poster',
      summary: 'The Nightingale, in five colours of ink',
      body: [
        'The famous mechanical songbird sits on a perch. In the poster, as you face it, her head is turned to the left and the wing on the right is raised. Her tail dips low, as if she were balancing on a breath.',
        'Her perch is set with a stone, but the printer has made it plain black.',
      ],
      clue: 'In the poster, as you face it: the Nightingale’s head turns left, the wing on the right is raised, and her tail is low.',
    },
    {
      id: 'opera-item',
      location: 'salon',
      kind: 'item',
      name: 'A pair of opera glasses',
      summary: 'Left on a velvet seat',
      body: ['Nobody claims them. You take them, for the look of the thing.'],
      item: 'opera-glasses',
    },

    // ---- Sleeping car ----
    {
      id: 'ines',
      location: 'sleeping',
      kind: 'person',
      name: 'Inès Caron, night steward',
      summary: 'Holding your perfect Meridian up to the lamp',
      greeting: ['“Lucien’s work? No. Yours? Then I may speak plainly. The conductor is missing, and I do not think that he is lost.”'],
      topics: [
        {
          id: 'courier',
          q: 'Who was guarding the Nightingale?',
          a: [
            '“A Monsieur Valcour, from the Exhibition. His berth is empty and his bed has not been touched. I do not believe he ever boarded, although his trunk did.”',
          ],
          clue: 'The courier, M. Valcour, seems never to have boarded, although his trunk did.',
        },
        {
          id: 'dark',
          q: 'What did you see when the lights went out?',
          a: [
            '“Nothing, which is the point. But I heard someone in the corridor say the time out loud, very precisely, to seem respectable.”',
          ],
        },
        {
          id: 'stars',
          q: 'What do the stars on the dinner menu mean?',
          requires: ['clock'],
          a: [
            '“People think they are for quality. No! Moreau draws them himself when he wants to leave the staff a message. One star, first letter. Two stars, second letter. And so on.”',
            '“You must read the dishes in the order they are served, though. The menu is only printed to look pretty.”',
          ],
          clue: 'Stars on the menu count letters: one star means the first letter of the dish, two stars the second, and so on. Read dishes in serving order.',
        },
      ],
    },
    {
      id: 'livia',
      location: 'sleeping',
      kind: 'person',
      name: 'Contessa Livia Marchetti',
      summary: 'Playing patience, and cheating',
      greeting: ['“Sit. If you are thieves, you are very badly dressed for it, and I shall enjoy that.”'],
      topics: [
        {
          id: 'luggage',
          q: 'Which piece of luggage is yours?',
          a: [
            '“The ugly one. I never travel with anything worth stealing on the outside. Everything I own is packed in lavender. It discourages moths and ambassadors.”',
          ],
          clue: 'The Contessa’s luggage is ugly, and packed with lavender.',
        },
        {
          id: 'bird',
          q: 'What do you know about the Nightingale?',
          a: [
            '“My great-uncle made her. He had three daughters and gave each a stone. Ruby for the eldest, who shouted. Opal for the second, who sulked. Jade for the youngest, who sang.”',
            '“He set the bird’s perch with all three stones, but naturally she only wakes for one of them.”',
          ],
          clue: 'The Nightingale’s maker gave his daughters ruby (she shouted), opal (she sulked) and jade (she sang). The bird wakes for only one stone.',
        },
      ],
    },
    {
      id: 'roth',
      location: 'sleeping',
      kind: 'person',
      name: 'Professor Anselm Roth',
      summary: 'Horologist, by his own account, consulting a handsome watch',
      greeting: ['“Time is my profession. I am never wrong about it. Please be brief.”'],
      topics: [
        {
          id: 'lights',
          q: 'When did the lights go out?',
          a: [
            '“At 10.24, precisely. I had my watch in my hand. I set it to railway time myself, at the frontier, as any professional would.”',
          ],
          clue: 'Professor Roth says he set his watch to railway time at the frontier, and that the lights went out at 10.24.',
        },
        {
          id: 'luggage',
          q: 'Which piece of luggage is yours?',
          a: [
            '“The crocodile. It is extremely heavy. It is full of precision instruments, and precision is heavy.”',
          ],
          clue: 'Professor Roth says that his crocodile case is extremely heavy and full of instruments.',
        },
      ],
    },
    {
      id: 'theo',
      location: 'sleeping',
      kind: 'person',
      name: 'Mr Theo Blackwood',
      summary: 'Commercial traveller, with a card already in his hand',
      greeting: ['“Blackwood’s Bulbs. Brighter evenings, guaranteed. I’d like it known that the blackout was nothing to do with my product.”'],
      topics: [
        {
          id: 'luggage',
          q: 'Which piece of luggage is yours?',
          a: [
            '“The round one. My samples are glass, you see, so they have to travel the right way up. My wife’s hatbox was just the size. Don’t shake it.”',
          ],
          clue: 'Mr Blackwood carries glass samples in a round box that must stay the right way up.',
        },
        {
          id: 'lights',
          q: 'When did the lights go out?',
          a: [
            '“In the tunnel. My watch stopped at Dijon, so don’t ask me the hour. I never claimed to be good with clocks.”',
          ],
          clue: 'Mr Blackwood says that the lights went out while the train was in the tunnel. His watch had stopped earlier.',
        },
      ],
    },

    // ---- Baggage van ----
    {
      id: 'luggage-net',
      location: 'van',
      kind: 'observe',
      name: 'Five pieces of luggage',
      summary: 'All of the name tags have been torn off',
      body: [
        {
          table: {
            caption: 'In the net',
            head: ['Piece', 'You notice'],
            rows: [
              ['Violin case', 'Far too light for a violin. Something papery slides about inside.'],
              ['Carpet bag', 'Hideous. It smells of lavender.'],
              ['Striped hatbox', 'Stencilled THIS WAY UP. It tinkles.'],
              ['Crocodile case', 'Brand new. You can lift it with one finger.'],
              ['Steel-cornered trunk', 'Stencilled VIENNA EXHIBITION. It has a velvet lining.'],
            ],
          },
        },
      ],
      clue: 'Violin case: light and papery. Carpet bag: ugly, lavender. Hatbox: tinkles. Crocodile case: new and nearly weightless. Steel-cornered trunk: Vienna Exhibition.',
    },
    {
      id: 'van-ledger',
      location: 'van',
      kind: 'document',
      name: 'Baggage ledger',
      summary: 'Weights only; the page of names has been removed',
      body: [
        {
          table: {
            caption: 'Weighed at Paris',
            head: ['Piece', 'Weight', 'Remarks'],
            rows: [
              ['Carpet bag', '14 kg', 'Owner tipped well'],
              ['Crocodile case', '2 kg', 'As good as empty. Price ticket still on.'],
              ['Hatbox', '5 kg', 'Glass'],
              ['Trunk', '31 kg', 'Owner sent it ahead by van'],
              ['Violin case', '3 kg', 'Not a violin'],
            ],
          },
        },
      ],
      clue: 'The crocodile case weighed 2 kg at Paris: as good as empty, with the price ticket still on it.',
    },
    {
      id: 'printer-letter',
      location: 'van',
      kind: 'document',
      name: 'Letter from the poster’s printer',
      summary: 'Found under the velvet of the trunk',
      requires: ['luggage'],
      body: [
        { quote: 'To M. Valcour. With our deepest apologies: our artist drew directly on to the stone and forgot that printing reverses the picture. The bird on the poster is therefore a mirror image of the real one, left for right. We trust that nobody will notice.' },
      ],
      clue: 'The Nightingale poster was printed as a mirror image. Left and right are the wrong way round.',
    },

    // ---- Dining car ----
    {
      id: 'dinner-menu',
      location: 'dining',
      kind: 'document',
      name: 'Tonight’s menu',
      summary: 'Beautifully lettered, with small gold stars',
      body: [
        {
          table: {
            caption: 'Dîner',
            head: ['Dish', 'Stars'],
            rows: [
              ['Cheese soufflé', '★ ★ ★'],
              ['Endive salad', '★ ★'],
              ['Lobster bisque', '★'],
              ['Mint parfait', '★ ★ ★'],
              ['Petits pois', '★ ★ ★ ★'],
            ],
          },
        },
      ],
      clue: 'Menu stars: Cheese soufflé 3, Endive salad 2, Lobster bisque 1, Mint parfait 3, Petits pois 4.',
    },
    {
      id: 'galley-slip',
      location: 'dining',
      kind: 'document',
      name: 'Chef’s serving slip',
      summary: 'Spiked on a nail by the galley door',
      body: [
        { quote: 'Tonight, in this order and no other: the bisque; then the peas, alone, because they deserve it; then the salad; then the soufflé, AT A RUN; then the parfait.' },
      ],
      clue: 'Serving order: bisque, peas (petits pois), salad, soufflé, parfait.',
    },
    {
      id: 'cupboard-plate',
      location: 'dining',
      kind: 'observe',
      name: 'The linen cupboard door',
      summary: 'Someone is knocking from the inside, in a dignified way',
      body: [
        'The lock is a row of five letter-wheels. The steward’s label says that the word is changed every night and hidden “in the usual place, at dinner”.',
        '“Take your time,” calls a muffled voice. “I have a great many pillowcases.”',
      ],
      clue: 'The cupboard opens to a five-letter word that is hidden “in the usual place, at dinner”.',
    },
    {
      id: 'moreau',
      location: 'dining',
      kind: 'person',
      name: 'Bastien Moreau, the conductor',
      summary: 'Creased, unharmed and furious',
      requires: ['menu'],
      greeting: ['“Locked in with the napkins! Eleven years on this line!” He straightens his cap. “Thank you. Now, quickly.”'],
      topics: [
        {
          id: 'who',
          q: 'Who locked you in?',
          a: [
            '“It was dark. I saw nobody. But I smelled new leather, and I heard a gentleman’s voice say, ‘My apologies, conductor.’ A polite villain is the worst sort.”',
            '“One of our four passengers is not who they claim to be. When you find the lie, look for a second one beside it.”',
          ],
          clue: 'Moreau was shut in by a polite gentleman who smelled of new leather. One passenger is an impostor and has told more than one lie.',
        },
        {
          id: 'hidden',
          q: 'Where is the Nightingale?',
          a: [
            '“Safe. I moved her before the tunnel, because I had a bad feeling, and I marked the place on the carriage plan in red. Then I had the plan overprinted in blue so that no one could read it.”',
            '“Unfortunately, no one can read it.”',
          ],
          clue: 'Moreau marked the Nightingale’s hiding place on the plan in red, under a layer of blue printing.',
        },
        {
          id: 'valcour',
          q: 'What happened to M. Valcour?',
          a: [
            '“He is in Paris, poor man, and very angry. See for yourself.” He shows you a telegram.',
            { quote: 'RECEIVED YOUR WIRE CHANGING DEPARTURE TO FIVE STOP ARRIVED TO FIND TRAIN GONE SINCE FOUR STOP WHO SENT IT STOP VALCOUR' },
            '“I sent no such wire,” says Moreau.',
          ],
          clue: 'Valcour missed the train because a false telegram told him it left an hour later than it did.',
        },
      ],
    },
    {
      id: 'handbook',
      location: 'dining',
      kind: 'document',
      name: 'Conductor’s handbook, section 12',
      summary: 'It fell out of the cupboard with him',
      requires: ['menu'],
      body: [
        { quote: 'On reading overprinted plans. Coloured light swallows ink of its own colour: under red light, red ink vanishes. It also turns other inks dark. To read what lies beneath, use a bright lamp and a glass of the SAME colour as the ink you wish to be rid of.' },
      ],
      clue: 'Coloured light hides ink of the same colour and darkens other inks. Use a lamp and a glass that matches the ink you want to hide.',
    },

    // ---- Signal desk ----
    {
      id: 'orders',
      location: 'desk',
      kind: 'document',
      name: 'Two telegraphed orders',
      summary: 'They cannot both be right',
      body: [
        {
          table: {
            caption: 'All times are railway time',
            head: ['', 'Order one', 'Order two'],
            rows: [
              ['Route', 'By the Quarry line', 'By the Viaduct line'],
              ['Sent', '23.50', '22.55'],
              ['Received', '23.10', '23.02'],
              ['Signed', 'Control', 'Control'],
            ],
          },
        },
        'One of these was typed on this very train, by someone in a hurry.',
      ],
      clue: 'Order one: Quarry line, sent 23.50 and received 23.10. Order two: Viaduct line, sent 22.55 and received 23.02. One is a forgery.',
    },
    {
      id: 'points-book',
      location: 'desk',
      kind: 'document',
      name: 'Lever book: points and gate',
      summary: 'Chained to the desk',
      body: [
        {
          list: [
            'NORTH POINTS lie toward the Quarry when normal. Pull to turn them toward the Viaduct.',
            'MILL POINTS lie toward the Viaduct when normal. Pull to turn them toward the Quarry.',
            'CROSSING GATE stands closed across the road when normal, as it must for any train. Pull only to let the road traffic through.',
          ],
        },
      ],
      clue: 'North Points: normal is Quarry, pulled is Viaduct. Mill Points: normal is Viaduct, pulled is Quarry. Crossing gate: normal is closed to the road, as it must be for a train.',
    },
    {
      id: 'signals-book',
      location: 'desk',
      kind: 'document',
      name: 'Lever book: locks and signals',
      summary: 'The page after, with a coffee ring',
      body: [
        {
          list: [
            'POINTS LOCK must be pulled before the Home signal will move.',
            'HOME SIGNAL: pull it to call the train forward on to the line you have chosen.',
            'DISTANT SIGNAL repeats the Home signal for the driver. The two are always set alike.',
            'SIDING SIGNAL must never be pulled while the Home signal is pulled.',
          ],
        },
      ],
      clue: 'Points lock must be pulled for the Home signal. Pull Home to call the train on. Distant matches Home. Siding must never be pulled together with Home.',
    },
  ],

  puzzles: [
    {
      id: 'cocktail',
      index: 0,
      location: 'bar',
      requires: [],
      name: 'The perfect Meridian',
      type: 'sequence',
      style: 'pour',
      prompt: 'Lucien slides you a tall, narrow glass and a long spoon. Pour the four bands, first to last.',
      options: [
        { id: 'chartreuse', label: 'Chartreuse' },
        { id: 'cognac', label: 'Cognac' },
        { id: 'cream', label: 'Cream' },
        { id: 'cacao', label: 'Crème de cacao' },
        { id: 'curacao', label: 'Curaçao' },
        { id: 'grenadine', label: 'Grenadine' },
      ],
      max: 4,
      action: 'Serve it',
      evidence: ['lucien#meridian', 'lucien#weights', 'crest', 'bottles'],
      wrong: [
        'Lucien watches the bands slide into each other. “A puddle,” he says, not unkindly, and gives you a clean glass.',
        'It is certainly a drink. It is not a Meridian.',
      ],
      hints: [
        'Two questions: which four, and in what order? The crest on the bar answers the first and Lucien answers the second.',
        'The crest has gold, red, blue and brown, so leave out the white and the green. Grenadine is heaviest and cognac is lightest.',
        'Pour grenadine, crème de cacao, curaçao, cognac.',
      ],
      success: [
        'Red, brown, blue, gold, each as sharp as a ribbon. Lucien puts down his cloth.',
        'He sends the glass along the train on a silver tray. A minute later, three doors unlock, one after another.',
      ],
    },
    {
      id: 'luggage',
      index: 1,
      location: 'van',
      requires: ['cocktail'],
      name: 'Whose is whose?',
      type: 'assign',
      unique: true,
      partial: 'tags are right',
      prompt: 'Write a new tag for each piece of luggage. The net will only release a piece to its owner’s name.',
      rows: [
        { id: 'violin', label: 'Violin case' },
        { id: 'carpet', label: 'Carpet bag' },
        { id: 'hatbox', label: 'Striped hatbox' },
        { id: 'crocodile', label: 'Crocodile case' },
        { id: 'trunk', label: 'Steel-cornered trunk' },
      ],
      options: travellers,
      action: 'Tie on the tags',
      evidence: ['luggage-net', 'coralie#luggage', 'livia#luggage', 'theo#luggage', 'roth#luggage', 'ines#courier'],
      wrong: [
        'The net tightens with a disapproving creak. Somebody would be opening the wrong pyjamas.',
        'Not yet. At least one of these people would be very surprised at breakfast.',
      ],
      hints: [
        'Ask all four passengers about their luggage. One is in the Blue Salon and three are in the Sleeping Car. Then look closely at what is in the net.',
        'Lavender, tinkling glass, songs and gloves, and crocodile each point to one person. The piece left over belongs to somebody who never boarded.',
        'Violin case: Mme Duval. Carpet bag: the Contessa. Hatbox: Mr Blackwood. Crocodile case: Professor Roth. Trunk: M. Valcour.',
      ],
      success: [
        'The net drops. The courier’s trunk opens on a bird-shaped hollow in the velvet, and it is empty.',
        'Under the lining you find a silver winding key and a letter. As you shift the crocodile case, you nearly throw it through the roof. It weighs almost nothing.',
      ],
      grants: ['winding-key'],
    },
    {
      id: 'clock',
      index: 2,
      location: 'salon',
      requires: ['cocktail'],
      name: 'When the lights went out',
      type: 'dials',
      style: 'clock',
      prompt: 'Set the hands of the salon clock to the moment of the blackout, as the conductor asked for it.',
      rows: [
        {
          id: 'hour',
          label: 'Hour hand',
          options: Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: String(i + 1) })),
        },
        {
          id: 'minute',
          label: 'Minute hand',
          options: Array.from({ length: 30 }, (_, i) => ({ id: pad(i * 2), label: pad(i * 2) })),
        },
      ],
      action: 'Press the glass',
      evidence: ['coralie#lights', 'song-programme', 'clock-card', 'timetable'],
      wrong: [
        'The clock ticks once, sceptically, and the hands swing back.',
        'Nothing opens. According to the clock, the lights were perfectly fine then.',
      ],
      hints: [
        'Work out when Mme Duval’s second song began, then find its halfway point. Then check whose time you are using.',
        'The second song ran from 10.20 to 10.28, Paris time. Railway time is an hour later. You can check your answer against the tunnel in the timetable.',
        'Halfway is 10.24 in Paris, so set the clock to 11.24.',
      ],
      success: [
        'The clock gives a pleased chime and its face swings open like a porthole. The Dining Car key hangs inside.',
        'You write the time in your notebook: 23.24, railway time, in the middle of the tunnel. Somebody gave you a different number.',
      ],
      clue: 'The lights went out at 23.24 railway time, which was 10.24 in Paris.',
    },
    {
      id: 'menu',
      index: 3,
      location: 'dining',
      requires: ['clock'],
      name: 'The linen cupboard',
      type: 'text',
      prompt: 'Five letter-wheels, and a patient knocking from within.',
      label: 'Five-letter word',
      maxLength: 5,
      action: 'Try the handle',
      evidence: ['dinner-menu', 'galley-slip', 'ines#stars', 'cupboard-plate'],
      wrong: [
        '“No,” says the muffled voice, “but I admire the thought.”',
        'The wheels stay locked. A pillowcase is pushed slowly under the door, like a flag of truce.',
      ],
      hints: [
        'The conductor leaves messages on the menu. Inès, in the Sleeping Car, knows how to read the stars.',
        'Count along each dish’s name by its number of stars to get one letter. Then put the letters in the order the chef serves them.',
        'LINEN. The conductor admits that it was not his best work.',
      ],
      success: [
        'LINEN. The door bursts open and Bastien Moreau steps out with a pillowcase over one shoulder.',
        'He presses two things on you: his signal lantern, and a plan of the train so heavily printed that it is almost solid blue.',
      ],
      grants: ['lantern', 'plan'],
    },
    {
      id: 'lantern',
      index: 4,
      location: 'dining',
      requires: ['menu'],
      name: 'The unreadable plan',
      type: 'combine',
      prompt: 'There is something in red beneath all that blue. Choose what you will use to read it.',
      action: 'Look again',
      evidence: ['moreau#hidden', 'handbook', 'glass-item'],
      wrong: [
        'You squint. The plan remains a small blue snowstorm.',
        'Moreau peers over your shoulder. “I see a train,” he offers. “But I knew that.”',
      ],
      hints: [
        'The conductor’s handbook explains how coloured light treats coloured ink. Which ink do you want to disappear?',
        'You need blue light. Moreau’s lantern is missing its glass, and something blue was broken in the Bar Car.',
        'Use the carriage plan, the conductor’s lantern and the curve of blue glass.',
      ],
      success: [
        'Under the blue light the hatching melts away and a red cross stands out as dark as ink. It is here, in this very car: behind the champagne cabinet.',
        'The panel slides back. The Nightingale looks out at you, silent, silver, and slightly dusty.',
      ],
      grants: ['nightingale'],
    },
    {
      id: 'nightingale',
      index: 5,
      location: 'dining',
      requires: ['luggage', 'lantern'],
      name: 'Waking the Nightingale',
      type: 'dials',
      partial: 'settings feel right',
      prompt: 'The silver key fits, but it will not turn until she is posed as her maker intended. Left and right are as you face her.',
      rows: [
        {
          id: 'head',
          label: 'Her head turns',
          offset: -1,
          options: [
            { id: 'left', label: 'to the left' },
            { id: 'forward', label: 'straight ahead' },
            { id: 'right', label: 'to the right' },
          ],
        },
        {
          id: 'wing',
          label: 'Raised wing',
          offset: -1,
          options: [
            { id: 'left', label: 'the one on the left' },
            { id: 'both', label: 'both of them' },
            { id: 'right', label: 'the one on the right' },
          ],
        },
        {
          id: 'tail',
          label: 'Her tail is',
          options: [
            { id: 'high', label: 'high' },
            { id: 'level', label: 'level' },
            { id: 'low', label: 'low' },
          ],
        },
        {
          id: 'stone',
          label: 'Stone turned to the key',
          options: [
            { id: 'jade', label: 'Jade' },
            { id: 'opal', label: 'Opal' },
            { id: 'ruby', label: 'Ruby' },
          ],
        },
      ],
      action: 'Turn the silver key',
      evidence: ['poster', 'printer-letter', 'livia#bird'],
      wrong: [
        'The key stops against something soft and definite. She is not ready.',
        'A single flat note, like a door in another house. Then nothing.',
      ],
      hints: [
        'The poster in the Blue Salon shows her pose, but somebody has written to apologise for it. The Contessa knows about the stones.',
        'The printer’s letter, in the Baggage Van, says the poster is a mirror image, so swap left and right. The tail is unaffected. Then choose the daughter who sang.',
        'Head to the right, left wing raised, tail low, jade.',
      ],
      success: [
        'She sings. It is a small, clear, impossible sound, and every door along the corridor opens to hear it.',
        'All four passengers gather in the Sleeping Car. Three of them look delighted. One of them looks at the door.',
      ],
    },
    {
      id: 'impostor',
      index: 6,
      location: 'sleeping',
      requires: ['nightingale'],
      name: 'A polite villain',
      type: 'assign',
      partial: 'parts of your case hold up',
      prompt: 'Everyone is listening. Name the impostor and lay out your evidence.',
      rows: [
        {
          id: 'who',
          label: 'The impostor is',
          options: [
            ...travellers.filter((t) => t.id !== 'valcour'),
            { id: 'ines', label: 'Inès Caron' },
          ],
        },
        {
          id: 'first',
          label: 'The first lie was about',
          options: [
            { id: 'song', label: 'how much of the second song was sung' },
            { id: 'watch', label: 'a watch supposedly set to railway time' },
            { id: 'tunnel', label: 'being in the tunnel when the lights failed' },
            { id: 'uncle', label: 'a great-uncle who made songbirds' },
          ],
        },
        {
          id: 'second',
          label: 'The second lie was about',
          options: [
            { id: 'lavender', label: 'a bag packed with lavender' },
            { id: 'crocodile', label: 'a “heavy” crocodile case' },
            { id: 'violin', label: 'a violin case without a violin' },
            { id: 'glass', label: 'a hatbox full of glass' },
          ],
        },
        {
          id: 'courier',
          label: 'The courier was kept away by',
          options: [
            { id: 'ticket', label: 'a stolen ticket' },
            { id: 'cocktail', label: 'a strong cocktail' },
            { id: 'telegram', label: 'a telegram giving the wrong departure time' },
            { id: 'platform', label: 'a switched platform sign' },
          ],
        },
      ],
      action: 'Make your case',
      evidence: ['roth#lights', 'roth#luggage', 'van-ledger', 'moreau#valcour', 'moreau#who', 'clock-card'],
      wrong: [
        'There is a silence, and then a very small cough. Your case has a hole in it.',
        'The Contessa lowers her cards. “I have heard better from ambassadors,” she says.',
      ],
      hints: [
        'Compare what each passenger told you with what the clock, the ledger and the luggage told you.',
        'The blackout was at 11.24 railway time. Somebody swore that their watch was on railway time, and yet gave you a time an hour earlier. The same person described their luggage wrongly too.',
        'Professor Roth. He lied about his watch and about his crocodile case, and a false telegram kept the courier away.',
      ],
      success: [
        '“A horologist,” you say, “with a watch an hour slow.” The Professor regards it sadly, and then he bows.',
        '“It was a rented beard, too,” he admits. He hands over a small key and offers no trouble at all. The Contessa deals him in, so that she can keep an eye on him.',
        'The key opens the Signal Desk. The junction is close, and the levers have been tampered with.',
      ],
      grants: ['desk-key'],
    },
    {
      id: 'levers',
      index: 7,
      location: 'desk',
      requires: ['impostor'],
      name: 'Meridian Junction',
      type: 'toggle',
      partial: 'levers are set correctly',
      prompt: 'Seven levers. Decide which order is genuine, and then set the road for it and call the train forward.',
      rows: [
        { id: 'north', label: 'North points' },
        { id: 'mill', label: 'Mill points' },
        { id: 'lock', label: 'Points lock' },
        { id: 'home', label: 'Home signal' },
        { id: 'distant', label: 'Distant signal' },
        { id: 'siding', label: 'Siding signal' },
        { id: 'gate', label: 'Crossing gate' },
      ],
      off: 'Normal',
      on: 'Pulled',
      action: 'Send to the junction',
      evidence: ['orders', 'points-book', 'signals-book'],
      wrong: [
        'A red lamp glows on the desk. The junction has refused your setting. There is still time.',
        'The levers spring back with a clatter. Moreau says something soothing in French.',
      ],
      hints: [
        'An order cannot be received before it is sent. Once you know which one is false, you know which line to choose.',
        'Order one is the forgery, so you want the Viaduct. Set both points toward it, keep the gate closed to the road, and then work through the signals in the lever book.',
        'Pull North points, Points lock, Home signal and Distant signal. Leave Mill points, Siding signal and Crossing gate at normal.',
      ],
      success: ['Four levers thump home. Far ahead in the dark, one after another, the lamps turn green.'],
    },
  ],

  ending: {
    title: 'The Viaduct line',
    text: [
      'The Midnight Meridian leans into the junction, thinks about it, and goes left. The quarry road slides away into the trees, along with a disappointed lorry and two men in very good hats.',
      'Then the mountains open. The train runs out on to the viaduct in the first pink light, a hundred metres above the river, and for a moment there is nothing beneath the windows but morning.',
      'Mme Duval sings the second half of her second song. The Nightingale joins in, half a beat behind, like an old friend. Mr Blackwood weeps openly and gives everyone a light bulb.',
      'Lucien sets two tall glasses in front of you: red, brown, blue, gold. “On the house,” he says. “In good order, and on time.”',
    ],
  },
};
