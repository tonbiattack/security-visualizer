/**
 * 教材単位の共有。
 *
 * 教材には静的な URL（/lessons/<slug>/）を持たせ、OGP と共有ボタンはその URL を使う。
 * アプリ内のルーティングはハッシュなので、静的ページは同じ教材へ転送するだけの入口になる。
 */

export const SITE_URL = 'https://tonbiattack.github.io/security-visualizer';

export const SITE_NAME = 'Security Visualizer';

/** 教材の静的な URL。OGP の og:url と共有ボタンで使う。言語ごとに入口が分かれる。 */
export function lessonUrl(slug: string, lang: 'ja' | 'en' = 'ja'): string {
  return lang === 'en' ? `${SITE_URL}/en/lessons/${slug}/` : `${SITE_URL}/lessons/${slug}/`;
}

/** 教材の OGP 画像。 */
export function lessonImageUrl(slug: string): string {
  return `${SITE_URL}/og/${slug}.png`;
}

/** クリップボードへコピーする。使えない環境では false を返す。 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 権限がない場合は下のフォールバックへ
    }
  }
  if (typeof document === 'undefined') return false;

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(area);
  return copied;
}
