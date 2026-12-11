/**
 * Builds a clean production upload directory in `dist/`, excluding
 * duplicate root .webp originals, tests/, backend/, scripts/, and docs.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');

const INCLUDE_FILES = [
  'index.html',
  'about.html',
  'courses.html',
  'team.html',
  'impact.html',
  'partnerships.html',
  'contact.html',
  '404.html',
  'robots.txt',
  'vercel.json'
];

const INCLUDE_DIRS = ['css', 'js', 'assets'];

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const file of INCLUDE_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, file));
  }
}

for (const dir of INCLUDE_DIRS) {
  const srcDir = path.join(ROOT, dir);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, path.join(DIST, dir), { recursive: true });
  }
}

console.log('Production bundle created in:', DIST);
