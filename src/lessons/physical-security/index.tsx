import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { PHYSICAL_DEFAULTS, reviewPhysical, type PhysicalSettings } from '../../lib/physical';

const CHECKS: [keyof PhysicalSettings, string, string][] = [
  ['badgeRequired', '入退室にカード認証', 'Badge access control'],
  ['tailgateDetection', '共連れの検知', 'Tailgating detection'],
  ['visitorEscort', '来訪者の付添', 'Visitor escort'],
  ['sharedCodes', '共有の暗証番号を使う（危険）', 'Shared PINs (risky)'],
  ['cameraRetention', '記録の保持', 'Recorded retention'],
];

function PhysicalDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<PhysicalSettings>(PHYSICAL_DEFAULTS);
  const result = useMemo(() => reviewPhysical(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'Who can reach the rack?' : 'ラックに誰が触れるか'}
      intro={en ? 'The office is fictional. Toggle the controls to see the remaining physical gaps.' : 'オフィスは架空の固定データです。対策の有無で残る穴を確認します。'}
    >
      <div className="demo-grid">
        <div className="field-grid">
          {CHECKS.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
          <div className="field">
            <label htmlFor="rev">{en ? 'Badge revocation (hours)' : 'カード失効までの時間'}</label>
            <input id="rev" type="number" min={1} max={168} value={settings.revocationHours} onChange={(e) => setSettings((p) => ({ ...p, revocationHours: Number(e.target.value) || 1 }))} />
          </div>
        </div>
        <Verdict tone={result.level === 'risk' ? 'bad' : result.level === 'warn' ? 'warn' : 'ok'} tag={en ? 'Physical' : '物理'} title={en ? `${result.findings.length} gaps` : `${result.findings.length} 件の不足`}>
          <ul className="stack">
            {result.findings.map((f) => <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>{en ? f.en : f.ja}</li>)}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'physical-security',
  category: 'appsec' as const,
  tags: ['物理セキュリティ', '入退室', '共連れ', '内部不正', '廃棄'],
  related: ['zero-trust', 'logging-monitoring', 'mfa-passkeys'],
  issue: 80,
  minutes: 12,
  demo: { title: 'ラックに誰が触れるか', intro: '入退室と運用の設定を切り替えて、残る物理的な穴を見ます。', Component: PhysicalDemo },
};

const ja: Lesson = {
  ...base,
  title: '物理セキュリティ — ネットワークの外側から守る',
  summary: '入退室の認証、共連れ、来訪者、共有コード、カード失効、機器の廃棄まで、物理的な侵入と内部不正を、架空の拠点で確認します。',
  overview: [
    'どれだけクラウドへ移しても、端末・認証情報・バックアップ・ネットワーク機器は物理的に存在します。',
    '物理的なアクセスは、論理的な認証を丸ごと迂回します。端末を直接触れれば、ディスクを取り出し、ネットワークに差し込めます。',
    '内部不正と部外者の侵入は、同じ「入ってから何をするか」の対策で減らせます。',
  ],
  conditions: [
    '入退室の記録が無い、または誰でも入れる区画がある。',
    '共連れ（tailgating）を検知できず、1 枚のカードで複数人が入る。',
    '来訪者が付添なしで移動できる、または共有の暗証番号を使う。',
    '退職・紛失後のカード失効が遅く、使える時間がある。',
    '機器の廃棄・修理でディスクを消さずに手放す。',
  ],
  impact: [
    'サーバーや端末を直接操作され、認証を迂回されます。',
    'ディスク・バックアップが持ち出され、データが漏洩します。',
    'ネットワークに不正な機器を接続されます。',
    '監査証跡が残らず、内部不正の発見が遅れます。',
  ],
  mechanism: {
    caption: '外部 → 入退室 → 区画 → ラック/端末 → データ',
    steps: [
      { from: 'attacker', to: 'user', label: '接近', detail: '部外者・内部不正者が建物へ近づく。' },
      { from: 'user', to: 'client', label: '入退室', detail: 'カード・生体・暗証番号で認証する。' },
      { from: 'client', to: 'attacker', label: '共連れ', detail: '認証なしで後ろに続いて入られる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '接触', detail: '端末・ラック・ネットワークに直接触れる。', tone: 'bad' },
      { from: 'network', to: 'user', label: '記録', detail: '入退室と操作の記録で、後から追跡する。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '共有の暗証番号と、無記録の入退室',
    lang: 'text',
    code: 'サーバー室: 暗証番号 1234（全員共通、退職者も知っている）\n入退室の記録: なし\n来訪者: 受付で名前を書くだけ',
    note: '誰がいつ入ったかを追えず、退職後も入れます。',
  },
  goodCode: {
    title: '個人ごとの認証と、記録・失効',
    lang: 'text',
    code: 'サーバー室: 個人カード + 生体、入退室を記録\n来訪者: 付添必須、一時カードを当日返却\n退職・紛失: 1 時間以内に失効、監査ログを確認',
    note: '個人に紐づけ、入退室を記録し、失効を速くします。',
  },
  limits: [
    '物理的な対策は費用と運用の負担が大きく、すべての区画には適用できません。',
    '内部不正は正規の権限を持つため、入退室だけでは防げません。',
    'カメラや記録はプライバシーと労務の観点で、目的・範囲・保持を決める必要があります。',
    '端末の暗号化・画面ロック・廃棄手順など、論理的な対策と組み合わせます。',
  ],
  references: [
    { title: 'IPA — 物理的セキュリティ対策', url: 'https://www.ipa.go.jp/security/', source: 'その他' },
    { title: 'NIST SP 800-53 — Physical and Environmental Protection (PE)', url: 'https://csrc.nist.gov/projects/risk-management/sp800-53-controls', source: 'NIST' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Physical security — defending from outside the network',
  summary: 'Badge access, tailgating, visitors, shared PINs, badge revocation and device disposal, using a fictional site.',
  overview: [
    'Even in the cloud, devices, credentials, backups and network equipment exist physically.',
    'Physical access bypasses logical authentication entirely: a disk can be removed or a device plugged into the network.',
    'Insider misuse and outsider intrusion share the same "what happens after entry" controls.',
  ],
  conditions: [
    'No entry records, or areas anyone can enter.',
    'Tailgating undetected, so one badge admits several people.',
    'Visitors move unescorted, or shared PINs are used.',
    'Badge revocation is slow after departure or loss.',
    'Devices are disposed of or repaired without wiping disks.',
  ],
  impact: [
    'Servers and devices are operated directly, bypassing authentication.',
    'Disks and backups are removed and data leaks.',
    'Unauthorized devices are connected to the network.',
    'No audit trail, so insider misuse is found late.',
  ],
  mechanism: {
    caption: 'Outside → entry → zone → rack/device → data',
    steps: [
      { from: 'attacker', to: 'user', label: 'Approach', detail: 'An outsider or insider approaches the building.' },
      { from: 'user', to: 'client', label: 'Enter', detail: 'Authenticate with badge, biometrics or PIN.' },
      { from: 'client', to: 'attacker', label: 'Tailgate', detail: 'Someone follows in without authenticating.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Touch', detail: 'Direct access to devices, racks and network.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Record', detail: 'Entry and operation records enable later tracing.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Shared PINs and no entry records',
    lang: 'text',
    code: 'Server room: PIN 1234 (shared, known to leavers)\nEntry records: none\nVisitors: sign a sheet at reception',
    note: 'Nobody can tell who entered when, and leavers can still enter.',
  },
  goodCode: {
    title: 'Per-person authentication, records and fast revocation',
    lang: 'text',
    code: 'Server room: personal badge + biometrics, entries logged\nVisitors: escorted, temporary badge returned same day\nDeparture/loss: revoked within one hour, audit log reviewed',
    note: 'Tie access to people, record entries and revoke quickly.',
  },
  limits: [
    'Physical controls are costly and operationally heavy, so not every area can have them.',
    'Insiders hold legitimate authority, so entry control alone does not stop misuse.',
    'Cameras and records need purpose, scope and retention decisions for privacy and labour law.',
    'Combine with device encryption, screen locks and disposal procedures.',
  ],
  references: [
    { title: 'IPA — Physical security measures', url: 'https://www.ipa.go.jp/security/', source: 'その他' },
    { title: 'NIST SP 800-53 — Physical and Environmental Protection (PE)', url: 'https://csrc.nist.gov/projects/risk-management/sp800-53-controls', source: 'NIST' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
