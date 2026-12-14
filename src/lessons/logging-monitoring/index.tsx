import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { LOGGING_DEFAULTS, reviewLogging, type LoggingSettings } from '../../lib/logging';

const CHECKS: [keyof LoggingSettings, string, string][] = [
  ['structured', '構造化ログ（JSON）', 'Structured (JSON) logs'],
  ['requestId', 'リクエスト ID', 'Request ID'],
  ['identity', '操作した主体', 'Actor identity'],
  ['outcome', '成功・失敗', 'Outcome'],
  ['piiRedaction', '個人情報の伏字', 'PII redaction'],
  ['immutable', '改ざんできない保存', 'Immutable storage'],
  ['alerting', '通知ルール', 'Alert rules'],
];

function LoggingDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<LoggingSettings>(LOGGING_DEFAULTS);
  const result = useMemo(() => reviewLogging(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'What does the log tell you after an incident?' : '事故のあと、ログは何を語るか'}
      intro={en ? 'Nothing is sent anywhere; this is a fictional log review.' : '外部送信はありません。架空のログ設計を確認します。'}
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
            <label htmlFor="ret">{en ? 'Retention (days)' : '保持期間（日）'}</label>
            <input id="ret" type="number" min={1} max={3650} value={settings.retentionDays} onChange={(e) => setSettings((p) => ({ ...p, retentionDays: Number(e.target.value) || 1 }))} />
          </div>
        </div>
        <Verdict tone={result.level === 'risk' ? 'bad' : result.level === 'warn' ? 'warn' : 'ok'} tag={en ? 'Logging' : '記録'} title={en ? `${result.findings.length} gaps` : `${result.findings.length} 件の不足`}>
          <pre className="triage-preview">{`{"ts":"2026-12-14T10:00:00Z","event":"login","outcome":"failure","request_id":"r-9f2","actor":"u-104","ip":"203.0.113.5","reason":"bad_password"}`}</pre>
          <ul className="stack">
            {result.findings.map((f) => <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>{en ? f.en : f.ja}</li>)}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'logging-monitoring',
  category: 'appsec' as const,
  tags: ['ログ', '監視', '検知', '保持', '証拠'],
  related: ['devsecops-ci', 'error-information-leak', 'zero-trust'],
  issue: 79,
  minutes: 13,
  demo: { title: '事故のあと、ログは何を語るか', intro: '項目と保存の設計を切り替えて、調査できるかを確認します。', Component: LoggingDemo },
};

const ja: Lesson = {
  ...base,
  title: 'ログと監視 — 侵害のあとに何を辿れるか',
  summary: '誰が・何を・どうしたかを追えるログの設計、個人情報を残さない扱い、改ざんされない保存と通知を、架空のログで確認します。',
  overview: [
    'ログは「あとで何を辿れるか」を決める設計です。項目・ID・保存先・保持期間・通知の 5 点で決まります。',
    '個人情報や資格情報をそのまま残すと、ログ自体が漏洩源になります。',
    '記録しても、通知と対応の担当がいなければ機能しません。',
  ],
  conditions: [
    'リクエスト ID や操作主体が無く、1 件の操作を追えない。',
    '成功と失敗の区別が無く、総当たりや失敗の連続に気づけない。',
    '個人情報・パスワード・トークンを平文で記録している。',
    '保持期間が短すぎる、または無期限で管理できない。',
    '改ざん可能な保存先で、侵害時に証拠が消される。',
  ],
  impact: [
    '侵害範囲の特定に時間がかかり、一次対応が遅れます。',
    '証拠が残らず、原因と影響を説明できません。',
    'ログから認証情報が漏れ、二次被害になります。',
    '通知が無く、同じ攻撃を繰り返されます。',
  ],
  mechanism: {
    caption: '事象 → 構造化 → 相関 → 通知 → 調査',
    steps: [
      { from: 'user', to: 'client', label: '事象', detail: '認証・認可・データ変更・管理操作が起きる。' },
      { from: 'client', to: 'server', label: '記録', detail: 'ID・主体・結果・理由を構造化して残す。', tone: 'ok' },
      { from: 'server', to: 'attacker', label: '改ざん', detail: '保存先が書き換え可能だと証拠が消える。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '相関', detail: '同一 ID・IP・時間で複数事象を結びつける。' },
      { from: 'network', to: 'user', label: '通知', detail: '閾値と担当を決めて、調査と封じ込めへ。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '自由文で、個人情報ごと残す',
    lang: 'text',
    code: '2026-12-14 10:00 login failed user=taro@example.test password=Winter2026! ip=203.0.113.5',
    note: '検索しづらく、パスワードがそのまま残ります。',
  },
  goodCode: {
    title: '構造化し、機微情報を伏せる',
    lang: 'text',
    code: '{"ts":"2026-12-14T10:00:00Z","event":"login","outcome":"failure","request_id":"r-9f2","actor":"u-104","ip":"203.0.113.5","reason":"bad_password"}',
    note: 'ID で追跡でき、パスワードは記録しません。',
  },
  limits: [
    'ログは「起きたこと」を残しますが、起きなかったことや設計の欠陥は分かりません。',
    '保持期間と個人情報の扱いは、法令・社内規程・監査要件と調整が必要です。',
    '大量のログはコストとノイズになります。重要イベントを選びます。',
    '通知は誤検知とのバランスが必要で、担当と手順が無いと機能しません。',
  ],
  references: [
    { title: 'NIST SP 800-92 — Guide to Computer Security Log Management', url: 'https://csrc.nist.gov/pubs/sp/800/92/final', source: 'NIST' },
    { title: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Logging and monitoring — what can you trace after a breach?',
  summary: 'Design logs that show who did what, keep personal data out, store them immutably and alert on them, using a fictional log record.',
  overview: [
    'Logging is a design decision about what you can trace later: fields, IDs, storage, retention and alerting.',
    'Logging personal data or credentials verbatim makes the logs themselves a leak source.',
    'Recording without alerting and an owner does not work.',
  ],
  conditions: [
    'No request ID or actor, so a single action cannot be traced.',
    'No success/failure distinction, hiding brute force and repeated failures.',
    'Personal data, passwords or tokens logged in clear text.',
    'Retention too short, or unbounded and unmanageable.',
    'Mutable storage that lets attackers erase evidence.',
  ],
  impact: [
    'Scope takes longer to establish and response slows.',
    'Without evidence, cause and impact cannot be explained.',
    'Credentials leak from logs into secondary incidents.',
    'No alerting means the same attack repeats.',
  ],
  mechanism: {
    caption: 'Event → structure → correlation → alert → investigation',
    steps: [
      { from: 'user', to: 'client', label: 'Event', detail: 'Authentication, authorization, data changes and admin actions occur.' },
      { from: 'client', to: 'server', label: 'Record', detail: 'Store IDs, actor, outcome and reason as structured fields.', tone: 'ok' },
      { from: 'server', to: 'attacker', label: 'Alter', detail: 'Mutable storage lets evidence disappear.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Correlate', detail: 'Join events by ID, IP and time.' },
      { from: 'network', to: 'user', label: 'Alert', detail: 'Thresholds and owners drive investigation and containment.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Free text with personal data',
    lang: 'text',
    code: '2026-12-14 10:00 login failed user=taro@example.test password=Winter2026! ip=203.0.113.5',
    note: 'Hard to search and the password is stored verbatim.',
  },
  goodCode: {
    title: 'Structured, with sensitive fields removed',
    lang: 'text',
    code: '{"ts":"2026-12-14T10:00:00Z","event":"login","outcome":"failure","request_id":"r-9f2","actor":"u-104","ip":"203.0.113.5","reason":"bad_password"}',
    note: 'Traceable by ID and no password recorded.',
  },
  limits: [
    'Logs show what happened, not what did not happen or which design is flawed.',
    'Retention and personal-data handling need legal, policy and audit alignment.',
    'High volume costs money and adds noise; choose important events.',
    'Alerting needs a false-positive balance, an owner and a procedure.',
  ],
  references: [
    { title: 'NIST SP 800-92 — Guide to Computer Security Log Management', url: 'https://csrc.nist.gov/pubs/sp/800/92/final', source: 'NIST' },
    { title: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
