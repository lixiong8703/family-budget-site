// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Authored for this entry: the brief promises a site that works fully offline, so before anything is
// handed in, walk the copied app/ tree and refuse the run if any text file pulls a resource over the
// network (an external src/href, a CSS url() or a fetch to an absolute URL), or if the site is missing
// the pieces it cannot work without (a localStorage store somewhere in its own files — the site is
// split as index.html for structure, styles.css for presentation and app.js for behaviour — and a
// record form on its entry page).
const TEXT_EXTS = new Set(['.html', '.js', '.css', '.json', '.txt', '.svg']);
const EXTERNAL_PATTERNS = [
  /(?:src|href)\s*=\s*["']https?:\/\//i,
  /url\(\s*["']?https?:\/\//i,
  /fetch\(\s*["']https?:\/\//i,
];

function listFiles(dir, base = dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...listFiles(path, base));
    else found.push({ path, rel: path.slice(base.length + 1), bytes: statSync(path).size });
  }
  return found;
}

function verifySite(appDir) {
  const files = listFiles(appDir);
  if (files.length === 0) throw new Error('verifySite: app/ copied nothing');
  const problems = [];
  let textBytes = 0;
  let touchesLocalStorage = false;
  for (const file of files) {
    if (!TEXT_EXTS.has(extname(file.rel).toLowerCase())) continue;
    const text = readFileSync(file.path, 'utf8');
    textBytes += text.length;
    if (text.includes('localStorage')) touchesLocalStorage = true;
    for (const pattern of EXTERNAL_PATTERNS) {
      if (pattern.test(text)) problems.push(`${file.rel} loads an external resource (${pattern.source})`);
    }
    if (file.rel === 'index.html') {
      if (!/<form/i.test(text)) problems.push('index.html has no form to enter a record with');
    }
  }
  if (!touchesLocalStorage) problems.push('no file in app/ touches localStorage');
  if (problems.length > 0) throw new Error(`verifySite refused the run:\n  ${problems.join('\n  ')}`);
  return { files: files.length, bytes: files.reduce((sum, f) => sum + f.bytes, 0), textBytes };
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Verify the copy that was just handed in (not the source tree), and leave the report beside the
// dossier, outside app/, so the dossier's own account of the site stays exactly the library's.
const report = verifySite(join(out, 'app'));
writeFileSync(join(out, 'build-report.json'), JSON.stringify(report, null, 2));
console.log(`verifySite: ${report.files} app file(s), ${report.bytes} bytes, no external resources`);
