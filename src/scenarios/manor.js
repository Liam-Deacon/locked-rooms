// Scenario 1: Thornleigh Hall, midsummer 1926.
// Answers live in src/engine.wat. `evidence` lists every source a player needs
// for a puzzle; the tests check that each one is reachable in time.

const people = {
  honoria: 'Lady Honoria',
  edmund: 'Lord Edmund',
  cecily: 'Miss Cecily',
  julian: 'Mr Fairfax',
  odette: 'Miss Lark',
  colonel: 'Colonel Pym',
};

const signs = [
  ['aries', 'Aries'],
  ['taurus', 'Taurus'],
  ['cancer', 'Cancer'],
  ['leo', 'Leo'],
  ['virgo', 'Virgo'],
  ['libra', 'Libra'],
  ['capricorn', 'Capricorn'],
  ['aquarius', 'Aquarius'],
  ['pisces', 'Pisces'],
].map(([id, label]) => ({ id, label }));

export default {
  id: 'manor',
  index: 0,
  title: 'The Thornleigh Star',
  setting: 'A country house, midsummer 1926',
  tagline: 'The diamonds are missing, the doors are locked, and everyone is being terribly polite.',
  art: 'art/manor.svg',
  artAlt: 'An envelope on a country-house writing desk beside a glowing fire and a rainy window.',
  tone: 'Period drama, secrets and good manners. Nobody is harmed.',
  intro: [
    'It is midsummer night, 1926. You came to Thornleigh Hall for dinner, dancing and a glimpse of the Thornleigh Star, a diamond collar last worn before the War.',
    'At half past seven the Star was in its case. By eight o’clock it was not. The Dowager Countess has locked the front doors, forbidden the word “police”, and announced that nobody will leave until somebody tells her the truth.',
    'She was looking at you when she said it.',
  ],
  goal: 'Find the Star, work out who took it and why, and be ready to say so before midnight.',

  locations: [
    {
      id: 'hall',
      name: 'The Great Hall',
      requires: [],
      description:
        'Black and white marble, a cold fireplace, and three centuries of Vanes looking down from the walls. Somewhere above you a door closes very quietly.',
    },
    {
      id: 'passage',
      name: 'The Servants’ Passage',
      requires: [],
      description:
        'Behind the green baize door the house drops its manners. There is a smell of starch and silver polish, and a long board of brass bells.',
    },
    {
      id: 'dining',
      name: 'The Dining Room',
      requires: ['bells'],
      description:
        'The candles have burned to stubs. One long side of the table faces the windows and the other has its back to the fire. The company has regrouped here to be suspicious in comfort.',
    },
    {
      id: 'music',
      name: 'The Music Room',
      requires: ['seating'],
      description:
        'A grand piano, a pianola, and forty gilt chairs waiting for a ball that has not begun. Rain ticks at the glass.',
    },
    {
      id: 'library',
      name: 'The Library',
      requires: ['seating'],
      description:
        'The smoke has thinned, but the room still smells like a kipper shed. A brass orrery taller than a man stands in the bay window.',
    },
    {
      id: 'conservatory',
      name: 'The Conservatory',
      requires: ['seating'],
      description:
        'Warm, green and dripping. Sherry glasses stand among the ferns, and a glass-fronted fern case glimmers at the far end.',
    },
    {
      id: 'study',
      name: 'The Late Earl’s Study',
      requires: ['orrery'],
      description:
        'Shut for ten years. A pipe still rests in its dish, and the dust lies as evenly as a tablecloth. Someone loved this room too much to clean it.',
    },
  ],

  items: {
    'blank-sheet': {
      name: 'Blank sheet of paper',
      description: 'Good, old, heavy paper with nothing written on it. It smells faintly of lemons.',
    },
    'spirit-lamp': {
      name: 'Spirit lamp',
      description: 'A small brass lamp used to keep orchids warm. It burns with a steady, gentle heat.',
    },
    'glue-pot': {
      name: 'Pot of fish glue',
      description: 'For repairing seed trays. It announces itself.',
    },
    'reading-glass': {
      name: 'Reading glass',
      description: 'A silver-handled lens. It makes small things large, but it cannot make absent things present.',
    },
    'smelling-salts': {
      name: 'Smelling salts',
      description: 'Lent by Miss Lark, in case the evening gets any worse.',
    },
    'study-key': {
      name: 'Key to the study',
      description: 'It lay in the base of the orrery for ten years. The label is in the late Earl’s hand: “Come in, my dear.”',
    },
    'earl-letter': {
      name: 'The late Earl’s letter',
      description:
        '“I sold the stones in ’85 and had them copied in paste. You asked me once where the money went and I was too shy to say. It is standing in Nether Thornleigh with its lamps lit.”',
    },
    star: {
      name: 'The Thornleigh Star',
      description: 'A collar of brilliant stones. Held near the lamp it is lovely. Held very near the lamp it is glass.',
    },
  },

  objects: [
    // ---- Great Hall ----
    {
      id: 'programme',
      location: 'hall',
      kind: 'document',
      name: 'Her ladyship’s programme',
      summary: 'A printed card propped on the hall table',
      body: [
        { heading: 'Midsummer Night at Thornleigh' },
        {
          table: {
            caption: 'Her ladyship’s evening',
            head: ['Hour', 'Engagement', 'Room'],
            rows: [
              ['Seven', 'Her ladyship dresses', 'Blue Bedroom'],
              ['Half past seven', 'Sherry', 'Library'],
              ['Eight', 'Dinner', 'Dining Room'],
              ['Half past nine', 'Mr Fairfax plays', 'Music Room'],
              ['Ten', 'Coffee', 'Morning Room'],
            ],
          },
        },
        'Someone has pencilled in the margin: “As PLANNED. For what actually happened, ask Mrs Pruett.”',
      ],
      clue: 'Planned evening: Blue Bedroom, Library (sherry), Dining Room, Music Room, Morning Room (coffee). A pencil note says it did not all go to plan.',
    },
    {
      id: 'telegram',
      location: 'hall',
      kind: 'document',
      name: 'A telegram on the salver',
      summary: 'Opened, read, and put back face down',
      body: [
        { quote: 'ARRIVE THORNLEIGH ELEVEN TOMORROW TO VALUE THE STAR FOR INSURANCE STOP WILL BRING OWN LENS STOP PENHALIGON HATTON GARDEN' },
        'It is addressed to Lord Edmund, but the envelope has been slit with a lady’s paper knife.',
      ],
      clue: 'A jewel valuer, Mr Penhaligon, comes tomorrow at eleven to examine the Star. Someone other than Lord Edmund may have opened the telegram first.',
    },
    {
      id: 'portrait',
      location: 'hall',
      kind: 'observe',
      name: 'The wedding portrait',
      summary: 'The late Earl Robert and a much younger Lady Honoria',
      body: [
        'He looks delighted. She looks as if she is trying not to. At her throat are the diamonds.',
        { quote: 'ROBERT AND HONORIA. The Star was his gift to her, on the eve of their first Michaelmas as man and wife.' },
        'A smaller plate, added later, explains for the benefit of Americans that Michaelmas falls on the 29th of September.',
      ],
      clue: 'The Earl gave Honoria the Star on the eve of their first Michaelmas as man and wife. Michaelmas is 29 September.',
    },
    {
      id: 'honoria',
      location: 'hall',
      kind: 'person',
      name: 'Lady Honoria, Dowager Countess',
      summary: 'Seated bolt upright in the porter’s chair, guarding the front door',
      greeting: [
        'Black silk, a cane, and a long bracelet of jet beads. One bead is missing, which is as startling on her as a black eye.',
        '“You may ask me three questions. I shall answer the ones I like.”',
      ],
      topics: [
        {
          id: 'star',
          q: 'What is the Star worth?',
          a: [
            '“My husband gave it to me. That is what it is worth. If you mean money, I am told there is a man coming about that.”',
            'She says “a man” the way other people say “a wasp”.',
          ],
        },
        {
          id: 'husband',
          q: 'What was your husband like?',
          a: [
            '“Generous. Secretive. He read aloud to me every winter and sometimes in summer. He had one great extravagance, and he took the reason for it to the churchyard.”',
            'She turns the bracelet round and round. “A person’s mistakes ought to be allowed to retire with them.”',
          ],
          clue: 'Lady Honoria believes her husband once wasted a great deal of money, and that the reason died with him.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“In the Blue Bedroom, with Miss Lark, until ten minutes to eight. She was arranging my shawl. You may ask her.”',
            'It is the longest answer she has given anyone all evening.',
          ],
          clue: 'Lady Honoria says she was in the Blue Bedroom with Miss Lark at a quarter to eight.',
        },
        {
          id: 'after',
          q: 'We have found the Star, Lady Honoria.',
          requires: ['ferncase'],
          a: [
            'For a moment she says nothing at all.',
            '“Then you had better decide what you are going to say,” she tells you. “And I would ask you to be quite sure that all of it is true.”',
          ],
        },
      ],
    },
    {
      id: 'cecily',
      location: 'hall',
      requires: ['bells'],
      kind: 'person',
      name: 'Miss Cecily Vane',
      summary: 'Her ladyship’s granddaughter, on the stairs with a star atlas',
      greeting: [
        'Twenty years old, ink on her wrist, evening shoes in her hand.',
        '“If you’re about to ask whether I took it to pay my way through Cambridge, Papa has already been.”',
      ],
      topics: [
        {
          id: 'dinner',
          q: 'What do you remember of dinner?',
          a: [
            '“Rain, chiefly. The window behind me would not shut. And Mr Fairfax sitting straight across from me, addressing his soup.”',
            '“He used to be able to talk. Then he wrote me a waltz, and now he can only look at vegetables.”',
          ],
          clue: 'Cecily had a window behind her at dinner. Mr Fairfax sat directly opposite her.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“Where I always am when I’m wanted downstairs.” She shows you her observing log.',
            { quote: '7.45 p.m. Roof. Projected the Sun on white card between clouds. Nine spots, one shaped like Papa.' },
            'The pencil has run where the first rain caught it.',
          ],
          clue: 'Cecily’s log puts her on the roof at 7.45, and the page is spotted with rain.',
        },
        {
          id: 'julian',
          q: 'What do you make of Mr Fairfax?',
          requires: ['seating'],
          a: [
            '“He has gone sentimental. When he’s like that I call him by a certain name, and he pretends to mind.”',
            '“No, I shan’t say what. It’s a vegetable. Grandmama has banned it from the table.”',
          ],
          clue: 'Cecily has a teasing name for Mr Fairfax: a vegetable that Lady Honoria has banned from the table.',
        },
      ],
    },

    // ---- Servants' passage ----
    {
      id: 'bell-card',
      location: 'passage',
      kind: 'document',
      name: 'Card beside the bell-board',
      summary: 'Copperplate handwriting, slightly pained',
      body: [
        { quote: 'After ten o’clock I attend one summons only. Ring for the rooms in which her ladyship truly passed her evening, in the order she passed through them, each once. Any other peal I shall take for children or the wind. A. Crane, Butler.' },
      ],
      clue: 'Mr Crane answers only if you ring the rooms her ladyship truly visited this evening, in order, each once.',
    },
    {
      id: 'pruett',
      location: 'passage',
      kind: 'person',
      name: 'Mrs Pruett, the housekeeper',
      summary: 'Counting napkins as if one of them might confess',
      greeting: ['“I’ve been thirty-one years in this house and never lost so much as a teaspoon. Mind the step.”'],
      topics: [
        {
          id: 'evening',
          q: 'Did the evening go to plan?',
          a: [
            '“It did not. The library chimney smoked something shocking, so sherry went in among the ferns instead. Her ladyship never set foot in the library.”',
            '“Then, after Mr Fairfax played, she took a fancy to stay put. Had her coffee brought to her where she sat. I had the Morning Room all laid, and nobody so much as opened the door.”',
          ],
          clue: 'Sherry moved from the smoky library to the ferns in the Conservatory. Coffee was taken where Mr Fairfax played; the Morning Room was never used.',
        },
        {
          id: 'chimney',
          q: 'Does that chimney often smoke?',
          a: [
            '“Never. It was swept at Easter. Only Mr Crane lays that fire, and he lays it like an altar.”',
            'She frowns at a napkin. “So you tell me.”',
          ],
          clue: 'The library chimney was swept at Easter and never smokes. Only Mr Crane lays that fire.',
        },
        {
          id: 'crane',
          q: 'What is Mr Crane like?',
          a: ['“Loyal. If her ladyship asked him to serve the soup from a coal scuttle, he’d only ask which spoon.”'],
        },
      ],
    },
    {
      id: 'menu',
      location: 'passage',
      kind: 'document',
      name: 'Tomorrow’s kitchen menu',
      summary: 'Heavily corrected by an upstairs hand',
      requires: ['seating'],
      body: [
        {
          list: [
            'Saddle of lamb: approved',
            'New potatoes: approved',
            'Peas à la française: approved, reluctantly',
            'Boiled cabbage: STRUCK OUT. “Never again in my dining room. H.V.”',
            'Glazed carrots: approved',
          ],
        },
      ],
      clue: 'Lady Honoria has struck one vegetable off the menu for ever: cabbage.',
    },
    {
      id: 'motor-slate',
      location: 'passage',
      kind: 'document',
      name: 'Motor-house slate',
      summary: 'The chauffeur’s record, hung by the back door',
      requires: ['seating'],
      body: [
        { quote: '7.35 to 7.55. His lordship came to look at the new carburettor. Held the lamp for me the whole time. Talked to the car.' },
      ],
      clue: 'The chauffeur’s slate: Lord Edmund was in the motor-house from 7.35 to 7.55.',
    },
    {
      id: 'soot-cloth',
      location: 'passage',
      kind: 'observe',
      name: 'A cloth soaking in the scullery sink',
      summary: 'Black water, and a very good piece of linen',
      requires: ['alibis'],
      body: [
        'It is a butler’s pantry cloth, thick with soot and folded into a tight wad, just the size to stop a flue.',
        'The laundry mark in the corner reads “A.C.”',
      ],
      clue: 'A pantry cloth marked “A.C.” was used to block a chimney. It is black with soot.',
    },

    // ---- Dining room ----
    {
      id: 'crane',
      location: 'dining',
      kind: 'person',
      name: 'Mr Crane, the butler',
      summary: 'Standing beside the sideboard, holding six place cards like a losing hand',
      greeting: [
        '“You rang the evening correctly. Most people ring the programme.”',
        '“I should be obliged for some help. The place cards were swept up with the crumbs, and tomorrow’s table must match tonight’s exactly. I will not unlock another room until I know that somebody in this house can observe.”',
      ],
      topics: [
        {
          id: 'table',
          q: 'What can you tell us about the table?',
          a: [
            '“Six places. Her ladyship had the head, as she has had since 1878. One place at the foot, two on the window side, two on the fire side.”',
            '“The upper places are those next to the head. I regret that is all I am at liberty to remember.”',
          ],
          clue: 'Lady Honoria sat at the head of the table. Upper places are next to the head; lower places are next to the foot.',
        },
        {
          id: 'case',
          q: 'When was the Star last seen?',
          requires: ['seating'],
          a: [
            '“I saw it in its case at half past seven. At eight it was gone. The household was scattered in between, so a quarter to eight is the moment that signifies.”',
            '“No two people were in the same room at that time. I am quite certain of it.”',
          ],
          clue: 'The Star vanished between 7.30 and 8.00. At a quarter to eight, every suspect was alone in a different place.',
        },
        {
          id: 'piano',
          q: 'Who was playing at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“The piano was heard, certainly. Whether it was being played is another matter. We own a pianola.”',
            '“I ought to add that Mr Fairfax was not in the Music Room. I looked in to wind the clock.”',
          ],
          clue: 'The music at a quarter to eight came from the pianola. Mr Fairfax was not in the Music Room.',
        },
      ],
    },
    {
      id: 'colonel',
      location: 'dining',
      kind: 'person',
      name: 'Colonel Thaddeus Pym',
      summary: 'The late Earl’s oldest friend, defending the port',
      greeting: ['“Shocking business. In my day a jewel went missing and one simply checked the dog.”'],
      topics: [
        {
          id: 'dinner',
          q: 'Where did you sit at dinner?',
          a: [
            '“On the window side, dash it. Had that nice Miss Lark dead opposite. Told her about Cairo. All of it.”',
          ],
          clue: 'Colonel Pym sat on the window side, directly opposite Miss Lark.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“Resting my eyes on a gilt chair. Some infernal waltz was going round and round, and nobody at the keys. The thing was working itself. Thought I’d had too much sherry.”',
          ],
          clue: 'Colonel Pym was dozing on a gilt chair beside a piano that played by itself.',
        },
        {
          id: 'cairo',
          q: 'You knew the late Earl in Cairo?',
          requires: ['seating'],
          a: [
            '“Robert and I ran the letters. I put all our little tricks in my memoirs. There’s a copy in the library, uncut. They’re always uncut.”',
          ],
          clue: 'Colonel Pym’s memoirs, in the library, describe tricks that he and the late Earl used for secret letters.',
        },
      ],
    },
    {
      id: 'edmund',
      location: 'dining',
      kind: 'person',
      name: 'Lord Edmund, the Earl',
      summary: 'Pacing, and trying not to look at the garage',
      greeting: ['“It’s insured, you know. Or will be. Or would have been. Oh, Lord.”'],
      topics: [
        {
          id: 'dinner',
          q: 'Where did you sit at dinner?',
          a: [
            '“Where Mama can see me. We faced one another down the whole length of the mahogany, with a silver pheasant in between. I was grateful for the pheasant.”',
          ],
          clue: 'Lord Edmund faced his mother down the whole length of the table.',
        },
        {
          id: 'debts',
          q: 'Is it true that you owe money?',
          a: ['“I bought a motor-car. I’m paying for it in instalments, like a dentist. One does not steal one’s mother’s diamonds over a carburettor.”'],
          clue: 'Lord Edmund is buying a motor-car in instalments.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: ['“Out. Nowhere. Not near the diamonds.” He has a smear of engine oil on his cuff. “Ask the chauffeur’s slate, if you must. It’s by the back door.”'],
          clue: 'Lord Edmund has engine oil on his cuff and says the chauffeur’s slate will vouch for him.',
        },
      ],
    },
    {
      id: 'odette',
      location: 'dining',
      kind: 'person',
      name: 'Miss Odette Lark',
      summary: 'Lady Honoria’s companion, who hears everything and says a third of it',
      greeting: ['“I do hope you’ll be kind,” she says, before you have asked her anything.'],
      topics: [
        {
          id: 'dinner',
          q: 'Where did you sit at dinner?',
          a: ['“At her ladyship’s elbow, as always, in case she drops something or somebody. I had the fire at my back. I was quite toasted by the fish.”'],
          clue: 'Miss Lark sat next to Lady Honoria, with the fire behind her.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“In the Blue Bedroom, folding shawls. By myself. Her ladyship had gone down early.”',
            'She stops. “Oh dear. Did she say something different?”',
          ],
          clue: 'Miss Lark was alone in the Blue Bedroom. Lady Honoria had already gone down, which contradicts Lady Honoria.',
        },
        {
          id: 'salts',
          q: 'Are you all right, Miss Lark?',
          requires: ['seating'],
          a: ['“Perfectly. Do take these, though. I find that the person who asks is generally the person who needs them.”', 'She gives you her smelling salts.'],
          item: 'smelling-salts',
        },
      ],
    },
    {
      id: 'julian',
      location: 'dining',
      kind: 'person',
      name: 'Mr Julian Fairfax',
      summary: 'Composer, in a borrowed collar, sitting on his own hands',
      greeting: ['He stands up, knocks over a salt cellar, and throws the salt over the wrong shoulder.'],
      topics: [
        {
          id: 'dinner',
          q: 'What do you remember of dinner?',
          a: ['“The soup. It was green. I could describe it in detail. I was opposite Miss Vane, you see, so I kept my eyes down.”'],
          clue: 'Mr Fairfax sat directly opposite Miss Cecily.',
        },
        {
          id: 'where',
          q: 'Where were you at a quarter to eight?',
          requires: ['seating'],
          a: [
            '“At the piano. Everyone heard me.”',
            'Both his shirt cuffs are grey with soot, and he smells strongly of kippers.',
            '“I was writing a letter,” he adds miserably. “Somewhere I shouldn’t be disturbed. Nobody else could stand the smoke.”',
          ],
          clue: 'Mr Fairfax claims to have been at the piano, but he has soot on his cuffs and was writing a letter somewhere full of smoke.',
        },
        {
          id: 'cabinet',
          q: 'Is that your music cabinet next door?',
          requires: ['seating'],
          a: [
            '“It was the late Earl’s. I’m allowed to use it. I reset the lock to a little tune of my own. Seven notes. It’s named after what Miss Vane calls me.”',
            'He goes pink. “It isn’t only named after it. It’s spelled with it.”',
          ],
          clue: 'The music cabinet opens to a seven-note tune that spells what Cecily calls Mr Fairfax.',
        },
      ],
    },
    {
      id: 'shawl',
      location: 'dining',
      kind: 'observe',
      name: 'A shawl drying on the fender',
      summary: 'Midnight blue, embroidered “C.V.”',
      body: [
        'The back is soaked through. A label in Crane’s hand is pinned to the fringe: “Miss Cecily’s. Rained on through the window behind her chair.”',
      ],
      clue: 'Cecily’s shawl was soaked by rain through the window behind her chair.',
    },

    // ---- Music room ----
    {
      id: 'pianola',
      location: 'music',
      kind: 'observe',
      name: 'The pianola',
      summary: 'Its paper roll has run right off the end',
      body: [
        'The roll is labelled “Waltz for C. Punched by J. Fairfax.” It is set to repeat.',
        'So the instrument could have entertained an empty room all evening, or very nearly empty. One of the gilt chairs nearby still holds the dent of a substantial sleeper and a cigar band from Cairo.',
      ],
      clue: 'The pianola was set to repeat a waltz. Someone who smokes Cairo cigars slept in the chair beside it.',
    },
    {
      id: 'cabinet-plate',
      location: 'music',
      kind: 'document',
      name: 'Brass plate on the music cabinet',
      summary: 'Engraved, and rather pleased with itself',
      body: [
        { quote: 'I open to a word, but only one that a piano can spell. Touch its letters on the keys.' },
        'A piano’s white keys are lettered A to G. The cabinet will not mind which octave you choose.',
      ],
      clue: 'The music cabinet wants a word spelled on piano keys, so it can only use the letters A to G.',
    },

    // ---- Library ----
    {
      id: 'memoir',
      location: 'library',
      kind: 'document',
      name: '“Sand and Civility”, by Col. T. Pym',
      summary: 'Volume one of nine, pages uncut',
      body: [
        'You slit the pages at the chapter on correspondence.',
        { quote: 'Robert’s favourite dodge was lemon juice. It dries quite invisible. To read it, one simply warms the page, gently, over a small flame. A reading glass is no help whatever, and I once saw a man ruin a treaty with glue.' },
      ],
      clue: 'The Earl wrote secret letters in lemon juice. Gentle heat from a small flame makes the writing appear.',
    },
    {
      id: 'bible',
      location: 'library',
      kind: 'document',
      name: 'The family Bible',
      summary: 'Births, marriages and one recipe for damson gin',
      body: [
        {
          table: {
            caption: 'Family register',
            head: ['Event', 'Date'],
            rows: [
              ['Robert Vane m. Honoria Ashby', '12 October 1878'],
              ['Edmund Robert, born', '3 March 1880'],
              ['Cecily Anne, daughter of Edmund, born', '9 May 1906'],
            ],
          },
        },
      ],
      clue: 'Robert and Honoria married on 12 October 1878. Edmund was born on 3 March 1880.',
    },
    {
      id: 'almanac',
      location: 'library',
      kind: 'document',
      name: 'Vane’s own almanac',
      summary: 'Where the planets stood, copied out in the Earl’s hand',
      body: [
        {
          table: {
            caption: 'Places of the planets',
            head: ['Night', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'],
            rows: [
              ['28 Sept 1878', 'Virgo', 'Virgo', 'Libra', 'Capricorn', 'Pisces'],
              ['12 Oct 1878', 'Libra', 'Libra', 'Libra', 'Capricorn', 'Pisces'],
              ['23 June 1879', 'Cancer', 'Leo', 'Aries', 'Pisces', 'Aries'],
              ['28 Sept 1879', 'Virgo', 'Libra', 'Taurus', 'Aquarius', 'Aries'],
            ],
          },
        },
      ],
      clue: 'The almanac gives planet positions for four nights: 28 Sept 1878, 12 Oct 1878, 23 June 1879 and 28 Sept 1879.',
    },
    {
      id: 'orrery-note',
      location: 'library',
      kind: 'document',
      name: 'Clockmaker’s note, tucked under the orrery',
      summary: 'Folded very small, as if in shame',
      body: [
        { quote: 'Cleaned and oiled, 1921. My apprentice has put the VENUS and MARS name-plates back on each other’s arms. The arms themselves are right; only those two names are wrong. We have not liked to mention it to her ladyship.' },
      ],
      clue: 'On the orrery, the Venus and Mars name-plates were swapped. The arm marked Venus is really Mars, and the other way round.',
    },
    {
      id: 'glass-item',
      location: 'library',
      kind: 'item',
      name: 'A reading glass',
      summary: 'Silver-handled, on the arm of a chair',
      body: ['You borrow it. Detectives in novels always seem to have one.'],
      item: 'reading-glass',
    },

    // ---- Conservatory ----
    {
      id: 'lamp-item',
      location: 'conservatory',
      kind: 'item',
      name: 'A little brass lamp',
      summary: 'Burning beneath the orchid shelf',
      body: ['A spirit lamp, giving a small, steady warmth. The orchids can spare it for an hour.'],
      item: 'spirit-lamp',
    },
    {
      id: 'glue-item',
      location: 'conservatory',
      kind: 'item',
      name: 'A stoneware pot',
      summary: 'With a brush standing upright in it, unaided',
      body: ['Fish glue. You take it, and regret it at once.'],
      item: 'glue-pot',
    },
    {
      id: 'garden-book',
      location: 'conservatory',
      kind: 'document',
      name: 'The head gardener’s book',
      summary: 'Forty years of weather and complaints',
      body: [
        {
          table: {
            caption: 'Remarkable events',
            head: ['When', 'What'],
            rows: [
              ['January 1881', 'Lake frozen clear to the island. His lordship skated to it and could not get back.'],
              ['April 1882', 'All nine hives found empty. A silent spring.'],
              ['July 1883', 'Lightning on the bell tower. Lost the pear tree as well.'],
              ['October 1886', 'The new cottages at Nether Thornleigh have their roofs on. Sent up forty pots of geraniums.'],
            ],
          },
        },
        {
          table: {
            caption: 'First flowers of the year at Thornleigh',
            head: ['Month', 'Flower'],
            rows: [
              ['January', 'Snowdrop'],
              ['March', 'Rosemary'],
              ['April', 'Hyacinth'],
              ['May', 'Bluebell'],
              ['June', 'Foxglove'],
              ['July', 'Yellow rose'],
            ],
          },
        },
      ],
      clue: 'Garden dates: lake froze Jan 1881; bees lost April 1882; lightning July 1883; cottages roofed Oct 1886. Flowering order: snowdrop, rosemary, hyacinth, bluebell, foxglove, yellow rose.',
    },
    {
      id: 'flower-book',
      location: 'conservatory',
      kind: 'document',
      name: '“The Polite Language of Flowers”',
      summary: 'Water-stained, much consulted',
      body: [
        {
          list: [
            'Bluebell: constancy',
            'Foxglove: insincerity',
            'Hyacinth: a plea for pardon',
            'Rosemary: remembrance',
            'Snowdrop: hope',
            'Yellow rose: jealousy',
          ],
        },
      ],
      clue: 'Flower meanings: bluebell, constancy; foxglove, insincerity; hyacinth, pardon; rosemary, remembrance; snowdrop, hope; yellow rose, jealousy.',
    },
    {
      id: 'jet-bead',
      location: 'conservatory',
      kind: 'observe',
      name: 'Something under the potting bench',
      summary: 'A small black glint',
      body: [
        'A single polished jet bead, still warm from the pipes. A length of broken thread is caught on the corner of the fern case.',
        'Nobody has swept here since the sherry glasses were cleared at half past seven.',
      ],
      clue: 'A jet bead lies by the fern case, dropped after half past seven. Someone’s bracelet is missing one.',
    },

    // ---- Study ----
    {
      id: 'shelf',
      location: 'study',
      kind: 'document',
      name: 'The reading shelf',
      summary: 'Eight novels and plays, each with a note inside the cover',
      body: [
        {
          table: {
            caption: 'Inscriptions in the Earl’s hand',
            head: ['Book', 'Inscription'],
            rows: [
              ['Cranford', 'Not read aloud. H. says it is too much like home.'],
              ['Emma', 'Read to H. while Edmund had the measles.'],
              ['Hard Times', 'Read to H. the winter the lake froze to the island.'],
              ['Ivanhoe', 'Not read aloud. H. laughed at the wrong places.'],
              ['Middlemarch', 'Read to H. the summer that lightning struck the bell tower.'],
              ['Othello', 'Read to H. the spring we lost the bees.'],
              ['Rob Roy', 'Not read aloud. I cannot do the accent.'],
              ['Sylvia’s Lovers', 'Read to H. the autumn the new cottages were roofed.'],
            ],
          },
        },
      ],
      clue: 'Read aloud: Emma (Edmund’s measles), Hard Times (lake froze), Middlemarch (lightning), Othello (bees lost), Sylvia’s Lovers (cottages roofed). Three others were never read aloud.',
    },
    {
      id: 'nursery-chart',
      location: 'study',
      kind: 'document',
      name: 'Nursery height chart',
      summary: 'Rolled up in the Earl’s own desk',
      body: [
        { quote: 'Edmund at 2 years: thirty-three inches. At 3 years: thirty-seven. At 4 years: forty inches and MEASLES, poor lamb, all through his birthday month and the next.' },
      ],
      clue: 'Edmund had measles when he was four, starting in his birthday month.',
    },
    {
      id: 'box-note',
      location: 'study',
      kind: 'document',
      name: 'Card on the writing box',
      summary: 'The box has five letter-wheels where a keyhole should be',
      body: [
        { quote: 'What did I buy with the Star? Take the first letter of each book I read to you, in the order in which I read them. It was the best thing I ever did, and I was too great a coward to say so. R.' },
      ],
      clue: 'The writing box opens to a five-letter word: first letters of the books read aloud, in the order they were read.',
    },
    {
      id: 'account',
      location: 'study',
      kind: 'document',
      name: 'Estate account book, 1885',
      summary: 'One line has been underscored twice',
      body: [
        { quote: 'June. Sold, in Antwerp, privately: one quantity of light. Received: enough. Paid for one good copy, in paste: £40.' },
      ],
      clue: 'In June 1885 the Earl sold “one quantity of light” in Antwerp and paid £40 for a good copy in paste.',
    },
  ],

  puzzles: [
    {
      id: 'bells',
      index: 0,
      location: 'passage',
      requires: [],
      name: 'The bell-board',
      type: 'sequence',
      prompt: 'Seven brass bells, each with a room painted beneath it. Ring them in the order that will bring Mr Crane.',
      options: [
        { id: 'morning', label: 'Morning Room' },
        { id: 'library', label: 'Library' },
        { id: 'music', label: 'Music Room' },
        { id: 'blue', label: 'Blue Bedroom' },
        { id: 'dining', label: 'Dining Room' },
        { id: 'conservatory', label: 'Conservatory' },
        { id: 'billiard', label: 'Billiard Room' },
      ],
      max: 7,
      action: 'Listen for footsteps',
      evidence: ['programme', 'bell-card', 'pruett#evening'],
      wrong: [
        'The bells jangle and settle. Far away, someone turns a page. Nobody comes.',
        'A distant voice says “The wind”, with great firmness.',
      ],
      hints: [
        'Mr Crane wants the evening that happened, not the one that was printed. Compare the programme with what Mrs Pruett saw.',
        'Two entries on the programme are wrong. Sherry moved away from the smoky library, and coffee never reached the Morning Room.',
        'Ring Blue Bedroom, Conservatory, Dining Room, Music Room.',
      ],
      success: [
        'Footsteps, unhurried. The baize door opens and Mr Crane inclines his head by exactly one inch.',
        '“Somebody has been paying attention,” he says. “How refreshing. The family is in the Dining Room.”',
      ],
    },
    {
      id: 'seating',
      index: 1,
      location: 'dining',
      requires: ['bells'],
      name: 'Six place cards',
      type: 'assign',
      unique: true,
      partial: 'places are right',
      prompt: 'Put the company back where they sat at dinner. Upper places are next to the head of the table; lower places are next to the foot.',
      rows: [
        { id: 'head', label: 'Head of the table' },
        { id: 'window-upper', label: 'Window side, upper' },
        { id: 'window-lower', label: 'Window side, lower' },
        { id: 'foot', label: 'Foot of the table' },
        { id: 'fire-lower', label: 'Fire side, lower' },
        { id: 'fire-upper', label: 'Fire side, upper' },
      ],
      options: Object.entries(people).map(([id, label]) => ({ id, label })),
      action: 'Show Mr Crane',
      evidence: ['crane#table', 'colonel#dinner', 'edmund#dinner', 'odette#dinner', 'julian#dinner', 'cecily#dinner', 'shawl'],
      wrong: [
        'Mr Crane regards the table as one might regard a dog in a hat. “Not quite,” he says.',
        '“I believe somebody would have been speaking to the wrong neighbour.”',
      ],
      hints: [
        'Speak to everyone who was at the table, including Miss Cecily out in the hall. Start with the two ends.',
        'Lord Edmund has the foot. Miss Lark is beside Lady Honoria with the fire behind her, which fixes the person opposite. The shawl settles the last pair.',
        'Head: Lady Honoria. Window side: Colonel Pym (upper), Miss Cecily (lower). Foot: Lord Edmund. Fire side: Mr Fairfax (lower), Miss Lark (upper).',
      ],
      success: [
        'Mr Crane squares the last card with a fingertip. “Just so.”',
        'He unhooks a ring of keys. “The Music Room, the Library and the Conservatory are open to you. And now that you have proved you can listen, you might ask everyone where they were at a quarter to eight.”',
      ],
    },
    {
      id: 'cabinet',
      index: 2,
      location: 'music',
      requires: ['seating'],
      name: 'The music cabinet',
      type: 'sequence',
      style: 'piano',
      repeat: true,
      prompt: 'The cabinet is wired to the piano. Play its seven-note word.',
      options: ['c', 'd', 'e', 'f', 'g', 'a', 'b'].map((id) => ({ id, label: id.toUpperCase() })),
      max: 7,
      action: 'Let the last note ring',
      evidence: ['cabinet-plate', 'julian#cabinet', 'cecily#julian', 'menu'],
      wrong: [
        'The cabinet considers your composition and stays shut.',
        'A small mechanism inside gives a dry click, like a critic closing a notebook.',
      ],
      hints: [
        'The tune is spelled with a name. Ask Miss Cecily what she calls Mr Fairfax, then find out which vegetable is banned.',
        'The kitchen menu in the Servants’ Passage shows the banned vegetable. All seven of its letters are on the piano.',
        'Play C, A, B, B, A, G, E.',
      ],
      success: [
        'CABBAGE. The cabinet falls open with a sigh, and in the next room Mr Fairfax is heard to groan.',
        'Behind his manuscripts is a much older folder, tied with the late Earl’s ribbon. It holds a single blank sheet of paper that smells of lemons.',
      ],
      grants: ['blank-sheet'],
    },
    {
      id: 'lemon',
      index: 3,
      location: 'conservatory',
      requires: ['cabinet'],
      name: 'The page with nothing on it',
      type: 'combine',
      prompt: 'Nobody ties a ribbon round a blank page for no reason. Choose the things you would bring together to read it.',
      action: 'Try it',
      evidence: ['memoir', 'lamp-item'],
      wrong: [
        'You try it. The page remains blank, and is now slightly the worse for wear.',
        'Nothing appears. You feel the late Earl being patient with you.',
      ],
      hints: [
        'The smell of lemons matters. Colonel Pym mentioned some old tricks for secret letters.',
        'His memoirs, in the Library, say that lemon ink appears when it is gently warmed. Look for a small flame among the orchids.',
        'Combine the blank sheet of paper with the spirit lamp, and nothing else.',
      ],
      success: [
        'Brown handwriting blooms across the paper like tea through a napkin.',
        '“My dear H. If you are reading this then you remembered Cairo, and I am a happy ghost. The orrery keeps the key to my study. Set the planets as they stood on the night I gave you the Star. R.”',
      ],
    },
    {
      id: 'orrery',
      index: 4,
      location: 'library',
      requires: ['lemon'],
      name: 'The orrery',
      type: 'dials',
      partial: 'arms have clicked into place',
      prompt: 'Five brass arms, each with a name-plate. Turn them to the sky the Earl remembered.',
      rows: [
        { id: 'mercury', label: 'Arm marked “Mercury”' },
        { id: 'venus', label: 'Arm marked “Venus”' },
        { id: 'mars', label: 'Arm marked “Mars”' },
        { id: 'jupiter', label: 'Arm marked “Jupiter”' },
        { id: 'saturn', label: 'Arm marked “Saturn”' },
      ],
      options: signs,
      action: 'Turn the handle',
      evidence: ['portrait', 'bible', 'almanac', 'orrery-note'],
      wrong: [
        'The planets make a stately half-turn, catch on something, and return to where they were.',
        'The gears knock politely. This was some other night.',
      ],
      hints: [
        'First find the date. The portrait in the Great Hall gives the occasion and the family Bible gives the wedding day.',
        'They married in October 1878, after that year’s Michaelmas had passed. So their first one was in 1879, and its eve is 28 September. Read the clockmaker’s note before you trust the name-plates.',
        'Mercury: Virgo. The arm marked Venus: Taurus. The arm marked Mars: Libra. Jupiter: Aquarius. Saturn: Aries.',
      ],
      success: [
        'The planets swing round, slow and grand, to a September night forty-seven years ago. A little drawer slides from the base.',
        'Inside lies a key on a ribbon. The study is across the landing.',
      ],
      grants: ['study-key'],
    },
    {
      id: 'writingbox',
      index: 5,
      location: 'study',
      requires: ['orrery'],
      name: 'The Earl’s writing box',
      type: 'text',
      prompt: 'Five letter-wheels and one question: what did he buy with the Star?',
      label: 'Five-letter word',
      maxLength: 5,
      action: 'Turn the wheels',
      evidence: ['shelf', 'box-note', 'garden-book', 'nursery-chart', 'bible'],
      wrong: [
        'The wheels turn freely and hold fast. That was not what he bought.',
        'The lid does not move. You find yourself apologising to it.',
      ],
      hints: [
        'Only five of the books were ever read aloud. Each inscription names an event, and other records in the house give the dates.',
        'The gardener’s book, in the Conservatory, dates four of the events. For the measles, add Edmund’s age on the nursery chart to his birth year in the Bible.',
        'Hard Times (1881), Othello (1882), Middlemarch (1883), Emma (1884), Sylvia’s Lovers (1886): HOMES.',
      ],
      success: [
        'HOMES. The lid lifts on a letter that was never sent.',
        '“I sold the stones in ’85 and had them copied in paste. I told you that much and let you think it was cards. It was forty cottages with dry walls and good chimneys. You had said that somebody ought to. Forgive me for being shy about it.”',
        '“You still wear the copy as if it were real. Should you ever need to hide it, my old fern case asks for the four things I would ask of you: your pardon, your remembrance, your constancy and your hope. Press the flowers not as I list them but as the garden does, from New Year onward.”',
      ],
      grants: ['earl-letter'],
      clue: 'The Earl’s letter: he sold the real stones in 1885 to build cottages. The Star is a paste copy. The fern case wants pardon, remembrance, constancy and hope, pressed in the order those flowers bloom from New Year.',
    },
    {
      id: 'alibis',
      index: 6,
      location: 'dining',
      requires: ['seating'],
      name: 'A quarter to eight',
      type: 'assign',
      unique: true,
      partial: 'people are where they should be',
      prompt: 'Mr Crane has chalked a plan of the house on the back of a tray. Place each person where they truly were at a quarter to eight. No two shared a room.',
      rows: Object.entries(people).map(([id, label]) => ({ id, label })),
      options: [
        { id: 'blue', label: 'Blue Bedroom' },
        { id: 'conservatory', label: 'Conservatory' },
        { id: 'library', label: 'Library' },
        { id: 'motor', label: 'Motor-house' },
        { id: 'music', label: 'Music Room' },
        { id: 'roof', label: 'Roof' },
      ],
      action: 'Show Mr Crane',
      evidence: [
        'honoria#where',
        'motor-slate',
        'cecily#where',
        'julian#where',
        'odette#where',
        'colonel#where',
        'crane#case',
        'crane#piano',
        'jet-bead',
      ],
      wrong: [
        '“Somebody,” says Mr Crane, studying the tray, “has told you something that was not so.”',
        'Mr Crane rubs out nothing and says nothing, which is worse.',
      ],
      hints: [
        'Two people are not telling the truth about where they were. Written records and things people cannot help, such as soot, are more reliable.',
        'The slate, the observing log and the Colonel’s sleepy story settle three. Miss Lark contradicts Lady Honoria. Then think about soot, and about jet.',
        'Honoria: Conservatory. Edmund: Motor-house. Cecily: Roof. Fairfax: Library. Miss Lark: Blue Bedroom. Colonel: Music Room.',
      ],
      success: [
        'Mr Crane looks at the tray for a long moment, and then at the word “Conservatory”.',
        '“I see,” he says. “I wonder whether you would consider being kind about it.”',
        'It strikes you that the scullery tap has been running for some time.',
      ],
    },
    {
      id: 'ferncase',
      index: 7,
      location: 'conservatory',
      requires: ['writingbox', 'alibis'],
      name: 'The fern case',
      type: 'sequence',
      style: 'flowers',
      prompt: 'Six enamel flowers are set into the frame of the glass case. Each one gives a little under the thumb.',
      options: [
        { id: 'bluebell', label: 'Bluebell' },
        { id: 'foxglove', label: 'Foxglove' },
        { id: 'hyacinth', label: 'Hyacinth' },
        { id: 'rosemary', label: 'Rosemary' },
        { id: 'snowdrop', label: 'Snowdrop' },
        { id: 'rose', label: 'Yellow rose' },
      ],
      max: 6,
      action: 'Try the latch',
      evidence: ['flower-book', 'garden-book'],
      wrong: [
        'The flowers spring back up, one after another. The latch does not stir.',
        'A fern unrolls slightly, as if to see better. The case stays shut.',
      ],
      hints: [
        'The Earl’s letter, now in your notebook, names four feelings. Turn each one into a flower, then think about the order.',
        'Pardon is hyacinth, remembrance is rosemary, constancy is bluebell and hope is snowdrop. The gardener’s book says when each one blooms.',
        'Press Snowdrop, Rosemary, Hyacinth, Bluebell.',
      ],
      success: [
        'Hope, remembrance, pardon, constancy. The glass swings open, and there among the maidenhair is the Thornleigh Star.',
        'It has been wrapped, with great care, in a lady’s handkerchief. Lady Honoria is waiting in the Great Hall. It is ten minutes to twelve.',
      ],
      grants: ['star'],
    },
    {
      id: 'truth',
      index: 8,
      location: 'hall',
      requires: ['ferncase'],
      name: 'The truth, before midnight',
      type: 'assign',
      partial: 'parts of your account ring true',
      prompt: 'The whole household has gathered beneath the portrait. Say what happened.',
      rows: [
        {
          id: 'who',
          label: 'The Star was hidden by',
          options: Object.entries(people).map(([id, label]) => ({ id, label })),
        },
        {
          id: 'helper',
          label: 'with quiet help from',
          options: [
            { id: 'nobody', label: 'nobody at all' },
            { id: 'pruett', label: 'Mrs Pruett, who kept the maids away' },
            { id: 'crane', label: 'Mr Crane, who made the library smoke' },
            { id: 'chauffeur', label: 'the chauffeur, who kept the engine running' },
          ],
        },
        {
          id: 'what',
          label: 'The Star itself is',
          options: [
            { id: 'genuine', label: 'genuine, and worth a fortune' },
            { id: 'paste', label: 'a paste copy; the stones were sold in 1885' },
            { id: 'switched', label: 'a copy that was switched for the real one tonight' },
          ],
        },
        {
          id: 'why',
          label: 'It was hidden',
          options: [
            { id: 'motor', label: 'to pay for a motor-car' },
            { id: 'cambridge', label: 'to pay for Cambridge' },
            { id: 'valuer', label: 'to keep tomorrow’s valuer from exposing the late Earl' },
            { id: 'engagement', label: 'to prevent an engagement' },
          ],
        },
      ],
      action: 'Say it aloud',
      evidence: ['telegram', 'jet-bead', 'soot-cloth', 'pruett#chimney', 'account', 'honoria#husband', 'odette#where'],
      wrong: [
        'There is a dreadful pause. “No,” says Lady Honoria. “That will not do at all.”',
        'Mr Crane coughs. You have the distinct sense of having used the wrong fork.',
      ],
      hints: [
        'Who lost a bead near the fern case? Who has a sooty cloth in the scullery? Who is expected tomorrow at eleven?',
        'Lady Honoria knew that the stones were paste, and thought her husband had gambled the real ones away. She had a reason to fear a man with a lens.',
        'Lady Honoria hid it, with Mr Crane’s help. It is a paste copy, and she wanted to keep the valuer from exposing the late Earl.',
      ],
      success: ['Nobody speaks. Then Lady Honoria holds out her hand for the letter.'],
    },
  ],

  ending: {
    title: 'The doors are open',
    text: [
      'She reads the late Earl’s letter once, standing, and then again, sitting down.',
      '“Cottages,” she says at last. “Ten years I have been ashamed of that man’s card-playing, and he never could tell a knave from a king.” Mr Crane discovers something in his eye. He is not alone.',
      'Tomorrow Mr Penhaligon will be shown the copy, the account book and the view from the terrace: forty lit windows in Nether Thornleigh. Cecily is to go to Cambridge. Mr Fairfax is to say something other than “soup”.',
      'Lady Honoria fastens the glass diamonds at her throat, more carefully than if they were real, and nods to the footmen. The front doors swing wide, the rain has stopped, and somewhere behind you a pianola begins a waltz.',
    ],
  },
};
