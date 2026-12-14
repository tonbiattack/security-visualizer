// 図解の短いデモ GIF を作る。Playwright で画面を録画し、ffmpeg で GIF に変換する。
// 使い方:
//   1. npm run preview（または npm run dev）を起動
//   2. node scripts/make-demo-gif.mjs [baseUrl] [lessonSlug]
//   例: node scripts/make-demo-gif.mjs http://localhost:4188 csrf
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.argv[2] ?? 'http://localhost:4188';
const slug = process.argv[3] ?? 'csrf';
const outDir = 'docs/media';
const workDir = 'tmp-demo-video';

const captions = {
  ja: '罠ページから正規サイトへ、利用者の意図しないリクエストが送られる',
  en: 'A trap page makes the browser send a request the user never intended',
};

mkdirSync(outDir, { recursive: true });
rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });

const browser = await chromium.launch();

for (const lang of ['ja', 'en']) {
  const context = await browser.newContext({
    viewport: { width: 1000, height: 680 },
    recordVideo: { dir: workDir, size: { width: 1000, height: 680 } },
    locale: lang === 'ja' ? 'ja-JP' : 'en-US',
  });
  await context.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    ['sv-lang', lang],
  );
  const page = await context.newPage();
  await page.goto(`${baseUrl}/#/lessons/${slug}`);
  await page.waitForSelector('.flow');

  // 字幕を画面下に固定表示する（GIF に焼き込む）
  await page.waitForTimeout(400);
  await page.evaluate((caption) => {
    const bar = document.createElement('div');
    bar.textContent = caption;
    bar.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:18px',
      'transform:translateX(-50%)',
      'max-width:min(860px, 90vw)',
      'padding:8px 16px',
      'border-radius:6px',
      'background:rgba(20,22,26,.86)',
      'color:#fff',
      'font:500 15px/1.6 system-ui, "Hiragino Sans", "Yu Gothic UI", sans-serif',
      'text-align:center',
      'z-index:2147483647',
      'pointer-events:none',
    ].join(';');
    document.body.append(bar);
  }, captions[lang]);

  const flow = page.locator('.flow');
  await flow.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -60));
  await page.waitForTimeout(300);

  const play = page.getByRole('button', { name: lang === 'ja' ? '再生' : 'Play' });
  if (await play.count()) await play.first().click();
  else await flow.click({ position: { x: 24, y: 24 } });

  await page.waitForTimeout(7600);
  await context.close();

  const video = readdirSync(workDir)
    .filter((name) => name.endsWith('.webm'))
    .sort()
    .at(-1);
  if (!video) throw new Error('録画ファイルが見つかりません');

  const gif = join(outDir, `${slug}-flow-${lang}.gif`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      join(workDir, video),
      '-ss',
      '4.4',
      '-t',
      '7.2',
      '-vf',
      'fps=10,scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=96[p];[s1][p]paletteuse=dither=bayer',
      '-loop',
      '0',
      gif,
    ],
    { stdio: 'ignore' },
  );
  rmSync(join(workDir, video), { force: true });
  console.log(`created ${gif}`);
}

await browser.close();
rmSync(workDir, { recursive: true, force: true });
