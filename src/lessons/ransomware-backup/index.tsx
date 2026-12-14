import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { BACKUP_DEFAULTS, reviewBackup, type BackupSettings } from '../../lib/ransomware';

const CHECKS: [keyof BackupSettings, string, string][] = [
  ['offlineCopy', 'オフライン・別アカウントのコピー', 'Offline / separate-account copy'],
  ['immutableCopy', '不変（削除・変更できない）コピー', 'Immutable copy'],
  ['backupConsoleMfa', 'バックアップ管理画面の MFA', 'MFA on the backup console'],
  ['restoreDrilled', '復旧演習を実施', 'Restore drills'],
  ['networkSegmented', '本番とバックアップの分離', 'Segment production from backups'],
  ['leastPrivilege', '業務アカウントから削除権限を外す', 'Remove delete rights from daily accounts'],
  ['detection', '大量暗号化・削除の検知', 'Detect mass encryption/deletion'],
];

function RansomwareDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<BackupSettings>(BACKUP_DEFAULTS);
  const result = useMemo(() => reviewBackup(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'Can you restore after ransomware?' : 'ランサムウェアの後に戻せるか'}
      intro={en ? 'A fictional backup setup. Toggle controls and watch what recovery looks like.' : '架空のバックアップ構成です。対策を切り替えて、復旧の見通しを確認します。'}
    >
      <div className="demo-grid">
        <div className="field-grid">
          {CHECKS.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
        </div>
        <Verdict tone={result.level === 'risk' ? 'bad' : result.level === 'warn' ? 'warn' : 'ok'} tag={en ? 'Recovery' : '復旧'} title={en ? `${result.findings.length} gaps` : `${result.findings.length} 件の不足`}>
          <p className="muted">
            {result.recoveryHours === null
              ? (en ? 'Restore time is unknown until a drill is run.' : '復旧演習が無いため、復旧時間は分かりません。')
              : (en ? `Estimated restore: about ${result.recoveryHours} hours.` : `復旧見込み: 約 ${result.recoveryHours} 時間`)}
          </p>
          <ul className="stack">
            {result.findings.map((f) => (
              <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : f.severity === 'medium' ? 'var(--warn)' : 'var(--ink-2)' }}>{en ? f.en : f.ja}</li>
            ))}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'ransomware-backup',
  category: 'appsec' as const,
  tags: ['ランサムウェア', 'バックアップ', '復旧', '不変ストレージ', '演習'],
  related: ['logging-monitoring', 'dependency-risk', 'mfa-passkeys'],
  issue: 76,
  minutes: 12,
  demo: { title: 'ランサムウェアの後に戻せるか', intro: 'バックアップの構成を切り替えて、復旧の見通しを確認します。', Component: RansomwareDemo },
};

const ja: Lesson = {
  ...base,
  title: 'ランサムウェア対策 — 戻せる状態を作る',
  summary: '暗号化される前提で、オフライン・不変のコピー、管理画面の保護、分離、検知、復旧演習を組み合わせます。',
  overview: [
    'ランサムウェアは「侵入されるか」ではなく「暗号化された後に戻せるか」で被害の大きさが決まります。',
    '接続されたバックアップは、最初に消されます。本番と同じ認証情報で触れるコピーは、バックアップではありません。',
    '復旧時間は、演習で測るまで分かりません。',
  ],
  conditions: [
    'バックアップが本番と同じアカウント・ネットワークから削除できる。',
    '不変（immutable）の保持が無く、暗号化で上書きできる。',
    '管理画面がパスワードのみで、保持期間を変更できる。',
    '復旧演習が無く、手順・所要時間・連絡先が決まっていない。',
    '端末間の横移動が容易で、共有領域からバックアップへ到達できる。',
  ],
  impact: [
    '復旧できず、身代金の支払いか長期停止を迫られます。',
    'バックアップも暗号化され、復旧の選択肢が消えます。',
    '復旧に何日もかかり、顧客・取引先への影響が拡大します。',
  ],
  mechanism: {
    caption: '侵入 → 横移動 → 権限昇格 → バックアップ削除 → 暗号化',
    steps: [
      { from: 'attacker', to: 'user', label: '侵入', detail: 'フィッシングや漏洩した認証情報で入る。' },
      { from: 'user', to: 'network', label: '横移動', detail: '共有・管理画面へ移動する。', tone: 'bad' },
      { from: 'attacker', to: 'user', label: '削除', detail: '接続されたバックアップを先に消す。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: '暗号化', detail: '端末と共有領域を暗号化する。', tone: 'bad' },
      { from: 'user', to: 'network', label: '復旧', detail: 'オフライン・不変のコピーから戻す。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '本番と同じ資格情報で、上書きできるバックアップ',
    lang: 'text',
    code: 'バックアップ: 本番と同じ AD アカウントで NAS へ書き込み\n保持: 7 日（管理画面から変更可、MFA なし）\n復旧手順: 未整備、演習なし',
    note: '侵入されると、バックアップも同じ経路で消されます。',
  },
  goodCode: {
    title: '不変・オフラインのコピーと、測った復旧時間',
    lang: 'text',
    code: 'バックアップ: 別アカウントの不変ストレージ + オフラインコピー\n管理画面: MFA 必須、保持期間は削除不可\n復旧: 四半期ごとの演習で RTO を計測（例: 4 時間）',
    note: '戻せることと、戻るまでの時間を先に確認します。',
  },
  limits: [
    '不変ストレージも、管理画面の侵害や保持期間の短さで無力化されます。',
    '演習は本番に近い環境で行わないと、実際の時間と手順の穴が見えません。',
    'バックアップはランサムウェア対策の一部で、侵入・横移動の対策と併用します。',
  ],
  references: [
    { title: 'CISA — #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware', source: 'その他' },
    { title: 'NIST SP 800-209 — Security Guidelines for Storage Infrastructure', url: 'https://csrc.nist.gov/pubs/sp/800/209/final', source: 'NIST' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Ransomware — build the ability to restore',
  summary: 'Assume encryption happens: combine offline and immutable copies, a protected console, segmentation, detection and drills.',
  overview: [
    'Ransomware damage is decided by whether you can restore after encryption, not only by whether you are breached.',
    'Connected backups are deleted first. A copy reachable with production credentials is not a backup.',
    'Restore time is unknown until you measure it in a drill.',
  ],
  conditions: [
    'Backups can be deleted from the same account or network as production.',
    'No immutable retention, so copies can be overwritten.',
    'The console is password-only and can change retention.',
    'No drills, so steps, timing and contacts are undefined.',
    'Lateral movement is easy, so shares reach the backup targets.',
  ],
  impact: [
    'No restore path, forcing payment or a long outage.',
    'Backups are encrypted too, removing the recovery option.',
    'Recovery takes days, widening customer and partner impact.',
  ],
  mechanism: {
    caption: 'Intrusion → lateral movement → privilege → delete backups → encrypt',
    steps: [
      { from: 'attacker', to: 'user', label: 'Intrude', detail: 'Phishing or leaked credentials.' },
      { from: 'user', to: 'network', label: 'Move', detail: 'Reach shares and consoles.', tone: 'bad' },
      { from: 'attacker', to: 'user', label: 'Delete', detail: 'Delete connected backups first.', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'Encrypt', detail: 'Encrypt endpoints and shares.', tone: 'bad' },
      { from: 'user', to: 'network', label: 'Restore', detail: 'Restore from offline and immutable copies.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Overwritable backups under production credentials',
    lang: 'text',
    code: 'Backups: NAS written with the production AD account\nRetention: 7 days (editable in the console, no MFA)\nRestore runbook: none, no drills',
    note: 'Once breached, the backup is removed through the same path.',
  },
  goodCode: {
    title: 'Immutable and offline copies with measured restore time',
    lang: 'text',
    code: 'Backups: immutable storage in a separate account + offline copy\nConsole: MFA required, retention cannot be deleted\nRestore: quarterly drills measuring RTO (e.g. 4 hours)',
    note: 'Confirm you can restore, and how long it takes.',
  },
  limits: [
    'Immutable storage is defeated by console compromise or short retention.',
    'Drills must resemble production, or real timing and procedure gaps stay hidden.',
    'Backups are one layer; pair them with breach and lateral-movement controls.',
  ],
  references: [
    { title: 'CISA — #StopRansomware Guide', url: 'https://www.cisa.gov/stopransomware', source: 'その他' },
    { title: 'NIST SP 800-209 — Security Guidelines for Storage Infrastructure', url: 'https://csrc.nist.gov/pubs/sp/800/209/final', source: 'NIST' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
