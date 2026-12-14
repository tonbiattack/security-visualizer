export type Effect = 'Allow' | 'Deny';

export interface IamStatement {
  id: string;
  effect: Effect;
  actions: string[];
  resources: string[];
  /** 条件: MFA が必須かどうか（教材用の簡略化）。 */
  requireMfa?: boolean;
}

export interface IamPolicy {
  id: 'overprivileged' | 'least-privilege';
  nameJa: string;
  nameEn: string;
  statements: IamStatement[];
}

export interface IamRequest {
  action: string;
  resource: string;
  mfa: boolean;
}

export type DecisionReason = 'explicit-deny' | 'allow' | 'default-deny' | 'condition-mismatch';

export interface IamDecision {
  allowed: boolean;
  reason: DecisionReason;
  matched: string[];
  level: 'ok' | 'warn' | 'risk';
}

export const IAM_POLICIES: IamPolicy[] = [
  {
    id: 'overprivileged',
    nameJa: '過大な権限（ワイルドカード）',
    nameEn: 'Overprivileged (wildcards)',
    statements: [
      { id: 's3-all', effect: 'Allow', actions: ['s3:*'], resources: ['*'] },
      { id: 'admin-all', effect: 'Allow', actions: ['*'], resources: ['*'] },
    ],
  },
  {
    id: 'least-privilege',
    nameJa: '最小権限（読み取りと限定削除）',
    nameEn: 'Least privilege (read and scoped delete)',
    statements: [
      { id: 'read-docs', effect: 'Allow', actions: ['s3:GetObject', 's3:ListBucket'], resources: ['arn:aws:s3:::docs/*'] },
      { id: 'write-reports', effect: 'Allow', actions: ['s3:PutObject'], resources: ['arn:aws:s3:::reports/*'] },
      { id: 'no-delete-docs', effect: 'Deny', actions: ['s3:DeleteObject'], resources: ['arn:aws:s3:::docs/*'] },
      {
        id: 'admin-mfa',
        effect: 'Allow',
        actions: ['iam:*', 's3:DeleteObject'],
        resources: ['*'],
        requireMfa: true,
      },
    ],
  },
];

const ACTIONS = [
  's3:GetObject',
  's3:PutObject',
  's3:DeleteObject',
  'iam:CreateUser',
  's3:ListBucket',
] as const;

const RESOURCES = [
  'arn:aws:s3:::docs/report.pdf',
  'arn:aws:s3:::reports/q4.csv',
  'arn:aws:s3:::public/logo.png',
  'arn:aws:iam::123456789012:user/ops',
] as const;

export const IAM_ACTIONS = ACTIONS;
export const IAM_RESOURCES = RESOURCES;

function matches(pattern: string, value: string): boolean {
  if (pattern === '*') return true;
  if (pattern.endsWith('*')) return value.startsWith(pattern.slice(0, -1));
  return pattern === value;
}

/** 明示的拒否が最優先。次に許可、最後に暗黙の拒否。 */
export function evaluateIam(policy: IamPolicy, request: IamRequest): IamDecision {
  const matched: string[] = [];
  let allow = false;
  let conditionMismatch = false;

  for (const statement of policy.statements) {
    const actionMatch = statement.actions.some((action) => matches(action, request.action));
    const resourceMatch = statement.resources.some((resource) => matches(resource, request.resource));
    if (!actionMatch || !resourceMatch) continue;
    matched.push(statement.id);
    if (statement.effect === 'Deny') {
      return { allowed: false, reason: 'explicit-deny', matched: [statement.id], level: 'ok' };
    }
    if (statement.requireMfa && !request.mfa) {
      conditionMismatch = true;
      continue;
    }
    allow = true;
  }

  if (allow) {
    const broad = policy.statements.some(
      (statement) =>
        statement.effect === 'Allow' &&
        statement.actions.includes('*') &&
        statement.resources.includes('*'),
    );
    return {
      allowed: true,
      reason: 'allow',
      matched,
      level: broad ? 'risk' : 'ok',
    };
  }
  if (conditionMismatch) {
    return { allowed: false, reason: 'condition-mismatch', matched, level: 'warn' };
  }
  return { allowed: false, reason: 'default-deny', matched, level: 'ok' };
}

/** 最小権限ポリシーで、代表的な操作がどこまで通るかを一覧にする。 */
export function policyReach(policy: IamPolicy): Array<{ action: string; allowed: string[] }> {
  return IAM_ACTIONS.map((action) => ({
    action,
    allowed: IAM_RESOURCES.filter(
      (resource) => evaluateIam(policy, { action, resource, mfa: false }).allowed,
    ),
  }));
}
