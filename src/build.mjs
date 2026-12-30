// Inlines src/*.js into a single self-contained index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), 'utf8');

let html = read('template.html');
html = html.replace('/*__TEXTURES__*/', read('textures.js'));
html = html.replace('/*__WORLD__*/', read('world.js'));
html = html.replace('/*__MAIN__*/', read('main.js'));

const out = join(here, '..', 'index.html');
writeFileSync(out, html, 'utf8');

// also emit a JS bundle outside the project for syntax checking:
//   node --check "$env:TEMP/cute-house-bundle.mjs"
const js = [read('textures.js'), read('world.js'), read('main.js')].join('\n');
writeFileSync(join(tmpdir(), 'cute-house-bundle.mjs'), js, 'utf8');
console.log('built', out, (html.length / 1024).toFixed(1) + ' KB');
