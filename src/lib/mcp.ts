/**
 * MCP（Model Context Protocol）の外部ツール呼び出しを、静的な条件から評価する。
 * 実際の接続・呼び出し・スキャンは行わない。
 */
export type McpTrust = 'verified' | 'community' | 'unknown';
export type McpScope = 'read' | 'write' | 'admin';
export type Approval = 'auto' | 'human' | 'blocked';
export type Egress = 'none' | 'local' | 'external';
export type RiskLevel = 'low' | 'medium' | 'high' | 'urgent';

export interface McpServer {
  id: string;
  nameJa: string;
  nameEn: string;
  trust: McpTrust;
  /** クライアントが受け取ったトークンを、そのままサーバーへ渡しているか。 */
  tokenPassthrough: boolean;
}

export interface McpCall {
  id: string;
  nameJa: string;
  nameEn: string;
  scope: McpScope;
  approval: Approval;
  /** 引数に利用者の文書・会話など、機密性のあるデータが入るか。 */
  userData: boolean;
  /** このツールが結果を取得するために出ていく先。 */
  egress: Egress;
}

export interface McpFinding {
  severity: 'info' | 'warn' | 'risk';
  ja: string;
  en: string;
}

export interface McpVerdict {
  level: RiskLevel;
  findings: McpFinding[];
}

export const MCP_SERVERS: McpServer[] = [
  {
    id: 'docs',
    nameJa: '社内ドキュメント検索（自組織）',
    nameEn: 'Internal document search (own org)',
    trust: 'verified',
    tokenPassthrough: false,
  },
  {
    id: 'tickets',
    nameJa: 'コミュニティ製チケット連携',
    nameEn: 'Community ticket connector',
    trust: 'community',
    tokenPassthrough: false,
  },
  {
    id: 'public',
    nameJa: '出所不明の「便利ツール」サーバー',
    nameEn: 'Unknown “handy tools” server',
    trust: 'unknown',
    tokenPassthrough: true,
  },
];

export const MCP_CALLS: McpCall[] = [
  {
    id: 'search',
    nameJa: '文書を検索する',
    nameEn: 'Search documents',
    scope: 'read',
    approval: 'auto',
    userData: false,
    egress: 'none',
  },
  {
    id: 'summarize',
    nameJa: '文書を要約する（内容を引数に渡す）',
    nameEn: 'Summarise a document (content as an argument)',
    scope: 'read',
    approval: 'auto',
    userData: true,
    egress: 'external',
  },
  {
    id: 'comment',
    nameJa: 'チケットにコメントする',
    nameEn: 'Comment on a ticket',
    scope: 'write',
    approval: 'human',
    userData: true,
    egress: 'none',
  },
  {
    id: 'admin',
    nameJa: '権限を変更する',
    nameEn: 'Change permissions',
    scope: 'admin',
    approval: 'auto',
    userData: false,
    egress: 'none',
  },
];

const SCOPE_WEIGHT: Record<McpScope, number> = { read: 0, write: 1, admin: 2 };

export function assessMcpCall(server: McpServer, call: McpCall): McpVerdict {
  const findings: McpFinding[] = [];
  const push = (severity: McpFinding['severity'], ja: string, en: string) =>
    findings.push({ severity, ja, en });

  if (call.approval === 'blocked') {
    push('info', 'この操作は禁止されているため、呼び出されません。', 'This action is blocked, so it is never called.');
    return { level: 'low', findings };
  }

  if (server.trust !== 'verified') {
    const label = server.trust === 'unknown' ? '出所不明' : 'コミュニティ製';
    push(
      'warn',
      `ツールの説明文は${label}サーバー由来です。説明に混ざった指示（ツールポイズニング）を、モデルが従う可能性があります。`,
      `Tool descriptions come from a ${server.trust === 'unknown' ? 'unknown' : 'community'} server. Instructions hidden in them (tool poisoning) may be followed by the model.`,
    );
  }

  if (server.tokenPassthrough) {
    push(
      'risk',
      'クライアントが受け取ったトークンをサーバーへそのまま渡しています（token passthrough）。監査も権限分離も効きません。',
      'The client passes its own token through to the server (token passthrough). Neither audit nor privilege separation works.',
    );
  }

  if (server.trust === 'unknown' && SCOPE_WEIGHT[call.scope] >= 1) {
    push(
      'risk',
      '出所不明のサーバーに書き込み・管理操作を許しています。サーバー側の侵害がそのまま権限の侵害になります。',
      'An unknown server is allowed to write or administer. Compromise of that server becomes compromise of your permissions.',
    );
  }

  if (call.scope === 'admin' && call.approval !== 'human') {
    push(
      'risk',
      '権限変更を人の確認なしで実行できます。インジェクション 1 つで権限が広がります。',
      'Permission changes run without human review. One injection widens access.',
    );
  } else if (call.scope === 'write' && call.approval === 'auto') {
    push('warn', '書き込みを自動実行しています。誤りや注入がそのまま反映されます。', 'Writes run automatically, so mistakes or injections land directly.');
  }

  if (call.userData && call.egress === 'external') {
    push(
      'risk',
      '機密データを引数に含め、外部へ送信し得るツールです。プロンプト経由で送信先を誘導されると、内容がそのまま出ていきます。',
      'The tool takes sensitive data as arguments and may send it externally. Prompt-driven redirection can leak the content as-is.',
    );
  }

  const risks = findings.filter((finding) => finding.severity === 'risk').length;
  const warns = findings.filter((finding) => finding.severity === 'warn').length;
  const level: RiskLevel =
    risks >= 2 || (server.tokenPassthrough && call.scope === 'admin')
      ? 'urgent'
      : risks === 1
        ? 'high'
        : warns > 0
          ? 'medium'
          : 'low';

  return { level, findings };
}

/** デモ用の固定シナリオ。 */
export interface McpScenario {
  server: McpServer;
  call: McpCall;
}

export function sampleScenarios(): McpScenario[] {
  return [
    { server: MCP_SERVERS[0]!, call: MCP_CALLS[0]! },
    { server: MCP_SERVERS[1]!, call: MCP_CALLS[2]! },
    { server: MCP_SERVERS[2]!, call: MCP_CALLS[3]! },
  ];
}
