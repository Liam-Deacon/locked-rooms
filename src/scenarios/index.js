import manor from './manor.js';
import starship from './starship.js';
import nightTrain from './night-train.js';

// Array position must equal each scenario's `index` in the WASM tables.
export const scenarios = [manor, starship, nightTrain];

export const scenarioById = (id) => scenarios.find((scenario) => scenario.id === id);
