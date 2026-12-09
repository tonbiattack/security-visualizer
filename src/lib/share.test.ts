import { describe, expect, it } from 'vitest';
import { SITE_URL, copyText, lessonImageUrl, lessonUrl } from './share';

describe('share urls', () => {
  it('教材の URL は末尾スラッシュ付きの静的 URL', () => {
    expect(lessonUrl('xss')).toBe(`${SITE_URL}/lessons/xss/`);
  });

  it('OGP 画像は /og/<slug>.png', () => {
    expect(lessonImageUrl('jwt')).toBe(`${SITE_URL}/og/jwt.png`);
  });

  it('クリップボードが使えなければ false を返す（例外にしない）', async () => {
    await expect(copyText('https://example.com')).resolves.toBe(false);
  });
});
