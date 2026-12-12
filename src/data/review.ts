/**
 * 教材の「鮮度」に関する情報。
 *
 * 教材は仕様と実装に依存するため、出典だけでなく「いつ内容を確認したか」も表示する。
 * 文章を直しただけでは確認日は更新せず、出典と本文を突き合わせて確認したときに更新する。
 */

/** 全教材の内容を最後に確認した日（YYYY-MM-DD）。 */
export const LAST_REVIEWED = '2026-12-09';

/** 定期見直しの間隔（月）。 */
export const REVIEW_CYCLE_MONTHS = 6;

/**
 * 確認できている範囲。実機で観測していないことを、していないと書く。
 */
export const REVIEW_SCOPE =
  '表示と模擬操作は Chromium 系ブラウザ（Playwright 同梱）で確認しています。Cookie の送信可否や ' +
  'CSP の適用など実ブラウザに依存する挙動は、仕様に基づくモデルとして再現しており、実機での送信を ' +
  '観測したものではありません。';

/**
 * 仕様変更で内容が古くなりやすい教材と、その理由。
 * ここに載っている教材は、参考資料の節に注意書きを出す。
 */
export const REVIEW_SCOPE_EN =
  'The layout and simulated interactions are checked in a Chromium-based browser (the one bundled with ' +
  'Playwright). Behaviour that depends on the real browser, such as whether a cookie is sent or a CSP is ' +
  'applied, is modelled from the specifications; it has not been observed on a real device.';

export const VOLATILE_LESSONS: Record<string, string> = {
  'cookie-attributes':
    'SameSite の既定値（Lax 化）やブラウザごとの扱いが変わってきた経緯があるため。',
  'same-origin-cors':
    'CORS のプリフライトや認証情報の扱いは、仕様改訂とブラウザ実装の差が大きいため。',
  'csp-clickjacking':
    'CSP のディレクティブは追加が続いており、ブラウザの対応状況も揃わないため。',
  jwt: '推奨されるアルゴリズムとライブラリの既定値が変わりやすいため。',
  'oauth-pkce': 'OAuth 2.1 や PKCE の推奨範囲が改訂され続けているため。',
  'session-fixation':
    'Cookie の属性とセッション管理の推奨（再生成のタイミング）が実装ごとに異なるため。',
};

export const VOLATILE_LESSONS_EN: Record<string, string> = {
  'cookie-attributes':
    'The SameSite default (now Lax) and per-browser handling have changed over time.',
  'same-origin-cors':
    'CORS preflight and credential handling differ a lot between spec revisions and browser implementations.',
  'csp-clickjacking':
    'CSP directives keep being added and browser support is uneven.',
  jwt: 'Recommended algorithms and library defaults change easily.',
  'oauth-pkce': 'OAuth 2.1 and the recommended scope of PKCE keep being revised.',
  'session-fixation':
    'Cookie attributes and session-management guidance (when to regenerate) differ per implementation.',
};

/** YYYY-MM-DD に月を加えた日付を返す。月末はその月の末日に丸める。 */
export function addMonths(isoDate: string, months: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error(`invalid date: ${isoDate}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));

  const yyyy = String(target.getUTCFullYear()).padStart(4, '0');
  const mm = String(target.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(target.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** 次回見直しの目安。 */
export function nextReviewDate(reviewedAt: string = LAST_REVIEWED): string {
  return addMonths(reviewedAt, REVIEW_CYCLE_MONTHS);
}

/** 見直し時期を過ぎているか。 */
export function isReviewDue(reviewedAt: string = LAST_REVIEWED, today: Date = new Date()): boolean {
  return today.toISOString().slice(0, 10) > nextReviewDate(reviewedAt);
}

/** 「2026-12-09」を「2026年12月9日」にする。 */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${year}年${month}月${day}日`;
}
