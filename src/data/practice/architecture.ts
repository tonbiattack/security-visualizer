import type { ArchFinding, ArchInput, ArchStatus } from '../../lib/practice';
import type { RiskTopicId } from '../../lib/risk';
import { RISK_TOPICS } from '../riskTopics';

type ArchTopicId = RiskTopicId | 'ssrf';
type Lang = 'ja' | 'en';

const SSRF_TOPIC = {
  id: 'ssrf' as const,
  title: 'SSRF（サーバー側からの外部接続）',
  titleEn: 'SSRF (server-side outbound requests)',
  lessonSlug: 'ssrf',
};

const CHECKS: Record<ArchTopicId, string[]> = {
  ssrf: ['接続先の検証方法と、リダイレクト・名前解決の追従を確認する。', 'クラウドのメタデータ設定と egress を確認する。'],
  'cookie-flags': ['認証 Cookie の属性を実応答で確認する。', 'HTTP の待受が残っていないか確認する。'],
  csrf: ['状態変更のエンドポイントで検証があるか確認する。', 'Cookie の SameSite を確認する。'],
  cors: ['許可オリジンの設定を確認する。', 'credentials の扱いを確認する。'],
  hsts: ['HTTP から HTTPS への転送と HSTS ヘッダを確認する。'],
  csp: ['応答ヘッダの CSP と frame-ancestors を確認する。'],
  idor: ['資源ごとの認可判定の有無を確認する。', 'テナント境界を跨げないか確認する。'],
  'sql-injection': ['クエリの組み立てに文字列連結が残っていないか確認する。'],
  traversal: ['パス解決後の照合と、エンコード変形の扱いを確認する。'],
  command: ['シェル経由の実行が残っていないか確認する。'],
  'error-leak': ['本番のエラー応答に内部情報が出ないか確認する。'],
  'session-fixation': ['ログイン成功時の ID 再生成を確認する。'],
  'open-redirect': ['遷移先の検証方法を確認する。'],
};

const CHECKS_EN: Record<ArchTopicId, string[]> = {
  ssrf: ['Check how destinations are validated and whether redirects and DNS are followed.', 'Check the cloud metadata configuration and egress.'],
  'cookie-flags': ['Check the attributes of the session cookie in the real response.', 'Check whether plain HTTP is still served.'],
  csrf: ['Check whether state-changing endpoints verify the request.', 'Check the cookie’s SameSite setting.'],
  cors: ['Check the allowed-origin configuration.', 'Check how credentials are handled.'],
  hsts: ['Check the HTTP-to-HTTPS redirect and the HSTS header.'],
  csp: ['Check the CSP and frame-ancestors response headers.'],
  idor: ['Check whether each resource is authorized.', 'Check whether the tenant boundary can be crossed.'],
  'sql-injection': ['Check whether string concatenation remains in query construction.'],
  traversal: ['Check validation after path resolution and how encoded variants are handled.'],
  command: ['Check whether execution through a shell remains.'],
  'error-leak': ['Check whether production error responses expose internal details.'],
  'session-fixation': ['Check that the ID is regenerated on successful login.'],
  'open-redirect': ['Check how the redirect destination is validated.'],
};

const INJECTION: RiskTopicId[] = ['sql-injection', 'traversal', 'command'];

function appReachable(input: ArchInput): boolean {
  if (input.backend === 'public') return true;
  return input.edge !== 'none' || input.exposure !== 'internet';
}

function baseStatus(topic: ArchTopicId, input: ArchInput, lang: Lang): { status: ArchStatus; reason: string } {
  const en = lang === 'en';
  const reach = appReachable(input);

  if (topic === 'ssrf') {
    if (!input.fetchesUrls) {
      return { status: 'hard', reason: en ? 'No feature fetches external URLs, so it is assumed not to apply.' : '外部 URL を取得する機能がないため、成立しない想定。' };
    }
    if (input.isolation === 'isolated') {
      return {
        status: 'conditional',
        reason: en
          ? 'Outbound traffic is isolated, but allowlist validation and DNS re-resolution still need checking.'
          : '外向き通信を分離しているが、許可リストの検証と DNS 再解決の扱いを確認する必要がある。',
      };
    }
    if (input.isolation === 'segmented') {
      return {
        status: 'conditional',
        reason: en
          ? 'Traffic is segmented, but paths within the same segment and already-allowed routes remain.'
          : 'セグメント分離はあるが、同一セグメント内や許可済みの経路は残る。',
      };
    }
    return {
      status: 'reachable',
      reason: en
        ? input.backend === 'private'
          ? 'The server can reach the internal network. A private placement does not mitigate SSRF.'
          : 'The public server can reach internal services and metadata.'
        : input.backend === 'private'
          ? 'サーバーから内部ネットワークへ到達し得る。プライベート配置は SSRF の緩和にならない。'
          : '公開サーバーから内部・メタデータへ到達し得る。',
    };
  }

  if (!reach) {
    return {
      status: 'hard',
      reason: en
        ? 'No edge and a non-public backend are assumed. Confirm there is no separate public path.'
        : 'エッジがなく、バックエンドも非公開の想定。ただし公開経路が別にないかは確認が必要。',
    };
  }

  const sessionTopics: RiskTopicId[] = ['cookie-flags', 'csrf', 'idor', 'session-fixation'];
  if (sessionTopics.includes(topic)) {
    if (input.auth === 'none') {
      return {
        status: 'conditional',
        reason: en
          ? 'With no in-app authentication, cookie-session dependency is reduced. Token handling still needs a separate check.'
          : '認証をアプリ内で持たない構成なら、Cookie セッションに依存する形は減る。トークン認証の扱いは別に確認する。',
      };
    }
    return {
      status: input.auth === 'oauth' ? 'conditional' : 'reachable',
      reason: en
        ? input.auth === 'oauth'
          ? 'Even when delegated to an external IdP, the app still makes session and authorization decisions.'
          : 'The app decides sessions and authorization, so implementation gaps affect this.'
        : input.auth === 'oauth'
          ? '外部 IdP に委譲しても、アプリ側のセッション・認可の判定は残る。'
          : 'アプリ側でセッションと認可を判定しているため、実装の不備が影響する。',
    };
  }

  if (INJECTION.includes(topic)) {
    return {
      status: input.edge === 'waf' ? 'conditional' : 'reachable',
      reason: en
        ? input.edge === 'waf'
          ? 'A WAF reduces known patterns, but the cause remains. Watch for bypassable encodings.'
          : 'The app that accepts input is reachable.'
        : input.edge === 'waf'
          ? 'WAF は既知のパターンを減らすが、原因は残る。回避可能な表現に注意。'
          : '入力を受け付けるアプリに到達できる。',
    };
  }

  if (topic === 'hsts' || topic === 'open-redirect') {
    if (input.exposure === 'internet') {
      return {
        status: 'conditional',
        reason: en
          ? 'Public on the internet, so external redirects and downgrades are assumed.'
          : 'インターネット公開のため、外部からの誘導・ダウングレードを想定する。',
      };
    }
    return {
      status: 'hard',
      reason: en
        ? 'Only closed paths remain, but personal devices and internal access are still possible.'
        : '閉じた経路のみだが、持ち込み端末や内部からの到達は残る。',
    };
  }

  if (topic === 'cors' || topic === 'csp') {
    return {
      status: 'conditional',
      reason: en
        ? 'A browser-facing UI exists, so header and configuration gaps can matter.'
        : 'ブラウザで表示する画面があるため、ヘッダと設定の不備が影響し得る。',
    };
  }

  if (topic === 'error-leak') {
    return {
      status: input.exposure === 'internet' ? 'reachable' : 'conditional',
      reason: en
        ? 'The error path is reachable. Internal details leak depending on the response.'
        : 'エラーを返す経路に到達できる。応答の内容次第で内部情報が漏れる。',
    };
  }

  return { status: 'unknown', reason: en ? 'Not enough information in this setup to decide.' : 'この構成では判断材料が足りない。' };
}

export function simulateArchitecture(input: ArchInput, lang: Lang = 'ja'): ArchFinding[] {
  const checks = lang === 'en' ? CHECKS_EN : CHECKS;
  return [...RISK_TOPICS, SSRF_TOPIC].map((topic) => {
    const { status, reason } = baseStatus(topic.id, input, lang);
    const title = lang === 'en' ? ((topic as { titleEn?: string }).titleEn ?? topic.title) : topic.title;
    return {
      topicId: topic.id,
      title,
      status,
      reason,
      checks: checks[topic.id],
      lessonSlug: topic.lessonSlug,
    };
  });
}

export const ARCH_STATUS_META: Record<ArchStatus, { label: string; tone: 'bad' | 'warn' | 'info' | 'ok' }> = {
  reachable: { label: '到達可能', tone: 'bad' },
  conditional: { label: '条件付き', tone: 'warn' },
  hard: { label: '到達しにくい', tone: 'ok' },
  unknown: { label: '判断できない', tone: 'info' },
};

export const ARCH_STATUS_META_EN: Record<ArchStatus, { label: string; tone: 'bad' | 'warn' | 'info' | 'ok' }> = {
  reachable: { label: 'Reachable', tone: 'bad' },
  conditional: { label: 'Conditional', tone: 'warn' },
  hard: { label: 'Hard to reach', tone: 'ok' },
  unknown: { label: 'Undetermined', tone: 'info' },
};

export const ARCH_DEFAULT: ArchInput = {
  exposure: 'internet',
  auth: 'password',
  edge: 'apigw',
  backend: 'private',
  isolation: 'shared',
  fetchesUrls: true,
};
