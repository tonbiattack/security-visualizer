import type { Lang } from './i18n';

export type RedirectValidation = 'none' | 'startsWith-slash' | 'allowlist' | 'parsed';

export interface RedirectResult {
  target: string;
  destination: string;
  blocked: boolean;
  verdict: 'ok' | 'bad';
  explanation: string;
}

const ALLOWED_PATHS = ['/settings', '/dashboard', '/help', '/login'];
const APP_ORIGIN = 'https://app.example';

function safeDestination(target: string): string {
  if (/^\/\//.test(target) || /^\\/.test(target) || /^\/\\/.test(target)) {
    return target.startsWith('//') ? `https:${target}` : 'https://evil.example/';
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return target;
  if (target.startsWith('/')) return `${APP_ORIGIN}${target}`;
  return `${APP_ORIGIN}/${target}`;
}

export function evaluateRedirect(target: string, validation: RedirectValidation, lang: Lang = 'ja'): RedirectResult {
  const en = lang === 'en';

  if (validation === 'none') {
    return {
      target,
      destination: safeDestination(target),
      blocked: false,
      verdict: 'bad',
      explanation: en
        ? 'The supplied value is set on the Location header as it is.'
        : '入力された値をそのまま Location ヘッダーに設定しています。',
    };
  }

  if (validation === 'startsWith-slash') {
    const allowed = target.startsWith('/');
    return {
      target,
      destination: safeDestination(target),
      blocked: !allowed,
      verdict: allowed ? 'ok' : 'bad',
      explanation: allowed
        ? en
          ? 'Only the leading `/` is checked. `//evil.example` and `/\\evil.example` are interpreted by browsers as another host, so this check alone is not enough.'
          : '`/` で始まることだけを確認しています。`//evil.example` や `/\\evil.example` はブラウザが別ホストとして解釈するため、この確認だけでは不十分です。'
        : en
          ? 'Rejected because it does not start with `/`.'
          : '先頭が `/` でないため拒否しました。',
    };
  }

  if (validation === 'allowlist') {
    const allowed = ALLOWED_PATHS.includes(target);
    return {
      target,
      destination: safeDestination(target),
      blocked: !allowed,
      verdict: allowed ? 'ok' : 'bad',
      explanation: allowed
        ? en
          ? 'Only fixed in-app paths are allowed.'
          : 'アプリ内の固定パスだけを許可しています。'
        : en
          ? 'Rejected because it is not in the fixed allowlist.'
          : '固定の許可リストに無いため拒否しました。',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(target, APP_ORIGIN);
  } catch {
    return {
      target,
      destination: en ? '(unparseable URL)' : '(解釈できない URL)',
      blocked: true,
      verdict: 'bad',
      explanation: en
        ? 'Rejected because it cannot be parsed as a URL.'
        : 'URL として解釈できないため拒否しました。',
    };
  }
  const sameOrigin = parsed.origin === APP_ORIGIN;
  const hasUserInfo = parsed.username !== '' || parsed.password !== '';
  const protocolAllowed = parsed.protocol === 'https:';
  const accepted = sameOrigin && !hasUserInfo && protocolAllowed && target.startsWith('/') && !/^\/(\/|\\)/.test(target);
  return {
    target,
    destination: accepted ? parsed.href : safeDestination(target),
    blocked: !accepted,
    verdict: accepted ? 'ok' : 'bad',
    explanation: accepted
      ? en
        ? 'The value is parsed as a URL and checked for same origin, https, no user information and no leading `//`.'
        : 'URL として解釈し、同一オリジン・https・ユーザー情報なし・`//` で始まらないことを確認しています。'
      : en
        ? 'Rejected because parsing found another origin, a dangerous scheme or user information.'
        : '解析の結果、別オリジン・危険なスキーム・ユーザー情報付きのいずれかに該当したため拒否しました。',
  };
}

export const REDIRECT_EXAMPLES = [
  { label: 'アプリ内', labelEn: 'In-app', value: '/settings' },
  { label: 'プロトコル相対', labelEn: 'Protocol-relative', value: '//evil.example/phish' },
  { label: 'バックスラッシュ', labelEn: 'Backslash', value: '/\\evil.example/phish' },
  { label: 'ユーザー情報', labelEn: 'User information', value: 'https://app.example@evil.example/' },
  { label: 'javascript', labelEn: 'javascript', value: 'javascript:alert(1)' },
];
