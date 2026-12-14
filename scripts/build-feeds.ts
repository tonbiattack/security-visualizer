/**
 * Atom フィードを dist に書き出す。
 * `vite build` と `build-static.mjs` の後に実行する。
 */
import fs from 'node:fs';
import path from 'node:path';
import { atomFeed } from '../src/lib/feed.ts';

const SITE = 'https://tonbiattack.github.io/security-visualizer';
const distDir = path.join(process.cwd(), 'dist');
if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist が見つかりません。vite build の後に実行してください。');
}
const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

for (const [lang, file] of [
  ['ja', 'feed.xml'],
  ['en', 'feed-en.xml'],
]) {
  const xml = atomFeed({ lang, baseUrl: SITE, selfPath: `/${file}`, now });
  fs.writeFileSync(path.join(distDir, file), xml, 'utf8');
  console.log(`feed: ${file} (${lang})`);
}
