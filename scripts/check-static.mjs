/**
 * ビルド後の静的ページが日英そろっているかを確認する（CI 用）。
 *
 * build-static.mjs が落ちても気づけるように、生成物を直接検査する。
 * ここでは「ファイルがあること」「lang と canonical が正しいこと」
 * 「サイトマップに hreflang の相互参照があること」だけを見る。
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const SITE = 'https://tonbiattack.github.io/security-visualizer';
const errors = [];

function read(file) {
  const full = path.join(dist, file);
  if (!fs.existsSync(full)) {
    errors.push(`missing: ${file}`);
    return '';
  }
  return fs.readFileSync(full, 'utf8');
}

function expectHtml(file, lang, canonical) {
  const html = read(file);
  if (!html) return;
  if (!html.includes(`<html lang="${lang}"`)) errors.push(`lang != ${lang}: ${file}`);
  if (!html.includes(`<link rel="canonical" href="${canonical}"`)) errors.push(`canonical != ${canonical}: ${file}`);
  for (const alternate of ['ja', 'en', 'x-default']) {
    if (!html.includes(`hreflang="${alternate}"`)) errors.push(`hreflang ${alternate} missing: ${file}`);
  }
}

expectHtml('index.html', 'ja', `${SITE}/`);
expectHtml('en/index.html', 'en', `${SITE}/en/`);

const lessonDirs = fs.existsSync(path.join(dist, 'lessons'))
  ? fs.readdirSync(path.join(dist, 'lessons')).filter((name) => fs.statSync(path.join(dist, 'lessons', name)).isDirectory())
  : [];
if (lessonDirs.length === 0) errors.push('no lesson directories in dist/lessons');

for (const slug of lessonDirs) {
  expectHtml(`lessons/${slug}/index.html`, 'ja', `${SITE}/lessons/${slug}/`);
  expectHtml(`en/lessons/${slug}/index.html`, 'en', `${SITE}/en/lessons/${slug}/`);
}

const ROUTES = [
  'findings',
  'risk',
  'practice',
  'practice/architecture',
  'practice/defenses',
  'practice/triage',
  'practice/chains',
  'practice/owners',
  'practice/owasp',
  'practice/search',
  'practice/languages',
  'practice/layers',
  'practice/scenarios',
  'review',
  'compare',
  'build',
  'cases',
  'cves',
  'cases/quiz',
  'cases/compare',
  'cases/lessons',
  'cases/timeline',
  'cases/compare-incidents',
  'roadmap',
  'syllabus',
  'sources',
  'mastery',
  'graph',
  'glossary',
  'quiz',
  'about',
];
for (const route of ROUTES) {
  expectHtml(`${route}/index.html`, 'ja', `${SITE}/${route}/`);
  expectHtml(`en/${route}/index.html`, 'en', `${SITE}/en/${route}/`);
}

const sitemap = read('sitemap.xml');
if (sitemap) {
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = 2 * (1 + lessonDirs.length + ROUTES.length);
  if (urls.length !== expected) errors.push(`sitemap URLs: ${urls.length} (expected ${expected})`);
  if (!sitemap.includes('hreflang="en"')) errors.push('sitemap has no hreflang alternates');
  for (const url of urls) {
    if (!url.startsWith(SITE)) errors.push(`sitemap URL outside the site: ${url}`);
  }
}

// Atom フィード（日英）の検査: 必須要素、GUID の一意性、日付、リンク先。
for (const [file, lang] of [
  ['feed.xml', 'ja'],
  ['feed-en.xml', 'en'],
]) {
  const xml = read(file);
  if (!xml) continue;
  if (!xml.includes(`<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">`))
    errors.push(`feed lang != ${lang}: ${file}`);
  if (!xml.includes(`<id>${SITE}/${file}</id>`)) errors.push(`feed self id missing: ${file}`);
  const ids = [...xml.matchAll(/<entry>[\s\S]*?<id>([^<]+)<\/id>/g)].map((match) => match[1]);
  if (ids.length === 0) errors.push(`feed has no entries: ${file}`);
  if (new Set(ids).size !== ids.length) errors.push(`feed has duplicate ids: ${file}`);
  for (const id of ids) {
    if (!id.startsWith('tag:security-visualizer,')) errors.push(`feed id has no stable tag prefix: ${file} ${id}`);
  }
  const dates = [...xml.matchAll(/<(published|updated)>([^<]+)<\/\1>/g)].map((match) => match[2]);
  for (const date of dates) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(date)) errors.push(`feed date is not RFC 3339: ${file} ${date}`);
  }
  const links = [...xml.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  for (const link of links) {
    if (!link.startsWith(SITE)) errors.push(`feed link outside the site: ${file} ${link}`);
  }
}

for (const page of ['index.html', 'en/index.html']) {
  const html = read(page);
  if (html && !html.includes('type="application/atom+xml"')) errors.push(`feed discovery link missing: ${page}`);
}

if (errors.length > 0) {
  console.error('static page check failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`static pages ok: ${lessonDirs.length} lessons × 2, ${ROUTES.length} routes × 2, sitemap under ${SITE}/`);
