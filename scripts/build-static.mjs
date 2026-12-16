/**
 * 教材ごとの静的な入口ページを作る（日本語 / 英語）。
 *
 * アプリ本体はハッシュルーティングの SPA なので、クローラーやチャットのプレビューには
 * 教材ごとの URL（/lessons/<slug>/ と /en/lessons/<slug>/）を用意する。ページ自体は
 * OGP と hreflang を返し、ブラウザでは同じ教材へ転送するだけ。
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

function alternates(jaUrl, enUrl) {
  return `<link rel="alternate" hreflang="ja" href="${jaUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${jaUrl}">`;
}

function lessonPage(lesson, lang) {
  const en = lang === 'en';
  const url = en ? `${SITE}/en/lessons/${lesson.slug}/` : `${SITE}/lessons/${lesson.slug}/`;
  const jaUrl = `${SITE}/lessons/${lesson.slug}/`;
  const enUrl = `${SITE}/en/lessons/${lesson.slug}/`;
  const image = `${SITE}/og/${lesson.slug}.png`;
  const title = en ? lesson.en.title : lesson.title;
  const summary = en ? lesson.en.summary : lesson.summary;
  const tags = en ? lesson.en.tags : lesson.tags;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: title,
    description: summary,
    url,
    inLanguage: lang,
    educationalLevel: en ? 'Beginner to intermediate' : '入門〜中級',
    isPartOf: { '@type': 'WebSite', name: 'Security Visualizer', url: `${SITE}/` },
    keywords: (tags ?? []).join(', '),
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(`${title} — Security Visualizer`)}</title>
<meta name="description" content="${escapeHtml(summary)}">
<link rel="canonical" href="${url}">
${alternates(jaUrl, enUrl)}
<meta property="og:type" content="article">
<meta property="og:site_name" content="Security Visualizer">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(summary)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${en ? 'en_US' : 'ja_JP'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(summary)}">
<meta name="twitter:image" content="${image}">
<script type="application/ld+json">${jsonLd}</script>
<script>location.replace('../../#/lessons/${lesson.slug}')</script>
<style>body{margin:0;padding:48px 24px;background:#f4f1ea;color:#1e1f22;font-family:"Yu Mincho",serif;line-height:1.85}main{max-width:720px;margin:0 auto}a{color:#b3261e}</style>
</head>
<body>
<main>
<p><a href="../../">Security Visualizer</a></p>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(summary)}</p>
<p><a href="../../#/lessons/${lesson.slug}">${en ? 'Open the lesson' : '教材を開く'}</a></p>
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
  for (const lang of ['ja', 'en']) {
    const target =
      lang === 'en'
        ? path.join(distDir, 'en', 'lessons', lesson.slug, 'index.html')
        : path.join(distDir, 'lessons', lesson.slug, 'index.html');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, lessonPage(lesson, lang), 'utf8');
    if (!fs.existsSync(target)) throw new Error(`${target} を書き込めませんでした`);
  }
}

const ROUTES = [
  ['findings', '逆引き検索', '診断の指摘名から、対応する教材へ逆引きできます。', 'Finding finder', 'Look up lessons from the names of findings in a security report.'],
  ['risk', 'リスク判定', '構成の条件から、危険性の成立条件と残存リスクを整理します。', 'Risk assessment', 'Work out when a weakness holds and what risk remains, from the conditions of your setup.'],
  ['practice', '実務で使う', '構成シミュレーション、設計レビュー、比較、事例、クイズをまとめています。', 'Use it at work', 'Architecture simulation, design review, comparison, case studies and quizzes.'],
  ['practice/architecture', '構成シミュレーター', 'リクエストがどの層を通過するかを並べて、確認点を整理します。', 'Architecture simulator', 'Place the layers a request passes through and see what to check.'],
  ['practice/defenses', '防御策比較', '同じ弱点に対する対策を、効く範囲と残る穴で比べます。', 'Defenses compared', 'Compare defenses for the same weakness by coverage and gaps.'],
  ['practice/triage', '指摘の整理', '診断ツールの指摘を、確認・優先度・説明の形に整理します。', 'Triage findings', 'Turn scanner findings into checks, priorities and explanations.'],
  ['practice/chains', '影響の連鎖', '単体では小さい弱点が、組み合わさると何になるかを確認します。', 'Impact chains', 'See what small weaknesses become when combined.'],
  ['practice/owners', '担当ロール', '誰が確認し、誰が直すのかを分けて整理します。', 'Owners', 'Separate who checks from who fixes.'],
  ['practice/owasp', 'OWASP 対応表', 'OWASP Top 10 と教材・確認項目の対応を確認します。', 'OWASP map', 'Map OWASP Top 10 categories to lessons and checks.'],
  ['practice/search', '横断検索', '教材・ツール・確認項目をまとめて検索します。', 'Cross search', 'Search lessons, tools and checks in one place.'],
  ['practice/languages', '言語別セキュア実装例', 'SQL インジェクション・認可・入力検証・SSRF・エラー処理と秘密管理を、Go・Java・TypeScript・Python の安全な実装で比べます。', 'Secure examples by language', 'Compare safe implementations in Go, Java, TypeScript and Python across five security themes.'],
  ['practice/layers', 'レイヤー別セキュリティ構成', 'Web / API・クラウド・AI エージェントの 3 つの架空構成を、層ごとの責任・信頼境界・対策の位置づけと判断問題で学びます。', 'Layered security architecture', 'Follow three fictional systems—web / API, cloud and AI agent—layer by layer with responsibilities, trust boundaries and judgement questions.'],
  ['practice/scenarios', '総合シナリオ演習', '架空の構成図・ログ・診断指摘から、信頼境界・リスク・対策の位置づけ・追加確認を判断します。', 'Scenario exercises', 'Judge trust boundaries, risk, what a change does and what to confirm from fictional systems.'],
  ['review', '設計レビューチェックリスト', '構成の条件から、確認項目・理由・確認方法・出典をまとめます。', 'Design review checklist', 'Checks, reasons, methods and sources for your architecture.'],
  ['compare', 'Before / After 残存リスク比較', '変更前後の構成と対策を比べ、残るリスクを整理します。', 'Before / after risk comparison', 'Compare the setup before and after a change and see what risk remains.'],
  ['build', '構成図ビルダー', '要素を並べてリクエストの流れを整理し、確認点を表示します。', 'Diagram builder', 'Arrange the elements and trace the request path, with checks along the way.'],
  ['cases', '公開情報で知られる事故ケース', '確認できたことと不明なことを分けて、事故の型を読みます。', 'Public incident cases', 'Read incident patterns while separating what is known from what is not.'],
  ['cves', 'CVE・CWE の参照', '代表的な CVE と CWE を、教材への導線つきで整理しています。', 'CVE and CWE reference', 'Representative CVEs and CWEs, linked to lessons.'],
  ['cases/quiz', '事故ケーススタディ', '公開情報で確認できたことだけを根拠に、最初の確認を選ぶ 15 問。', 'Incident case study', 'Ten questions on what to check first, grounded only in public disclosures.'],
  ['cases/compare', '事故から学ぶ仮想 Before / After', '公開情報の事実を確認し、教材用の架空の対策で前後を比べます。実際に防げたとは断定しません。', 'Virtual before / after from incidents', 'Read the published facts, then compare a fictional measure. It does not claim the incident would have been prevented.'],
  ['cases/lessons', '事故の教訓タグから横断学習', '実在事故の持ち帰りをタグで分類し、関連する事故・教材・設計レビュー項目・クイズを横断して辿ります。', 'Cross-cutting learning from incident lesson tags', 'Classify incident takeaways by tag and follow related incidents, lessons, design review items and quizzes.'],
  ['cases/timeline', '実在事故の年代別年表', '複数の実在事故を発生日・発覚日・公表日・続報に分けて年代・月別に俯瞰します。', 'Chronology of real incidents', 'View multiple real incidents by year and month, separating occurrence, detection, disclosure and follow-ups.'],
  ['cases/compare-incidents', '同種の実在事故を企業横断で比較', '事故種別・信頼境界・原因・影響・対応・教訓を企業をまたいで比較し、同一イベントの重複集計を避けます。', 'Compare similar real incidents across companies', 'Compare kind, trust boundary, cause, impact, response and lessons across companies without double-counting the same event.'],
  ['quiz', '実務クイズ', '状況に対して、まず何を確認するかを問うクイズです。', 'Practice quiz', 'Quiz yourself on what to check first in a given situation.'],
  ['roadmap', '学習ロードマップ', '読む順の候補と、教材ごとの進捗をまとめています。順番は強制ではありません。', 'Learning roadmap', 'Suggested reading order with per-lesson progress. The order is not enforced.'],
  ['syllabus', '支援士試験 対応表', '情報処理安全確保支援士試験のシラバスと教材の対応を整理しています。', 'Specialist exam mapping', 'Map the Information Security Specialist Examination syllabus to lessons.'],
  ['sources', '更新運用', '実在事故・CVE の最終確認日、更新停滞、編集待ち、訂正履歴をまとめています。', 'Update operations', 'Last-checked dates, stale items, the editorial queue and the correction log for real incidents and CVEs.'],
  ['mastery', '習熟度マップ', '教材の進捗とクイズ履歴から、カテゴリ別の回答数・正答率・復習先をまとめています。', 'Mastery map', 'Lesson progress and quiz history by category, with answers, correct rates and review links.'],
  ['graph', '教材の関連図', '教材どうしの前提知識・関連概念・発展教材・演習の連鎖を表示します。', 'Lesson graph', 'Prerequisites, related concepts, follow-on lessons and practice chains between lessons.'],
  ['glossary', '用語集', '教材本文で説明している用語を、1 文の定義と教材への導線でまとめています。', 'Glossary', 'Terms explained in the lessons, with one-sentence definitions and links to the lessons.'],
  ['about', 'この教材について', '方針・使い方・出典・限界をまとめています。', 'About this site', 'Policy, how to use it, sources and limits.'],
];

function stubPage(route, lang, title, description) {
  const up = route.split('/').map(() => '..').join('/') + '/';
  const en = lang === 'en';
  const url = en ? `${SITE}/en/${route}/` : `${SITE}/${route}/`;
  const jaUrl = `${SITE}/${route}/`;
  const enUrl = `${SITE}/en/${route}/`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(`${title} | Security Visualizer`)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${url}">
${alternates(jaUrl, enUrl)}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Security Visualizer">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${en ? 'en_US' : 'ja_JP'}">
<script>location.replace('${up}#/${route}')</script>
<style>body{margin:0;padding:48px 24px;background:#f4f1ea;color:#1e1f22;font-family:"Yu Mincho",serif;line-height:1.85}main{max-width:720px;margin:0 auto}a{color:#b3261e}</style>
</head>
<body>
<main>
<p><a href="${up}">Security Visualizer</a></p>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(description)}</p>
<p><a href="${up}#/${route}">${en ? 'Open' : '開く'}</a></p>
</main>
</body>
</html>
`;
}

for (const [route, jaTitle, jaDescription, enTitle, enDescription] of ROUTES) {
  for (const lang of ['ja', 'en']) {
    const target = lang === 'en' ? path.join(distDir, 'en', route, 'index.html') : path.join(distDir, route, 'index.html');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(
      target,
      stubPage(route, lang, lang === 'en' ? enTitle : jaTitle, lang === 'en' ? enDescription : jaDescription),
      'utf8',
    );
  }
}

// 英語の入口（/en/）。SPA の index.html を英語メタデータに差し替えて複製する。
const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) throw new Error('dist/index.html が見つかりません。');
let indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
const EN_TITLE = 'Security Visualizer — learn web security with diagrams';
const EN_DESCRIPTION =
  'Diagrams and in-browser simulations for web security: XSS, CSRF, SQL injection, TLS, CORS, JWT and more, shown before and after the fix.';
indexHtml = indexHtml
  .replace('<html lang="ja">', '<html lang="en">')
  .replace(/<title>.*?<\/title>/, `<title>${EN_TITLE}</title>`)
  .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${EN_DESCRIPTION}$2`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${EN_TITLE}$2`)
  .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${EN_DESCRIPTION}$2`)
  .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}/en/$2`)
  .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}/en/$2`)
  .replace(/(<meta property="og:locale" content=")[^"]*(")/, '$1en_US$2')
  .replace(
    /<link rel="alternate" type="application\/atom\+xml"[^\n]*\n\s*<link rel="alternate" type="application\/atom\+xml"[^\n]*/,
    `<link rel="alternate" type="application/atom+xml" title="Security Visualizer updates (English)" href="${SITE}/feed-en.xml" />`,
  );
fs.mkdirSync(path.join(distDir, 'en'), { recursive: true });
fs.writeFileSync(path.join(distDir, 'en', 'index.html'), indexHtml, 'utf8');

const pairs = [
  [`${SITE}/`, `${SITE}/en/`],
  ...lessons.map((lesson) => [`${SITE}/lessons/${lesson.slug}/`, `${SITE}/en/lessons/${lesson.slug}/`]),
  ...ROUTES.map(([route]) => [`${SITE}/${route}/`, `${SITE}/en/${route}/`]),
];
const urls = pairs.flatMap(([jaUrl, enUrl]) =>
  [jaUrl, enUrl].map(
    (url) => `  <url>
    <loc>${url}</loc>
    <xhtml:link rel="alternate" hreflang="ja" href="${jaUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${jaUrl}"/>
  </url>`,
  ),
);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  'utf8',
);

const translated = lessons.filter((lesson) => lesson.en.translated).length;
console.log(
  `static pages: ${lessons.length} lessons × 2 languages (${translated} with translated bodies), sitemap ${pairs.length * 2} URLs`,
);

