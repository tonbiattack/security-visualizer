import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { TOCTOU_DEFAULTS, reviewToctou, type ToctouSettings } from '../../lib/toctou';

const CHECKS: [keyof ToctouSettings, string, string][] = [
  ['checkThenOpen', '存在確認してからパスで開く', 'Check existence, then open by path'],
  ['exclusiveCreate', 'O_CREAT | O_EXCL で排他的に作成', 'Create exclusively with O_CREAT | O_EXCL'],
  ['revalidateAfterOpen', 'open 後に fd で種別を再確認', 'Re-validate the opened fd'],
  ['lockBeforeWrite', '書き込み前に排他ロック', 'Take an exclusive lock before writing'],
  ['tempSameFilesystem', '一時ファイルを同じ FS に置く', 'Keep temp files on the same filesystem'],
];

function ToctouDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<ToctouSettings>(TOCTOU_DEFAULTS);
  const result = useMemo(() => reviewToctou(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'Who wins the gap between check and use?' : '確認と使用のすき間に誰が勝つか'}
      intro={en ? 'The race is modelled, not run. Toggle the controls to close the window.' : '競合はモデル化したもので、実行はしません。対策で窓を閉じられます。'}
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
        <Verdict tone={result.raceWindow ? 'bad' : 'ok'} tag={en ? 'Race' : '競合'} title={result.raceWindow ? (en ? 'Window open' : '窓が開いている') : (en ? 'Window closed' : '窓が閉じている')}>
          <ol className="stack stack--tight">
            <li>{en ? 'exists("upload/report.pdf") → true' : 'exists("upload/report.pdf") → true'}</li>
            <li style={{ color: result.raceWindow ? 'var(--risk)' : 'var(--ok)' }}>
              {en ? 'attacker replaces the path with a symlink to /etc/shadow' : '攻撃者がパスを /etc/shadow へのシンボリックリンクに差し替え'}
            </li>
            <li>{en ? 'open("upload/report.pdf") follows the link' : 'open("upload/report.pdf") がリンクをたどる'}</li>
            <li style={{ color: result.raceWindow ? 'var(--risk)' : 'var(--ok)' }}>
              {result.raceWindow
                ? (en ? 'the process reads and writes a file it never checked' : '確認していないファイルを読み書きする')
                : (en ? 'exclusive create or fd re-validation stops the swap' : '排他的作成か fd 再検証で差し替えを止める')}
            </li>
          </ol>
          <ul className="stack">
            {result.findings.map((f) => (
              <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>{en ? f.en : f.ja}</li>
            ))}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'toctou-race',
  category: 'appsec' as const,
  tags: ['TOCTOU', '競合状態', 'シンボリックリンク', '排他制御', '原子的操作'],
  related: ['command-injection', 'session-fixation', 'secrets-management'],
  issue: 79,
  minutes: 11,
  demo: { title: '確認と使用のすき間に誰が勝つか', intro: '対策の有無で、パスの差し替えが成立するかを確認します。', Component: ToctouDemo },
};

const ja: Lesson = {
  ...base,
  title: 'TOCTOU と競合状態 — 確認した後の変化',
  summary: '存在確認と使用の間でパスが変わる TOCTOU と、同時実行による競合を、排他的作成・ロック・再検証で閉じます。',
  overview: [
    'TOCTOU（Time-of-Check to Time-of-Use）は、「確認した時点」と「使う時点」で状態が変わる問題です。',
    '確認と使用が別の操作だと、その間に攻撃者や別プロセスが割り込めます。',
    '対策は「確認と使用を1つの原子的な操作にする」か「使用時に再検証する」です。',
  ],
  conditions: [
    'exists() や権限チェックの後、パスや名前で開き直している。',
    '一時ファイルを予測可能な名前で作り、後から rename している。',
    '同時実行を想定せず、ロックや排他フラグが無い。',
    'シンボリックリンクをたどる open を使っている。',
  ],
  impact: [
    '権限のないファイルの読み書き（/etc/shadow など）。',
    'アップロードしたファイルが別のファイルに置き換えられる。',
    '同時実行でデータが壊れる、二重処理が走る。',
  ],
  mechanism: {
    caption: '確認 → すき間 → 使用',
    steps: [
      { from: 'user', to: 'client', label: '確認', detail: 'exists() や権限チェックを行う。' },
      { from: 'attacker', to: 'client', label: '差し替え', detail: '確認と使用の間にパスを変える。', tone: 'bad' },
      { from: 'client', to: 'attacker', label: '使用', detail: '変えたパスをそのまま開く。', tone: 'bad' },
      { from: 'attacker', to: 'user', label: '昇格', detail: '読めないはずのファイルに触れる。', tone: 'bad' },
      { from: 'user', to: 'client', label: '原子的操作', detail: '作成・open・rename を1操作にする。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '確認してから、パスで開き直す',
    lang: 'js',
    code: "if (!fs.existsSync(path)) return;\n// ここで攻撃者が path をシンボリックリンクに差し替え\nconst data = fs.readFileSync(path);",
    note: 'exists と read の間に、パスが変わる余地があります。',
  },
  goodCode: {
    title: '排他的に作成し、fd で確認する',
    lang: 'js',
    code: "const fd = fs.openSync(dir + '/report.pdf', 'wx'); // O_CREAT | O_EXCL\nconst st = fs.fstatSync(fd);\nif (!st.isFile()) throw new Error('not a regular file');\n// fd 経由で読み書きする（パスを再解決しない）",
    note: '作成と open を1操作にし、開いた fd を検証します。',
  },
  limits: [
    '排他的作成は、既存ファイルの置き換えには使えません（一時ファイル + 原子的 rename など）。',
    'ロックはプロセス間で共有されないと意味がありません。',
    '分散システムでは、単一ホストのロックだけでは競合を防げません。',
  ],
  references: [
    { title: 'CWE-367: Time-of-check Time-of-use (TOCTOU) Race Condition', url: 'https://cwe.mitre.org/data/definitions/367.html', source: 'その他' },
    { title: 'open(2) — O_CREAT and O_EXCL', url: 'https://man7.org/linux/man-pages/man2/open.2.html', source: 'その他' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'TOCTOU and race conditions — what changes after the check',
  summary: 'Close check-then-use path swaps and concurrency races with atomic operations, locks and re-validation.',
  overview: [
    'TOCTOU is the gap between the moment state is checked and the moment it is used.',
    'When check and use are separate operations, an attacker or another process can interleave.',
    'Defend by making check and use one atomic operation, or by re-validating at use time.',
  ],
  conditions: [
    'Code checks exists() or permissions, then opens by path again.',
    'Temp files use predictable names and are renamed later.',
    'Concurrency is not considered: no lock or exclusive flag.',
    'open follows symlinks.',
  ],
  impact: [
    'Reading or writing files the caller should not access (e.g. /etc/shadow).',
    'An uploaded file is replaced by another file.',
    'Concurrent runs corrupt data or double-process work.',
  ],
  mechanism: {
    caption: 'Check → gap → use',
    steps: [
      { from: 'user', to: 'client', label: 'Check', detail: 'exists() or a permission check.' },
      { from: 'attacker', to: 'client', label: 'Swap', detail: 'Change the path between check and use.', tone: 'bad' },
      { from: 'client', to: 'attacker', label: 'Use', detail: 'Open the changed path unchanged.', tone: 'bad' },
      { from: 'attacker', to: 'user', label: 'Escalate', detail: 'Touch a file that should be unreadable.', tone: 'bad' },
      { from: 'user', to: 'client', label: 'Atomic', detail: 'Make create/open/rename one operation.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Check, then reopen by path',
    lang: 'js',
    code: "if (!fs.existsSync(path)) return;\n// the attacker swaps path for a symlink here\nconst data = fs.readFileSync(path);",
    note: 'The path can change between exists and read.',
  },
  goodCode: {
    title: 'Create exclusively and validate the fd',
    lang: 'js',
    code: "const fd = fs.openSync(dir + '/report.pdf', 'wx'); // O_CREAT | O_EXCL\nconst st = fs.fstatSync(fd);\nif (!st.isFile()) throw new Error('not a regular file');\n// read and write through the fd (do not re-resolve the path)",
    note: 'Create and open in one step, then validate the opened fd.',
  },
  limits: [
    'Exclusive create cannot replace an existing file; use temp files and atomic rename for that.',
    'Locks only help when every process honours them.',
    'On distributed systems, a single-host lock does not prevent races across hosts.',
  ],
  references: [
    { title: 'CWE-367: Time-of-check Time-of-use (TOCTOU) Race Condition', url: 'https://cwe.mitre.org/data/definitions/367.html', source: 'その他' },
    { title: 'open(2) — O_CREAT and O_EXCL', url: 'https://man7.org/linux/man-pages/man2/open.2.html', source: 'その他' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
