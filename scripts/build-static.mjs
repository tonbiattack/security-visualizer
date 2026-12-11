/**
 * 教材ごとの静的な入口ページを作る。
 *
 * アプリ本体はハッシュルーティングの SPA なので、クローラーやチャットのプレビューには
 * 教材ごとの URL（/lessons/<slug>/）を用意する。ページ自体は OGP を返し、ブラウザでは
 * 同じ教材へ転送するだけ。
 */
import fs from 'node:fs';
import path from 'node:path';
import { readLessons } from './lesson-meta.mjs';

const SITE = 'https://tonbiattack.github.io/security-visualizer';
const root = process.cwd();
const distDir = path.join(root, 'dist');

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function page(lesson) {
  const url = `${SITE}/lessons/${lesson.slug}/`;
  const image = `${SITE}/og/${lesson.slug}.png`;
  const title = `${lesson.title} — Security Visualizer`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title,
    description: lesson.summary,
    url,
    inLanguage: 'ja',
    educationalLevel: '入門〜中級',
    isPartOf: { '@type': 'WebSite', name: 'Security Visualizer', url: `${SITE}/` },
    keywords: (lesson.tags ?? []).join(', '),
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(lesson.summary)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Security Visualizer">
<meta property="og:title" content="${escapeHtml(lesson.title)}">
<meta property="og:description" content="${escapeHtml(lesson.summary)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(lesson.title)}">
<meta name="twitter:description" content="${escapeHtml(lesson.summary)}">
<meta name="twitter:image" content="${image}">
<script type="application/ld+json">${jsonLd}</script>
<script>location.replace('../../#/lessons/${lesson.slug}')</script>
<style>body{margin:0;padding:48px 24px;background:#f4f1ea;color:#1e1f22;font-family:"Yu Mincho",serif;line-height:1.85}main{max-width:720px;margin:0 auto}a{color:#b3261e}</style>
</head>
<body>
<main>
<p><a href="../../">Security Visualizer</a></p>
<h1>${escapeHtml(lesson.title)}</h1>
<p>${escapeHtml(lesson.summary)}</p>
<p><a href="../../#/lessons/${lesson.slug}">教材を開く</a></p>
</main>
</body>
</html>
`;
}

if (!fs.existsSync(distDir)) {
  throw new Error('dist が見つかりません。vite build の後に実行してください。');
}

const lessons = await readLessons(root);
for (const lesson of lessons) {
  const target = path.join(distDir, 'lessons', lesson.slug, 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, page(lesson), 'utf8');
  if (!fs.existsSync(target)) throw new Error(`${target} を書き込めませんでした`);
}

const ROUTES = [
  ['findings', '逆引き検索', '診断の指摘名から、対応する教材へ逆引きできます。'],
  ['risk', 'リスク判定', '構成の条件から、危険性の成立条件と残存リスクを整理します。'],
  ['practice', '実務で使う', '構成シミュレーション、設計レビュー、比較、事例、クイズをまとめています。'],
  ['review', '設計レビューチェックリスト', '構成の条件から、確認項目・理由・確認方法・出典をまとめます。'],
  ['compare', 'Before / After 残存リスク比較', '変更前後の構成と対策を比べ、残るリスクを整理します。'],
  ['build', '構成図ビルダー', '要素を並べてリクエストの流れを整理し、確認点を表示します。'],
  ['cases', '公開情報で知られる事故ケース', '確認できたことと不明なことを分けて、事故の型を読みます。'],
  ['quiz', '実務クイズ', '状況に対して、まず何を確認するかを問うクイズです。'],
  ['about', 'この教材について', '方針・使い方・出典・限界をまとめています。'],
];

function stubPage(route, title, description) {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} | Security Visualizer</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${SITE}/${route}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Security Visualizer">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${SITE}/${route}/">
<script>location.replace('../#/${route}')</script>
<style>body{margin:0;padding:48px 24px;background:#f4f1ea;color:#1e1f22;font-family:"Yu Mincho",serif;line-height:1.85}main{max-width:720px;margin:0 auto}a{color:#b3261e}</style>
</head>
<body>
<main>
<p><a href="../">Security Visualizer</a></p>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(description)}</p>
<p><a href="../#/${route}">開く</a></p>
</main>
</body>
</html>
`;
}

for (const [route, title, description] of ROUTES) {
  const target = path.join(distDir, route, 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, stubPage(route, title, description), 'utf8');
}

const urls = [
  `${SITE}/`,
  ...lessons.map((lesson) => `${SITE}/lessons/${lesson.slug}/`),
  ...ROUTES.map(([route]) => `${SITE}/${route}/`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  'utf8',
);

console.log(`static pages: ${lessons.length} lessons, sitemap ${urls.length} URLs`);
