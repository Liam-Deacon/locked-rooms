// Compiles src/engine.wat to src/generated/engine.wasm, which Vite then imports
// as an asset. Runs automatically before dev, build and test.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import wabtInit from 'wabt';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = resolve(root, 'src/engine.wat');
const outputPath = resolve(root, 'src/generated/engine.wasm');

const wabt = await wabtInit();
const source = await readFile(sourcePath, 'utf8');
const module = wabt.parseWat('engine.wat', source);

try {
  module.resolveNames();
  module.validate();
  const { buffer } = module.toBinary({ log: false, write_debug_names: false });
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, buffer);
  console.log(`engine.wasm built (${buffer.length} bytes)`);
} finally {
  module.destroy();
}
