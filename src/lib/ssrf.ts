export type Lang = 'ja' | 'en';

export interface Target {
  id: string;
  label: string;
  labelEn: string;
  url: string;
  host: string;
  ip: string;
  internal: boolean;
  note: string;
  noteEn: string;
}

export const TARGETS: Target[] = [
  {
    id: 'public-api',
    label: '公開 API',
    labelEn: 'Public API',
    url: 'https://api.example.com/v1/avatar?url=',
    host: 'api.example.com',
    ip: '203.0.113.10',
    internal: false,
    note: '外部に公開された API。許可リストに含める対象。',
    noteEn: 'A publicly reachable API. A candidate for the allowlist.',
  },
  {
    id: 'cdn',
    label: 'CDN',
    labelEn: 'CDN',
    url: 'https://cdn.example.net/static/',
    host: 'cdn.example.net',
    ip: '203.0.113.20',
    internal: false,
    note: '画像配信などの公開ホスト。',
    noteEn: 'A public host such as an image CDN.',
  },
  {
    id: 'metadata',
    label: 'クラウドのメタデータ',
    labelEn: 'Cloud metadata',
    url: 'http://169.254.169.254/latest/meta-data/iam/security-credentials/',
    host: '169.254.169.254',
    ip: '169.254.169.254',
    internal: true,
    note: 'リンクローカルアドレス。クラウドでは一時認証情報が置かれることがある。',
    noteEn: 'A link-local address. Clouds may place temporary credentials there.',
  },
  {
    id: 'internal-api',
    label: '社内 API',
    labelEn: 'Internal API',
    url: 'http://internal.example.local/admin/users',
    host: 'internal.example.local',
    ip: '10.0.0.5',
    internal: true,
    note: 'プライベートアドレス。外部からは到達できないはずのホスト。',
    noteEn: 'A private address. A host that should not be reachable from outside.',
  },
  {
    id: 'localhost',
    label: '自分自身（localhost）',
    labelEn: 'Itself (localhost)',
    url: 'http://127.0.0.1:8080/admin',
    host: '127.0.0.1',
    ip: '127.0.0.1',
    internal: true,
    note: 'ループバックアドレス。管理画面が待ち受けていることがある。',
    noteEn: 'A loopback address. An admin screen may be listening there.',
  },
];

export const PUBLIC_HOSTS = new Set(['api.example.com', 'cdn.example.net']);

export interface FetchPolicy {
  /** 許可リスト方式で接続先を制限する。 */
  allowlist: boolean;
  /** サーバーを分離し、内部ネットワークへ到達できないようにする。 */
  networkIsolation: boolean;
}

export interface FetchOutcome {
  url: string;
  host: string;
  ip: string | null;
  internal: boolean;
  blockedBy: 'allowlist' | 'network-isolation' | 'scheme' | null;
  reachable: boolean;
  verdict: 'ok' | 'blocked' | 'bad';
  explanation: string;
}

function hostOf(raw: string): { host: string; scheme: string } | null {
  try {
    const url = new URL(raw);
    return { host: url.hostname.toLowerCase(), scheme: url.protocol };
  } catch {
    return null;
  }
}

function t(lang: Lang, ja: string, en: string): string {
  return lang === 'en' ? en : ja;
}

export function evaluateFetch(rawUrl: string, policy: FetchPolicy, lang: Lang = 'ja'): FetchOutcome {
  const parsed = hostOf(rawUrl);
  if (!parsed) {
    return {
      url: rawUrl,
      host: '',
      ip: null,
      internal: false,
      blockedBy: 'scheme',
      reachable: false,
      verdict: 'blocked',
      explanation: t(lang, 'URL として解釈できません。', 'This cannot be parsed as a URL.'),
    };
  }

  const known = TARGETS.find((t) => t.host === parsed.host);
  const ip = known?.ip ?? null;
  const internal =
    known?.internal ??
    (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(parsed.host) ||
      parsed.host === 'localhost');

  if (parsed.scheme !== 'http:' && parsed.scheme !== 'https:') {
    return {
      url: rawUrl,
      host: parsed.host,
      ip,
      internal,
      blockedBy: 'scheme',
      reachable: false,
      verdict: 'blocked',
      explanation: t(
        lang,
        'http と https 以外のスキームは拒否します。',
        'Schemes other than http and https are rejected.',
      ),
    };
  }

  if (policy.allowlist && !PUBLIC_HOSTS.has(parsed.host)) {
    return {
      url: rawUrl,
      host: parsed.host,
      ip,
      internal,
      blockedBy: 'allowlist',
      reachable: false,
      verdict: 'blocked',
      explanation: t(
        lang,
        '許可リストに無いホストのため、接続前に拒否しました。',
        'The host is not on the allowlist, so the request was rejected before connecting.',
      ),
    };
  }

  if (policy.networkIsolation && internal) {
    return {
      url: rawUrl,
      host: parsed.host,
      ip,
      internal,
      blockedBy: 'network-isolation',
      reachable: false,
      verdict: 'blocked',
      explanation: t(
        lang,
        '内部ネットワークへの経路が無いため、名前解決はできても接続できません。',
        'There is no route to the internal network, so it cannot connect even if the name resolves.',
      ),
    };
  }

  return {
    url: rawUrl,
    host: parsed.host,
    ip,
    internal,
    blockedBy: null,
    reachable: true,
    verdict: internal ? 'bad' : 'ok',
    explanation: internal
      ? t(
          lang,
          '内部ホストへ到達しました。応答がそのまま利用者に返ると、内部情報の読み出しになります。',
          'The internal host was reached. Returning its response to the user reads internal data.',
        )
      : t(lang, '許可された公開ホストへ接続しました。', 'The request connected to an allowed public host.'),
  };
}
