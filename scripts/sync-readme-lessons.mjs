/**
 * README の教材一覧・件数と、教材レジストリ / カテゴリ / 翻訳状況 / レビュー記録を照合する。
 *
 *   node scripts/sync-readme-lessons.mjs           README.md / README.en.md の一覧を書き直す
 *   node scripts/sync-readme-lessons.mjs --check   差分・欠落・重複・件数の食い違いを検査する（CI 用）
 *
 * 教材メタデータの正本は src/data/lessons.ts（および各教材の Lesson オブジェクト）。
 * README 側はマーカーで囲んだ範囲だけを生成する。マーカーの外の段落は手で書く。
 */
import fs from 'node:fs';
import path from 'node:path';
import { readReadmeMeta } from './lesson-meta.mjs';

const TABLE_START = '<!-- lessons-table:start -->';
const TABLE_END = '<!-- lessons-table:end -->';
const COUNT_START = '<!-- lesson-count:start -->';
const COUNT_END = '<!-- lesson-count:end -->';
const FILES = {
  ja: { readme: 'README.md', review: 'docs/LESSON_REVIEW.md' },
  en: { readme: 'README.en.md', review: 'docs/LESSON_REVIEW.md' },
};

function escapeCell(text) {
  return String(text).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

export function buildTable(meta, lang) {
  const header =
    lang === 'ja'
      ? ['| # | 教材 | Slug | カテゴリ | 内容 |', '| --- | --- | --- | --- | --- |']
      : ['| # | Lesson | Slug | Category | Summary |', '| --- | --- | --- | --- | --- |'];
  const rows = meta.lessons.map((lesson, index) => {
    const title = lang === 'ja' ? lesson.title : lesson.en.title;
    const summary = lang === 'ja' ? lesson.summary : lesson.en.summary;
    const category = meta.categories[lang]?.[lesson.category]?.label ?? lesson.category;
    return `| ${index + 1} | ${escapeCell(title)} | \`${lesson.slug}\` | ${escapeCell(category)} | ${escapeCell(summary)} |`;
  });
  return [...header, ...rows].join('\n');
}

export function buildCount(meta, lang) {
  const lessons = meta.lessons.length;
  const categories = new Set(meta.lessons.map((lesson) => lesson.category)).size;
  return lang === 'ja'
    ? `- 教材数: ${lessons} 本 / ${categories} カテゴリ`
    : `- **${lessons} lessons** across ${categories} categories.`;
}

function replaceSection(text, startMarker, endMarker, content) {
  const start = text.indexOf(startMarker);
  const end = text.indexOf(endMarker);
  if (start < 0 || end < 0 || end < start) {
    throw new Error(`marker not found: ${startMarker} ... ${endMarker}`);
  }
  return (
    text.slice(0, start + startMarker.length) +
    '\n' +
    content +
    '\n' +
    text.slice(end)
  );
}

function section(text, startMarker, endMarker) {
  const start = text.indexOf(startMarker);
  const end = text.indexOf(endMarker);
  if (start < 0 || end < 0 || end < start) return null;
  return text
    .slice(start + startMarker.length, end)
    .replace(/\r\n/g, '\n')
    .replace(/^\s+|\s+$/g, '');
}

function checkTableSlugs(text, meta) {
  const errors = [];
  const slugs = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^\|\s*\d+\s*\|[^|]*\|\s*`([^`]+)`\s*\|/.exec(line);
    if (match) slugs.push(match[1]);
  }
  const known = new Set(meta.lessons.map((lesson) => lesson.slug));
  const seen = new Set();
  for (const slug of slugs) {
    if (!known.has(slug)) errors.push(`unknown slug in table: ${slug}`);
    if (seen.has(slug)) errors.push(`duplicate slug in table: ${slug}`);
    seen.add(slug);
  }
  const missing = [...known].filter((slug) => !seen.has(slug));
  if (missing.length) errors.push(`missing lessons in table: ${missing.join(', ')}`);
  return { slugs, errors };
}

function reviewedFromDocs(root) {
  const file = path.join(root, FILES.ja.review);
  if (!fs.existsSync(file)) return { count: 0, slugs: [], error: 'docs/LESSON_REVIEW.md not found' };
  const text = fs.readFileSync(file, 'utf8');
  const header = /対象:[\s\S]*?全\s*(\d+)\s*教材/.exec(text);
  const claimed = header ? Number(header[1]) : null;
  const slugs = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^\|\s*`?([a-z][a-z0-9-]*)`?\s*\|/.exec(line);
    if (match && !['教材', 'slug', 'Lesson'].includes(match[1])) slugs.push(match[1]);
  }
  const unique = [...new Set(slugs)];
  return { claimed, count: unique.length, slugs: unique };
}

function checkClaims(lang, text, meta, reviewed) {
  const errors = [];
  const total = meta.lessons.length;
  const translated = meta.lessons.filter((lesson) => lesson.en.translated).length;
  const patterns =
    lang === 'ja'
      ? [
          { name: 'translated', re: /全\s*(\d+)\s*本を英語化/g, expected: translated },
          { name: 'reviewed', re: /点検した\s*(\d+)\s*教材/g, expected: reviewed.count },
        ]
      : [
          { name: 'translated', re: /bodies of all (\d+) lessons are translated/g, expected: translated },
          { name: 'reviewed', re: /review of (\d+) lessons/gi, expected: reviewed.count },
        ];
  for (const { name, re, expected } of patterns) {
    for (const match of text.matchAll(re)) {
      const value = Number(match[1]);
      if (value !== expected) {
        errors.push(`${FILES[lang].readme}: ${name} claims ${value}, actual is ${expected}`);
      }
    }
  }
  if (translated !== total) {
    errors.push(`English bodies: ${translated}/${total} lessons have one (README must state the actual number)`);
  }
  return errors;
}

async function main() {
  const check = process.argv.includes('--check');
  const root = process.cwd();
  const meta = await readReadmeMeta(root);
  const errors = [];

  // 1. レジストリの重複・欠落
  const registrySlugs = meta.lessons.map((lesson) => lesson.slug);
  const dupSlugs = registrySlugs.filter((slug, index) => registrySlugs.indexOf(slug) !== index);
  if (dupSlugs.length) errors.push(`duplicate slugs in registry: ${[...new Set(dupSlugs)].join(', ')}`);
  for (const lesson of meta.lessons) {
    if (!meta.categories.ja[lesson.category] || !meta.categories.en[lesson.category]) {
      errors.push(`unknown category for ${lesson.slug}: ${lesson.category}`);
    }
    if (!lesson.title || !lesson.summary || !lesson.en.title || !lesson.en.summary) {
      errors.push(`empty title/summary for ${lesson.slug}`);
    }
  }

  const reviewed = reviewedFromDocs(root);
  if (reviewed.error) errors.push(reviewed.error);
  if (reviewed.claimed !== null && reviewed.claimed !== reviewed.count) {
    errors.push(
      `docs/LESSON_REVIEW.md claims ${reviewed.claimed} reviewed lessons but lists ${reviewed.count}`,
    );
  }
  const known = new Set(registrySlugs);
  for (const slug of reviewed.slugs) {
    if (!known.has(slug)) errors.push(`docs/LESSON_REVIEW.md lists unknown lesson: ${slug}`);
  }

  for (const lang of ['ja', 'en']) {
    const file = path.join(root, FILES[lang].readme);
    let text = fs.readFileSync(file, 'utf8');
    const table = buildTable(meta, lang);
    const count = buildCount(meta, lang);
    if (!check) {
      text = replaceSection(text, TABLE_START, TABLE_END, table);
      text = replaceSection(text, COUNT_START, COUNT_END, count);
      fs.writeFileSync(file, text);
      console.log(`updated ${FILES[lang].readme}: ${meta.lessons.length} lessons`);
      continue;
    }
    const actualTable = section(text, TABLE_START, TABLE_END);
    const actualCount = section(text, COUNT_START, COUNT_END);
    if (actualTable === null || actualCount === null) {
      errors.push(`${FILES[lang].readme}: lesson table/count markers not found`);
      continue;
    }
    if (actualTable !== table) {
      const a = actualTable.split(/\r?\n/);
      const b = table.split(/\r?\n/);
      const index = a.findIndex((line, i) => line !== b[i]);
      errors.push(
        `${FILES[lang].readme}: lesson table differs from the registry (first diff at row ${index + 1}; run \`npm run sync:readme\`)`,
      );
    }
    if (actualCount !== count) {
      errors.push(`${FILES[lang].readme}: lesson count is "${actualCount}", expected "${count}"`);
    }
    const { errors: tableErrors } = checkTableSlugs(actualTable, meta);
    errors.push(...tableErrors.map((message) => `${FILES[lang].readme}: ${message}`));
    errors.push(...checkClaims(lang, text, meta, reviewed));
  }

  if (check) {
    if (errors.length) {
      console.error('README/registry check failed:');
      for (const error of errors) console.error(` - ${error}`);
      process.exit(1);
    }
    console.log(
      `readme ok: ${meta.lessons.length} lessons, ${new Set(registrySlugs).size} unique slugs, ` +
        `${meta.lessons.filter((lesson) => lesson.en.translated).length} translated, ${reviewed.count} reviewed`,
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
