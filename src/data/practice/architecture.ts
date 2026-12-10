import type { ArchFinding, ArchInput, ArchStatus } from '../../lib/practice';
import type { RiskTopicId } from '../../lib/risk';
import { RISK_TOPICS } from '../riskTopics';

type ArchTopicId = RiskTopicId | 'ssrf';

const SSRF_TOPIC = { id: 'ssrf' as const, title: 'SSRF（サーバー側からの外部接続）', lessonSlug: 'ssrf' };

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

const INJECTION: RiskTopicId[] = ['sql-injection', 'traversal', 'command'];

function appReachable(input: ArchInput): boolean {
  if (input.backend === 'public') return true;
  return input.edge !== 'none' || input.exposure !== 'internet';
}

function baseStatus(topic: ArchTopicId, input: ArchInput): { status: ArchStatus; reason: string } {
  const reach = appReachable(input);

  if (topic === 'ssrf') {
    if (!input.fetchesUrls) {
      return { status: 'hard', reason: '外部 URL を取得する機能がないため、成立しない想定。' };
    }
    if (input.isolation === 'isolated') {
      return {
        status: 'conditional',
        reason: '外向き通信を分離しているが、許可リストの検証と DNS 再解決の扱いを確認する必要がある。',
      };
    }
    if (input.isolation === 'segmented') {
      return {
        status: 'conditional',
        reason: 'セグメント分離はあるが、同一セグメント内や許可済みの経路は残る。',
      };
    }
    return {
      status: 'reachable',
      reason: input.backend === 'private'
        ? 'サーバーから内部ネットワークへ到達し得る。プライベート配置は SSRF の緩和にならない。'
        : '公開サーバーから内部・メタデータへ到達し得る。',
    };
  }

  if (!reach) {
    return {
      status: 'hard',
      reason: 'エッジがなく、バックエンドも非公開の想定。ただし公開経路が別にないかは確認が必要。',
    };
  }

  const sessionTopics: RiskTopicId[] = ['cookie-flags', 'csrf', 'idor', 'session-fixation'];
  if (sessionTopics.includes(topic)) {
    if (input.auth === 'none') {
      return {
        status: 'conditional',
        reason: '認証をアプリ内で持たない構成なら、Cookie セッションに依存する形は減る。トークン認証の扱いは別に確認する。',
      };
    }
    return {
      status: input.auth === 'oauth' ? 'conditional' : 'reachable',
      reason:
        input.auth === 'oauth'
          ? '外部 IdP に委譲しても、アプリ側のセッション・認可の判定は残る。'
          : 'アプリ側でセッションと認可を判定しているため、実装の不備が影響する。',
    };
  }

  if (INJECTION.includes(topic)) {
    return {
      status: input.edge === 'waf' ? 'conditional' : 'reachable',
      reason:
        input.edge === 'waf'
          ? 'WAF は既知のパターンを減らすが、原因は残る。回避可能な表現に注意。'
          : '入力を受け付けるアプリに到達できる。',
    };
  }

  if (topic === 'hsts' || topic === 'open-redirect') {
    if (input.exposure === 'internet') {
      return { status: 'conditional', reason: 'インターネット公開のため、外部からの誘導・ダウングレードを想定する。' };
    }
    return {
      status: 'hard',
      reason: '閉じた経路のみだが、持ち込み端末や内部からの到達は残る。',
    };
  }

  if (topic === 'cors' || topic === 'csp') {
    return {
      status: 'conditional',
      reason: 'ブラウザで表示する画面があるため、ヘッダと設定の不備が影響し得る。',
    };
  }

  if (topic === 'error-leak') {
    return {
      status: input.exposure === 'internet' ? 'reachable' : 'conditional',
      reason: 'エラーを返す経路に到達できる。応答の内容次第で内部情報が漏れる。',
    };
  }

  return { status: 'unknown', reason: 'この構成では判断材料が足りない。' };
}

export function simulateArchitecture(input: ArchInput): ArchFinding[] {
  return [...RISK_TOPICS, SSRF_TOPIC].map((topic) => {
    const { status, reason } = baseStatus(topic.id, input);
    return {
      topicId: topic.id,
      title: topic.title,
      status,
      reason,
      checks: CHECKS[topic.id],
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

export const ARCH_DEFAULT: ArchInput = {
  exposure: 'internet',
  auth: 'password',
  edge: 'apigw',
  backend: 'private',
  isolation: 'shared',
  fetchesUrls: true,
};
