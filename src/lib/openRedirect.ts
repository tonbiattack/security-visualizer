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

export function evaluateRedirect(target: string, validation: RedirectValidation): RedirectResult {
  if (validation === 'none') {
    return {
      target,
      destination: safeDestination(target),
      blocked: false,
      verdict: 'bad',
      explanation: '入力された値をそのまま Location ヘッダーに設定しています。',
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
        ? '`/` で始まることだけを確認しています。`//evil.example` や `/\\evil.example` はブラウザが別ホストとして解釈するため、この確認だけでは不十分です。'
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
        ? 'アプリ内の固定パスだけを許可しています。'
        : '固定の許可リストに無いため拒否しました。',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(target, APP_ORIGIN);
  } catch {
    return {
      target,
      destination: '(解釈できない URL)',
      blocked: true,
      verdict: 'bad',
      explanation: 'URL として解釈できないため拒否しました。',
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
      ? 'URL として解釈し、同一オリジン・https・ユーザー情報なし・`//` で始まらないことを確認しています。'
      : '解析の結果、別オリジン・危険なスキーム・ユーザー情報付きのいずれかに該当したため拒否しました。',
  };
}

export const REDIRECT_EXAMPLES = [
  { label: 'アプリ内', value: '/settings' },
  { label: 'プロトコル相対', value: '//evil.example/phish' },
  { label: 'バックスラッシュ', value: '/\\evil.example/phish' },
  { label: 'ユーザー情報', value: 'https://app.example@evil.example/' },
  { label: 'javascript', value: 'javascript:alert(1)' },
];
