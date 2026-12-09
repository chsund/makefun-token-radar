import { cpSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildRadar } from './lib/model.ts';
import type { Snapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const options = new Map<string, string>();
for (let i = 2; i < process.argv.length; i++) {
  const argument = process.argv[i];
  const equals = argument.indexOf('=');
  const flag = equals < 0 ? argument : argument.slice(0, equals);
  const value = equals < 0 ? process.argv[++i] : argument.slice(equals + 1);
  if (!['--input', '--output'].includes(flag) || !value || value.startsWith('--')) {
    throw new Error('Usage: node main.ts [--input <file|directory>] [--output <directory>]');
  }
  options.set(flag, value);
}

const input = options.get('--input') ?? '/input/snapshot.json';
const output = options.get('--output') ?? process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputFile = statSync(input).isDirectory() ? join(input, 'snapshot.json') : input;
const snapshot: Snapshot = JSON.parse(readFileSync(inputFile, 'utf8'));
const radar = buildRadar(snapshot);

mkdirSync(output, { recursive: true });
for (const folder of ['dashboard', 'screenshots']) {
  cpSync(new URL(folder, import.meta.url), join(output, folder), { recursive: true });
}
writeFileSync(join(output, 'board.json'), JSON.stringify({ rows: radar.rows }) + '\n');
writeFileSync(join(output, 'data.js'), 'window.RADAR = ' + JSON.stringify(radar) + ';\n');
const dossier = buildDossier(output, {
  text_max_bytes: 65_536,
  dashboard: { max_files: 400, max_bytes: 4_194_304 },
  screenshots: { max: 4, max_bytes: 524_288 },
});
if (dossier.byteLength > 1.5 * 1024 * 1024) throw new Error('Dossier exceeds the 1.5 MiB gate limit');
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Wrote ${radar.rows.length} ranked protocols to ${output}`);
