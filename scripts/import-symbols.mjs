// Copies the Mulberry symbols listed in scripts/symbols.json into public/symbols/mulberry/<key>.svg
// Usage: node scripts/import-symbols.mjs <path-to-mulberry-symbols/EN>
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error('Give the path to the Mulberry Symbols EN folder.');
  process.exit(1);
}
const { mulberry } = JSON.parse(readFileSync(join(root, 'scripts/symbols.json'), 'utf8'));
const out = join(root, 'public/symbols/mulberry');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const missing = [];
for (const [key, file] of Object.entries(mulberry)) {
  const from = join(src, `${file}.svg`);
  if (!existsSync(from)) {
    missing.push(`${key} -> ${file}`);
    continue;
  }
  // Strip XML prolog, comments and metadata; keep the drawing as is.
  const svg = readFileSync(from, 'utf8')
    .replace(/<\?xml[^>]*>\s*/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
    .trim();
  writeFileSync(join(out, `${key}.svg`), svg + '\n');
}
writeFileSync(join(root, 'src/core/symbols/mulberry-keys.json'), JSON.stringify(Object.keys(mulberry).sort(), null, 0) + '\n');
if (missing.length) {
  console.error('Missing:\n' + missing.join('\n'));
  process.exit(1);
}
console.log(`Copied ${Object.keys(mulberry).length} symbols.`);
