import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import {
  IAM_ACTIONS,
  IAM_POLICIES,
  IAM_RESOURCES,
  evaluateIam,
  policyReach,
  type IamPolicy,
} from '../../lib/cloudIam';
import type { Lesson } from '../../types';

const TEXT_JA = {
  frameTitle: 'ポリシー・操作・リソース・条件を変えて、どこまで許可されるかを見る',
  frameIntro:
    '過大な権限と最小権限を切り替え、操作・リソース・MFA の有無を変えて、許可・拒否と残る危険を確認します。',
  hint: '固定のダミーポリシーだけを評価します。クラウドへの通信や認証情報の生成は行いません。',
  policy: 'ポリシー',
  action: '操作（Action）',
  resource: 'リソース（Resource）',
  mfa: 'MFA を満たしている',
  decision: 'この要求の判定',
  allowed: '許可',
  denied: '拒否',
  reason: {
    'explicit-deny': '明示的な拒否が優先されました。',
    allow: '許可のステートメントに一致しました。',
    'default-deny': '一致する許可がなく、暗黙の拒否になりました。',
    'condition-mismatch': '許可はありますが、条件（MFA）を満たしていません。',
  } as Record<string, string>,
  matched: '一致したステートメント',
  reach: 'このポリシーで許可される操作とリソース',
  level: { ok: '問題なし', warn: '注意', risk: '危険' } as Record<string, string>,
  footnote:
    '模擬判定です。実際のクラウド IAM は、ポリシーの継承・サービスコントロールポリシー・リソースポリシー・短期資格情報まで含めて評価してください。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Change policy, action, resource and conditions to see what is allowed',
  frameIntro:
    'Switch between overprivileged and least privilege, then change action, resource and MFA to see the decision and the risk.',
  hint: 'Only fixed dummy policies are evaluated. No cloud calls or credential generation happen.',
  policy: 'Policy',
  action: 'Action',
  resource: 'Resource',
  mfa: 'MFA satisfied',
  decision: 'Decision for this request',
  allowed: 'Allowed',
  denied: 'Denied',
  reason: {
    'explicit-deny': 'An explicit deny takes precedence.',
    allow: 'An allow statement matched.',
    'default-deny': 'No allow matched, so the request is implicitly denied.',
    'condition-mismatch': 'An allow exists, but its condition (MFA) is not met.',
  } as Record<string, string>,
  matched: 'Matched statements',
  reach: 'Actions and resources this policy allows',
  level: { ok: 'No issue', warn: 'Careful', risk: 'Risky' } as Record<string, string>,
  footnote:
    'A simulated decision. Real cloud IAM also evaluates policy inheritance, service control policies, resource policies and short-lived credentials.',
};

const TONE = { ok: 'ok', warn: 'warn', risk: 'bad' } as const;

function IamDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const en = lang === 'en';
  const [policyId, setPolicyId] = useState<IamPolicy['id']>('overprivileged');
  const [action, setAction] = useState<string>('s3:GetObject');
  const [resource, setResource] = useState<string>('arn:aws:s3:::docs/report.pdf');
  const [mfa, setMfa] = useState(false);
  const policy = IAM_POLICIES.find((item) => item.id === policyId) ?? IAM_POLICIES[0];
  const decision = evaluateIam(policy, { action, resource, mfa });
  const reach = policyReach(policy);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid demo-grid--three">
        <div className="field">
          <label className="field__label" htmlFor="iam-policy">
            {t.policy}
          </label>
          <select
            id="iam-policy"
            className="field__input"
            value={policyId}
            onChange={(event) => setPolicyId(event.target.value as IamPolicy['id'])}
          >
            {IAM_POLICIES.map((item) => (
              <option key={item.id} value={item.id}>
                {en ? item.nameEn : item.nameJa}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="iam-action">
            {t.action}
          </label>
          <select id="iam-action" className="field__input" value={action} onChange={(event) => setAction(event.target.value)}>
            {IAM_ACTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="iam-resource">
            {t.resource}
          </label>
          <select
            id="iam-resource"
            className="field__input"
            value={resource}
            onChange={(event) => setResource(event.target.value)}
          >
            {IAM_RESOURCES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field field--inline">
        <label className="field__check">
          <input type="checkbox" checked={mfa} onChange={(event) => setMfa(event.target.checked)} />
          <span>{t.mfa}</span>
        </label>
      </div>
      <p className="field__hint">{t.hint}</p>
      <Verdict
        tone={TONE[decision.level]}
        tag={t.level[decision.level]}
        title={`${t.decision}: ${decision.allowed ? t.allowed : t.denied}`}
      >
        <p>{t.reason[decision.reason]}</p>
        <h3 className="verdict__heading">{t.matched}</h3>
        <p>{decision.matched.length > 0 ? decision.matched.join(', ') : '—'}</p>
        <h3 className="verdict__heading">{t.reach}</h3>
        <ul className="verdict__list">
          {reach
            .filter((row) => row.allowed.length > 0)
            .map((row) => (
              <li key={row.action}>
                {row.action}: {row.allowed.join(', ')}
              </li>
            ))}
        </ul>
      </Verdict>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'cloud-iam',
  title: 'クラウド IAM と最小権限 — 主体・操作・リソース・条件で絞る',
  category: 'appsec',
  summary:
    'クラウド IAM は「誰が・何を・どのリソースに・どんな条件で」できるかを定義します。ワイルドカードの許可、明示的な拒否、条件、サービス ID の使い方を、架空のポリシーで比較します。',
  tags: ['クラウド', 'IAM', '最小権限', 'アクセス制御', 'MFA'],
  overview: [
    'クラウド IAM は、主体（人・サービス）にロールを割り当て、操作とリソースの組に対して許可・拒否を定義します。評価は「明示的な拒否が最優先」「許可がなければ暗黙の拒否」という順序で行われます。',
    '最小権限は、必要な操作だけを、必要なリソースにだけ許可することです。ワイルドカード（`*`）の許可は設定が簡単な代わりに、侵害されたときの影響範囲を広げます。',
    '条件（MFA、送信元 IP、時刻、タグ）を使うと、同じ操作でも状況に応じて許可を変えられます。ただし条件は「満たさないと許可されない」だけで、条件を満たした攻撃者を止めるものではありません。',
  ],
  conditions: [
    '許可にワイルドカード（`Action: "*"`、`Resource: "*"`）が使われ、影響範囲が読めない。',
    '明示的な拒否を置かず、許可の取り消しを人の運用に頼っている。',
    '長期のアクセスキーを発行し、ロールと短期資格情報を使っていない。',
    'サービス ID に人が使うロールを共有し、操作の主体が追えない。',
    '条件（MFA・送信元）を付けず、管理者操作がどこからでも実行できる。',
    'ポリシーの継承（組織・アカウント・リソース）を把握せず、実効権限を説明できない。',
  ],
  impact: [
    '侵害された 1 つの資格情報から、意図しないリソースまで操作されます。',
    '削除・権限変更などの取り返しのつかない操作が、承認なしで実行されます。',
    '誰が何をしたかをログから特定できず、影響範囲の調査が遅れます。',
    '退職者・不要なサービス ID の権限が残り、攻撃の足場になります。',
  ],
  mechanism: {
    caption: '主体 → ポリシー評価（明示的拒否 → 許可 → 暗黙の拒否）→ リソース',
    steps: [
      { from: 'user', to: 'client', label: '操作の要求', detail: '主体が操作とリソースを指定する。' },
      { from: 'client', to: 'server', label: 'ポリシー評価', detail: 'ロールに付いた許可・拒否を評価する。' },
      { from: 'server', to: 'attacker', label: 'ワイルドカード', detail: '過大な許可があると、意図しないリソースまで届く。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '資格情報の侵害', detail: '長期キーが漏れると、同じ権限で繰り返し実行される。', tone: 'bad' },
      { from: 'server', to: 'user', label: '結果', detail: '明示的拒否がなければ、許可された操作が実行される。' },
    ],
  },
  demo: {
    title: 'ポリシーと条件を変えて、許可の到達範囲を比べる',
    intro: '過大な権限と最小権限を切り替え、操作・リソース・MFA を変えて判定を確認します。',
    Component: IamDemo,
  },
  badCode: {
    title: 'ワイルドカードの許可と長期キー',
    lang: 'json',
    code: `{
  "Effect": "Allow",
  "Action": "*",
  "Resource": "*"
}`,
    note: 'すべての操作とリソースを許可する。1 つのキーが漏れると、アカウント全体が影響を受ける。',
  },
  goodCode: {
    title: '必要な操作だけを、条件つきで許可する',
    lang: 'json',
    code: `{
  "Effect": "Allow",
  "Action": ["s3:GetObject", "s3:ListBucket"],
  "Resource": ["arn:aws:s3:::docs/*"],
  "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
},
{
  "Effect": "Deny",
  "Action": "s3:DeleteObject",
  "Resource": "arn:aws:s3:::docs/*"
}`,
    note: '読み取りだけを許可し、削除は明示的に拒否する。条件で MFA を要求し、権限の広がりを抑える。',
  },
  limits: [
    'このページのデモは固定ポリシーの評価のみで、実際のクラウド API は呼びません。',
    '実効権限は、組織のポリシー・アカウント・リソースポリシー・セッションポリシーの合成で決まります。1 つのポリシーだけを見て安全とは判断できません。',
    'IAM の仕様はベンダーごとに異なります。用語（ロール・ポリシー・条件キー）は似ていても、評価順序や既定値は同じとは限りません。',
    '条件は「満たさない場合に許可しない」もので、資格情報が漏れた後の悪用を防ぐものではありません。',
  ],
  references: [
    {
      title: 'AWS Identity and Access Management — Policy evaluation logic',
      url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
      source: 'その他',
    },
    {
      title: 'NIST SP 800-207 — Zero Trust Architecture',
      url: 'https://doi.org/10.6028/NIST.SP.800-207',
      source: 'NIST',
    },
    {
      title: 'OWASP Top 10:2025 — A01: Broken Access Control',
      url: 'https://top10.owasp.org/2025/',
      source: 'OWASP',
    },
    {
      title: 'CWE-269: Improper Privilege Management',
      url: 'https://cwe.mitre.org/data/definitions/269.html',
      source: 'その他',
    },
  ],
  related: ['agent-sandbox', 'defense-in-depth', 'secrets-management'],
  issue: 70,
  minutes: 15,
};

const en: Lesson = {
  slug: 'cloud-iam',
  title: 'Cloud IAM and least privilege — scope by principal, action, resource and condition',
  category: 'appsec',
  summary:
    'Cloud IAM defines who may do what, on which resource, under which conditions. Compare wildcard allows, explicit denies, conditions and service identities using dummy policies.',
  tags: ['cloud', 'IAM', 'least privilege', 'access control', 'MFA'],
  overview: [
    'Cloud IAM assigns roles to principals (people and services) and defines allow or deny for action–resource pairs. Evaluation starts with explicit deny, then allow, then implicit deny.',
    'Least privilege grants only the actions needed, on only the resources needed. Wildcards (`*`) are easy to configure but widen the blast radius when credentials leak.',
    'Conditions (MFA, source IP, time, tags) make the same action allowed only in some situations. A condition withholds an allow; it does not stop an attacker who satisfies it.',
  ],
  conditions: [
    'Allows use wildcards (`Action: "*"`, `Resource: "*"`), so the reach is unknown.',
    'There is no explicit deny, and revoking access depends on manual operations.',
    'Long-lived access keys are issued instead of roles and short-lived credentials.',
    'A service identity shares a human role, so the actor cannot be traced.',
    'Admin actions have no MFA or source condition and can run from anywhere.',
    'Policy inheritance (organization, account, resource) is not understood, so effective permissions cannot be explained.',
  ],
  impact: [
    'A single leaked credential can operate on unintended resources.',
    'Irreversible actions such as deletion or permission changes run without approval.',
    'Logs cannot identify who did what, delaying impact analysis.',
    'Permissions of leavers or unused service identities remain and become footholds.',
  ],
  mechanism: {
    caption: 'Principal → policy evaluation (explicit deny → allow → implicit deny) → resource',
    steps: [
      { from: 'user', to: 'client', label: 'Request', detail: 'A principal specifies an action and resource.' },
      { from: 'client', to: 'server', label: 'Evaluation', detail: 'Allows and denies attached to the role are evaluated.' },
      { from: 'server', to: 'attacker', label: 'Wildcard', detail: 'Overbroad allows reach unintended resources.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Stolen credentials', detail: 'A leaked long-lived key repeats actions with the same rights.', tone: 'bad' },
      { from: 'server', to: 'user', label: 'Result', detail: 'Without an explicit deny, the allowed action runs.' },
    ],
  },
  demo: {
    title: 'Compare how far a policy reaches under different conditions',
    intro: 'Switch between overprivileged and least privilege, and change action, resource and MFA.',
    Component: IamDemo,
  },
  badCode: {
    title: 'Wildcard allow with long-lived keys',
    lang: 'json',
    code: `{
  "Effect": "Allow",
  "Action": "*",
  "Resource": "*"
}`,
    note: 'Every action on every resource. One leaked key puts the whole account at risk.',
  },
  goodCode: {
    title: 'Allow only the needed actions, under a condition',
    lang: 'json',
    code: `{
  "Effect": "Allow",
  "Action": ["s3:GetObject", "s3:ListBucket"],
  "Resource": ["arn:aws:s3:::docs/*"],
  "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
},
{
  "Effect": "Deny",
  "Action": "s3:DeleteObject",
  "Resource": "arn:aws:s3:::docs/*"
}`,
    note: 'Read-only access, an explicit deny for deletion, and MFA required. The reach stays small.',
  },
  limits: [
    'This demo evaluates fixed policies only; no cloud API is called.',
    'Effective permissions combine organization, account, resource and session policies. One policy alone cannot prove safety.',
    'IAM semantics differ by vendor. Role, policy and condition names look alike, but evaluation order and defaults may not.',
    'A condition withholds an allow; it does not prevent misuse after credentials leak.',
  ],
  references: [
    {
      title: 'AWS Identity and Access Management — Policy evaluation logic',
      url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
      source: 'その他',
    },
    {
      title: 'NIST SP 800-207 — Zero Trust Architecture',
      url: 'https://doi.org/10.6028/NIST.SP.800-207',
      source: 'NIST',
    },
    {
      title: 'OWASP Top 10:2025 — A01: Broken Access Control',
      url: 'https://top10.owasp.org/2025/',
      source: 'OWASP',
    },
    {
      title: 'CWE-269: Improper Privilege Management',
      url: 'https://cwe.mitre.org/data/definitions/269.html',
      source: 'その他',
    },
  ],
  related: ['agent-sandbox', 'defense-in-depth', 'secrets-management'],
  issue: 70,
  minutes: 15,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
