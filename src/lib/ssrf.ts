export interface Target {
  id: string;
  label: string;
  url: string;
  host: string;
  ip: string;
  internal: boolean;
  note: string;
}

export const TARGETS: Target[] = [
  {
    id: 'public-api',
    label: '公開 API',
    url: 'https://api.example.com/v1/avatar?url=',
    host: 'api.example.com',
    ip: '203.0.113.10',
    internal: false,
    note: '外部に公開された API。許可リストに含める対象。',
  },
  {
    id: 'cdn',
    label: 'CDN',
    url: 'https://cdn.example.net/static/',
    host: 'cdn.example.net',
    ip: '203.0.113.20',
    internal: false,
    note: '画像配信などの公開ホスト。',
  },
  {
    id: 'metadata',
    label: 'クラウドのメタデータ',
    url: 'http://169.254.169.254/latest/meta-data/iam/security-credentials/',
    host: '169.254.169.254',
    ip: '169.254.169.254',
    internal: true,
    note: 'リンクローカルアドレス。クラウドでは一時認証情報が置かれることがある。',
  },
  {
    id: 'internal-api',
    label: '社内 API',
    url: 'http://internal.example.local/admin/users',
    host: 'internal.example.local',
    ip: '10.0.0.5',
    internal: true,
    note: 'プライベートアドレス。外部からは到達できないはずのホスト。',
  },
  {
    id: 'localhost',
    label: '自分自身（localhost）',
    url: 'http://127.0.0.1:8080/admin',
    host: '127.0.0.1',
    ip: '127.0.0.1',
    internal: true,
    note: 'ループバックアドレス。管理画面が待ち受けていることがある。',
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

export function evaluateFetch(rawUrl: string, policy: FetchPolicy): FetchOutcome {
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
      explanation: 'URL として解釈できません。',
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
      explanation: 'http と https 以外のスキームは拒否します。',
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
      explanation: '許可リストに無いホストのため、接続前に拒否しました。',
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
      explanation: '内部ネットワークへの経路が無いため、名前解決はできても接続できません。',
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
      ? '内部ホストへ到達しました。応答がそのまま利用者に返ると、内部情報の読み出しになります。'
      : '許可された公開ホストへ接続しました。',
  };
}
