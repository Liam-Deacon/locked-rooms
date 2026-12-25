// Saves from any point in a story, made by playing it with the real engine.
import { createGame } from '../src/game.js';
import { scenarioById } from '../src/scenarios/index.js';
import { newEngine, newStorage } from '../tests/helpers.mjs';
import { solutions } from '../tests/solutions.mjs';

// Looks at everything open, then solves the next puzzle, up to and including
// `last`. With no `last`, solves nothing. Pass 'all' to finish the story.
export async function saveAfter(scenarioId, last = null, at = null) {
  const scenario = scenarioById(scenarioId);
  const game = createGame(await newEngine(), scenario, newStorage());
  game.start();
  const look = () => {
    for (const object of scenario.objects.filter(game.objectOpen)) {
      game.examine(object);
      for (const topic of object.topics ? game.openTopics(object) : []) game.ask(object, topic);
    }
  };
  if (last) {
    for (const puzzle of [...scenario.puzzles].sort((a, b) => a.index - b.index)) {
      look();
      game.submit(puzzle, solutions[scenarioId][puzzle.id]);
      if (!game.isSolved(puzzle)) throw new Error(`${puzzle.id} was not solved`);
      if (puzzle.id === last) break;
    }
    look();
  }
  if (at) game.moveTo(at);
  return game.save;
}
