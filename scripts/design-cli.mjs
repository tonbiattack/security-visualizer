#!/usr/bin/env node
/**
 * 設計プロファイルの CLI。
 *
 * サイトと同じ TypeScript の判定ロジックを Vite の SSR ローダー経由で読み込み、
 * ブラウザを開かずにチェックリストと Before/After 比較を再現する。
 *
 * 使い方:
 *   node scripts/design-cli.mjs review design.json
 *   node scripts/design-cli.mjs compare before.json after.json
 *   node scripts/design-cli.mjs review design.json --json
 *
 * 実際の診断は行わない。入力した前提だけを使う学習用の出力。
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

function usage() {
  console.error('usage: design-cli.mjs review <profile.json> [--json] | compare <before.json> <after.json> [--json]');
  process.exit(2);
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    console.error(`読み込めません: ${path}: ${error.message}`);
    process.exit(2);
  }
}

const [command, ...rest] = process.argv.slice(2);
const asJson = rest.includes('--json');
const files = rest.filter((arg) => !arg.startsWith('--'));
if (!command || files.length === 0) usage();

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const review = await server.ssrLoadModule('/src/lib/review.ts');
  const compare = await server.ssrLoadModule('/src/lib/compare.ts');

  if (command === 'review') {
    const input = readJson(files[0]);
    const checked = review.validateProfile(input);
    if (!checked.ok) {
      console.error('入力が不正です: ' + checked.errors.join(' / '));
      process.exit(1);
    }
    const result = review.reviewDesign(checked.profile);
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(review.reviewToMarkdown(result));
    }
  } else if (command === 'compare') {
    if (files.length < 2) usage();
    const before = readJson(files[0]);
    const after = readJson(files[1]);
    for (const [name, input] of [
      ['before', before],
      ['after', after],
    ]) {
      const checked = review.validateProfile(input);
      if (!checked.ok) {
        console.error(`${name} の入力が不正です: ` + checked.errors.join(' / '));
        process.exit(1);
      }
    }
    const result = compare.compareDesign({ ...before, defenses: before.defenses ?? [] }, { ...after, defenses: after.defenses ?? [] });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(compare.compareToMarkdown(result));
    }
  } else {
    usage();
  }
} finally {
  await server.close();
}
