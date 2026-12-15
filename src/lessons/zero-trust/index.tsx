import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { RESOURCES, TRUST_DEFAULTS, assessTrust, type TrustContext } from '../../lib/zeroTrust';

function ZeroTrustDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [ctx, setCtx] = useState<TrustContext>(TRUST_DEFAULTS);
  const result = useMemo(() => assessTrust(ctx), [ctx]);
  const labels: [keyof TrustContext, string, string][] = [
    ['deviceManaged', '端末の管理状態を確認', 'Verify device management'],
    ['mfa', '多要素認証', 'Multi-factor authentication'],
    ['perRequestAuthz', 'リソース単位の認可', 'Per-resource authorization'],
    ['continuous', '継続的な評価', 'Continuous evaluation'],
    ['legacyNetworkTrust', 'ネットワーク内なら信頼（従来型）', 'Trust the corporate network (legacy)'],
  ];
  return (
    <DemoFrame
      title={en ? 'What a compromised device can still reach' : '侵害された端末から、どこまで届くか'}
      intro={
        en
          ? 'Trust signals are fixed and fictional. Toggle them to see how far a compromised device reaches inside the company.'
          : '信頼の条件は架空の固定データです。条件を切り替えて、侵害された端末が社内のどこまで届くかを比べます。'
      }
    >
      <div className="demo-grid">
        <div className="field-grid">
          {labels.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={ctx[key]} onChange={(e) => setCtx((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
        </div>
        <Verdict
          tone={result.level === 'ok' ? 'ok' : result.level === 'warn' ? 'warn' : 'bad'}
          tag={en ? 'Reachability' : '到達可能性'}
          title={en ? `${result.reachable.length} of ${RESOURCES.length} resources reachable` : `${RESOURCES.length} 件中 ${result.reachable.length} 件のリソースに到達`}
        >
          <ul className="stack">
            {RESOURCES.map((r) => (
              <li key={r.id} style={{ color: result.reachable.includes(r.id) ? 'var(--risk)' : 'var(--muted)' }}>
                {result.reachable.includes(r.id) ? (en ? 'Reachable: ' : '到達: ') : en ? 'Blocked: ' : '遮断: '}
                {en ? r.nameEn : r.nameJa}
              </li>
            ))}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'zero-trust',
  title: 'ゼロトラストとネットワーク境界',
  category: 'network',
  summary:
    '「社内ネットワークだから安全」という前提を外し、端末・本人・リソースごとに信頼を確かめる考え方を、架空の社内システムで比較します。',
  tags: ['ゼロトラスト', 'VPN', '認可', '端末', 'NIST SP 800-207'],
  overview: [
    '境界型の防御は「内側は信頼する」前提に立ちます。VPN で一度入れば、社内の多くのシステムへ届きます。',
    'ゼロトラストは、ネットワークの位置ではなく、主体・端末・リクエストごとに検証し、必要なリソースだけを許可します。',
    '本教材は特定製品の導入を勧めるものではなく、判断の軸（何を・いつ・どの証拠で確かめるか）を扱います。',
  ],
  conditions: [
    'VPN 接続や社内 IP であることを、そのまま信頼の根拠にしている。',
    '端末の管理状態（MDM、パッチ、EDR）を確認していない。',
    '多要素認証が無く、パスワードだけで認証している。',
    '認証は入口だけで、リソースごとの認可をしていない。',
    '侵害後の再評価（継続的評価）をしておらず、同じセッションが使い続けられる。',
  ],
  impact: [
    '侵害された端末 1 台から、社内の全リソースへ横移動できます。',
    '持ち込み端末や未パッチ端末が、正規の端末と同じ扱いになります。',
    'パスワード漏えいが、そのまま侵入になります。',
    '退職者・委託先の権限が残り、使われ続けます。',
  ],
  mechanism: {
    caption: 'リクエスト → 主体と端末の検証 → リソース単位の認可 → 継続的評価',
    steps: [
      { from: 'user', to: 'client', label: 'アクセス', detail: '利用者がリソースへアクセスする。' },
      { from: 'client', to: 'server', label: '検証', detail: '本人・端末・文脈を毎回確認する。' },
      { from: 'server', to: 'attacker', label: '横移動', detail: 'ネットワーク信頼だけだと、侵害端末が全リソースへ届く。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '権限の悪用', detail: 'リソース単位の認可が無いと、認証済みの権限で広がる。', tone: 'bad' },
      { from: 'network', to: 'user', label: '再評価', detail: '継続的に評価し、侵害後は信頼を落とす。', tone: 'ok' },
    ],
  },
  demo: {
    title: '侵害された端末から、どこまで届くか',
    intro: '端末確認・MFA・リソース単位の認可・継続評価・ネットワーク信頼を切り替えて、到達範囲を比べます。',
    Component: ZeroTrustDemo,
  },
  badCode: {
    title: 'VPN に入れたら社内は自由',
    lang: 'text',
    code: `if (request.fromInsideNetwork()) {\n  return allowAll();\n}\n// 端末の状態も、リソースごとの認可も見ていない`,
    note: '一度 VPN に入られると、侵害端末が社内の全システムへ到達します。',
  },
  goodCode: {
    title: 'リクエストごとに、リソース単位で認可する',
    lang: 'text',
    code: `if (!verifyUser(request) || !verifyDevice(request)) return deny();\nif (!isAllowed(request.user, request.resource)) return deny();\n// 継続的に再評価し、侵害の兆候でセッションを落とす`,
    note: 'ネットワークの位置ではなく、主体・端末・リソースの関係で許可を決めます。',
  },
  limits: [
    'ゼロトラストは製品を入れるだけでは成立せず、認可の設計と運用（権限の棚卸し、例外の期限）が必要です。',
    '端末の管理状態を確認しても、端末が侵害されていないことは保証されません。',
    '社内システムすべてを一度に移行するのは現実的でなく、重要度の高いものから段階的に進めます。',
  ],
  references: [
    { title: 'NIST SP 800-207 — Zero Trust Architecture', url: 'https://doi.org/10.6028/NIST.SP.800-207', source: 'NIST' },
    { title: 'CISA — Zero Trust Maturity Model', url: 'https://www.cisa.gov/zero-trust-maturity-model', source: 'その他' },
    { title: 'OWASP ASVS — Access Control', url: 'https://owasp.org/www-project-application-security-verification-standard/', source: 'OWASP' },
  ],
  related: ['cloud-iam', 'defense-in-depth', 'mcp-tool-security'],
  issue: 73,
  minutes: 14,
};

const en: Lesson = {
  slug: 'zero-trust',
  title: 'Zero trust and network boundaries',
  category: 'network',
  summary:
    'Drop the assumption that the corporate network is safe, and compare how trust can be verified per user, device and resource using a fictional internal system.',
  tags: ['zero trust', 'VPN', 'authorization', 'devices', 'NIST SP 800-207'],
  overview: [
    'Perimeter defense assumes the inside is trusted. Once you are on the VPN, you reach many internal systems.',
    'Zero trust verifies the subject, device and request rather than the network location, and allows only the resources needed.',
    'This lesson does not recommend a product; it covers the decision axes: what to verify, when and with which evidence.',
  ],
  conditions: [
    'Being on the VPN or an internal IP is treated as proof of trust.',
    'Device posture (MDM, patching, EDR) is not checked.',
    'There is no MFA, so a password alone authenticates.',
    'Authentication happens only at the entrance, with no per-resource authorization.',
    'There is no continuous evaluation, so a session keeps its trust after a compromise.',
  ],
  impact: [
    'One compromised device can move laterally to every internal system.',
    'Personal or unpatched devices are treated like managed ones.',
    'A leaked password becomes direct access.',
    'Leavers and contractors keep access that is still used.',
  ],
  mechanism: {
    caption: 'Request → verify subject and device → per-resource authorization → continuous evaluation',
    steps: [
      { from: 'user', to: 'client', label: 'Access', detail: 'A user accesses a resource.' },
      { from: 'client', to: 'server', label: 'Verify', detail: 'Check the person, device and context every time.' },
      { from: 'server', to: 'attacker', label: 'Lateral movement', detail: 'With network trust alone, a compromised device reaches everything.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Abuse of access', detail: 'Without per-resource authorization, authenticated access spreads.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Re-evaluate', detail: 'Evaluate continuously and drop trust after a compromise.', tone: 'ok' },
    ],
  },
  demo: {
    title: 'What a compromised device can still reach',
    intro: 'Toggle device verification, MFA, per-resource authorization, continuous evaluation and network trust to compare reachability.',
    Component: ZeroTrustDemo,
  },
  badCode: {
    title: 'On the VPN means free rein inside',
    lang: 'text',
    code: `if (request.fromInsideNetwork()) {\n  return allowAll();\n}\n// device posture and per-resource authorization are not checked`,
    note: 'Once someone is on the VPN, a compromised device reaches every internal system.',
  },
  goodCode: {
    title: 'Authorize per request and per resource',
    lang: 'text',
    code: `if (!verifyUser(request) || !verifyDevice(request)) return deny();\nif (!isAllowed(request.user, request.resource)) return deny();\n// keep re-evaluating and drop sessions on signs of compromise`,
    note: 'Allow by the relationship between subject, device and resource, not by network location.',
  },
  limits: [
    'Zero trust is not a product purchase; it needs authorization design and operations (access reviews, expiring exceptions).',
    'Verifying device posture does not prove the device is un-compromised.',
    'Migrating every internal system at once is unrealistic; start with the most important ones.',
  ],
  references: [
    { title: 'NIST SP 800-207 — Zero Trust Architecture', url: 'https://doi.org/10.6028/NIST.SP.800-207', source: 'NIST' },
    { title: 'CISA — Zero Trust Maturity Model', url: 'https://www.cisa.gov/zero-trust-maturity-model', source: 'その他' },
    { title: 'OWASP ASVS — Access Control', url: 'https://owasp.org/www-project-application-security-verification-standard/', source: 'OWASP' },
  ],
  related: ['cloud-iam', 'defense-in-depth', 'mcp-tool-security'],
  issue: 73,
  minutes: 14,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
