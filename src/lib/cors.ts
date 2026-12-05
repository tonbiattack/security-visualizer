export type AllowOrigin = 'none' | 'origin' | 'wildcard';

export type RequestKind = 'simple-get' | 'simple-form-post' | 'json-post' | 'custom-header';

export interface CorsPolicy {
  allowOrigin: AllowOrigin;
  allowCredentials: boolean;
  allowMethods: string[];
  allowHeaders: string[];
}

export interface CorsResult {
  preflight: boolean;
  requestSent: boolean;
  readable: boolean;
  responseHeaders: string[];
  notes: string[];
  verdict: 'ok' | 'blocked' | 'warn';
  summary: string;
}

export const REQUEST_KINDS: { id: RequestKind; label: string; detail: string }[] = [
  { id: 'simple-get', label: '単純 GET', detail: 'fetch(url) の GET。単純リクエスト。' },
  {
    id: 'simple-form-post',
    label: 'フォーム POST',
    detail: 'Content-Type: application/x-www-form-urlencoded の POST。単純リクエスト。',
  },
  {
    id: 'json-post',
    label: 'JSON POST',
    detail: 'Content-Type: application/json。プリフライトが必要。',
  },
  {
    id: 'custom-header',
    label: '独自ヘッダー',
    detail: 'X-Api-Key などを付けるとプリフライトが必要。',
  },
];

export function evaluateCors(
  policy: CorsPolicy,
  request: { kind: RequestKind; withCredentials: boolean },
): CorsResult {
  const preflight = request.kind === 'json-post' || request.kind === 'custom-header';
  const notes: string[] = [];
  const responseHeaders: string[] = [];
  let allowOriginValue: string | null = null;

  if (policy.allowOrigin === 'wildcard') {
    allowOriginValue = '*';
    responseHeaders.push('Access-Control-Allow-Origin: *');
  } else if (policy.allowOrigin === 'origin') {
    allowOriginValue = 'https://app.example.com';
    responseHeaders.push(`Access-Control-Allow-Origin: ${allowOriginValue}`);
    responseHeaders.push('Vary: Origin');
  }

  if (policy.allowCredentials) {
    responseHeaders.push('Access-Control-Allow-Credentials: true');
  }

  if (preflight) {
    responseHeaders.push(`Access-Control-Allow-Methods: ${policy.allowMethods.join(', ')}`);
    responseHeaders.push(`Access-Control-Allow-Headers: ${policy.allowHeaders.join(', ')}`);
  }

  const wildcardWithCredentials = policy.allowOrigin === 'wildcard' && request.withCredentials;
  if (wildcardWithCredentials) {
    notes.push(
      'Access-Control-Allow-Origin: * と Credentials: true の組み合わせは、ブラウザが応答を拒否します。オリジンを明示的に返す必要があります。',
    );
  }

  const preflightPassed = policy.allowOrigin !== 'none' && !wildcardWithCredentials;
  const requestSent = preflight ? preflightPassed : true;

  if (!preflight) {
    notes.push(
      '単純リクエストはプリフライトなしで送信されます。CORS は「送信」を止める仕組みではありません。',
    );
  }

  const readable = policy.allowOrigin !== 'none' && !wildcardWithCredentials;
  if (!readable && requestSent) {
    notes.push('リクエストは送信されましたが、応答を JavaScript から読むことはできません。');
  }
  if (policy.allowOrigin === 'origin' && policy.allowCredentials) {
    notes.push('オリジンを固定して返す場合でも、許可リストとの照合をサーバー側で必ず行います。');
  }
  if (policy.allowOrigin === 'wildcard' && !request.withCredentials) {
    notes.push('認証情報を伴わない公開 API なら * でも成立しますが、機密情報を返す API では避けます。');
  }

  const verdict: CorsResult['verdict'] =
    policy.allowOrigin === 'none' || wildcardWithCredentials ? 'blocked' : 'ok';

  const summary = !readable
    ? '応答は JavaScript から読めません（ブラウザが遮断）。ただしリクエスト自体は送信済みです。'
    : request.withCredentials && policy.allowCredentials
      ? 'Cookie を伴うクロスオリジン応答を読み取れます。サーバー側の認可が前提です。'
      : 'クロスオリジン応答を読み取れます。';

  return {
    preflight,
    requestSent,
    readable,
    responseHeaders,
    notes,
    verdict,
    summary,
  };
}
