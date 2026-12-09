/**
 * 教材ごとの OGP 画像（1200x630）を作る。
 *
 * `npm run og` で public/og/ に書き出す。画像はコミットして配信する（CI では生成しない）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { readLessons } from './lesson-meta.mjs';

const root = process.cwd();
const outDir = path.join(root, 'public', 'og');

const CATEGORY_LABEL = {
  network: '通信の保護',
  crypto: '暗号技術',
  browser: 'ブラウザの防御',
  cookie: 'Cookie と状態',
  appsec: 'Web アプリの脆弱性',
  auth: '認証と認可',
};

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function template({ eyebrow, title, summary, footer, width = 1200, height = 630 }) {
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${width}px; height: ${height}px; }
  body {
    background: #f4f1ea; color: #1e1f22;
    font-family: "Yu Mincho", "Hiragino Mincho ProN", serif;
    padding: 64px 72px 56px; display: flex; flex-direction: column;
    border-top: 10px solid #b3261e;
  }
  .eyebrow {
    font-family: "BIZ UDPGothic", "Segoe UI", sans-serif;
    font-size: 19px; letter-spacing: 0.14em; color: #6f6a62; margin: 0;
  }
  h1 { font-size: 56px; line-height: 1.3; margin: 30px 0 0; font-weight: 600; letter-spacing: 0.01em; }
  .summary { font-size: 23px; line-height: 1.85; color: #3b3c3f; margin: 24px 0 0; max-width: 960px; }
  .spacer { flex: 1; }
  .footer {
    display: flex; justify-content: space-between; align-items: baseline;
    border-top: 1px solid #c8c1b3; padding-top: 18px;
    font-family: "BIZ UDPGothic", "Segoe UI", sans-serif; font-size: 18px; color: #6f6a62;
  }
  .footer strong { color: #1e1f22; font-weight: 600; }
</style></head>
<body>
  <p class="eyebrow">${escapeHtml(eyebrow)}</p>
  <h1>${escapeHtml(title)}</h1>
  <p class="summary">${escapeHtml(summary)}</p>
  <div class="spacer"></div>
  <div class="footer"><span><strong>Security Visualizer</strong> — tonbiattack.github.io/security-visualizer</span><span>${escapeHtml(footer)}</span></div>
</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
fs.mkdirSync(outDir, { recursive: true });

const lessons = readLessons(root);
for (const lesson of lessons) {
  const html = template({
    eyebrow: `WEB セキュリティ教材 / ${CATEGORY_LABEL[lesson.category] ?? lesson.category}`,
    title: lesson.title,
    summary: lesson.summary,
    footer: `読了目安 ${lesson.minutes ?? 10} 分`,
  });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(outDir, `${lesson.slug}.png`) });
}

await page.setContent(
  template({
    eyebrow: 'WEB セキュリティ教材',
    title: '仕組みが分かると、対策は選べる。',
    summary: 'XSS、SQL インジェクション、TLS、CORS、JWT などを、図解とブラウザ内の模擬操作で確かめる教材集です。',
    footer: `${lessons.length} 教材`,
  }),
  { waitUntil: 'load' },
);
await page.screenshot({ path: path.join(outDir, 'home.png') });

await browser.close();
console.log(`og images: ${lessons.length + 1}`);
