import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

type ScenarioId = 'template' | 'xml' | 'upload';

const SCENARIOS: {
  id: ScenarioId;
  label: string;
  labelEn: string;
  packageName: string;
  cve: string;
  summary: string;
  summaryEn: string;
}[] = [
  {
    id: 'template',
    label: 'テンプレートエンジン',
    labelEn: 'Template engine',
    packageName: 'template-engine@2.4.1',
    cve: 'CVE-2024-0001（架空）',
    summary: 'テンプレートのコンパイル時に、細工した文字列で任意の式が評価される。',
    summaryEn: 'A crafted string is evaluated as an arbitrary expression when a template is compiled.',
  },
  {
    id: 'xml',
    label: 'XML パーサー',
    labelEn: 'XML parser',
    packageName: 'xml-parse@1.9.0',
    cve: 'CVE-2024-0002（架空）',
    summary: '外部実体参照（XXE）を許可しており、ローカルファイルを読める。',
    summaryEn: 'Allows external entity references (XXE), so local files can be read.',
  },
  {
    id: 'upload',
    label: '画像処理',
    labelEn: 'Image processing',
    packageName: 'image-lib@3.1.2',
    cve: 'CVE-2024-0003（架空）',
    summary: '特定の画像形式で、境界外メモリ書き込みが発生する。',
    summaryEn: 'A particular image format triggers an out-of-bounds memory write.',
  },
];

const TEXT_JA = {
  frameTitle: 'CVE の有無と、実際に届くかを分けて考える',
  frameIntro:
    '依存に脆弱性があっても、該当機能を使っていなければ影響は限定的です。逆に、到達するなら修正版への更新が最優先です。',
  footnote: 'CVE 番号・パッケージ・脆弱性はすべて架空のサンプルです。実際のスキャンや照会は行いません。',
  depLabel: '依存ライブラリ',
  packageRow: 'パッケージ',
  cveRow: '脆弱性',
  contentRow: '内容',
  usesLabel: 'その機能を実際に呼び出している',
  usesHint: '依存を入れているだけか、該当する API を使っているか。',
  inputLabel: '外部からの入力がその機能に届く',
  inputHint: '入力の到達経路があるか。管理者だけが使う機能か。',
  fixedLabel: '修正版へ更新済み',
  fixedHint: '該当バージョンより新しい、修正を含む版を使っているか。',
  fixedTitle: '修正版を使用しているため、この脆弱性の影響は受けません',
  affectedTitle: '脆弱性が到達可能です。更新を優先してください',
  usesTitle: '該当機能は使っていますが、外部入力の到達が確認できません',
  unusedTitle: '該当機能を呼び出していないため、影響は限定的です',
  usesRow: '該当機能の利用',
  inputRow: '外部入力の到達',
  execRow: '実行される可能性',
  yes: 'あり',
  no: 'なし',
  high: '高い',
  check: '要確認',
  low: '低い',
  cvssNote:
    'CVSS の基本値は「環境によらない深刻さ」です。実際の優先度は、到達経路・権限・データの機密性を加えて判断します。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Separate "a CVE exists" from "the code is reachable"',
  frameIntro:
    'A vulnerable dependency has limited impact if the affected feature is unused. Conversely, if it is reachable, updating to the fixed release is the top priority.',
  footnote: 'All CVE numbers, packages and vulnerabilities are fictional samples. No real scanning or lookup happens.',
  depLabel: 'Dependency',
  packageRow: 'Package',
  cveRow: 'Vulnerability',
  contentRow: 'What it is',
  usesLabel: 'The affected function is actually called',
  usesHint: 'Whether the dependency is only installed or the affected API is used.',
  inputLabel: 'Untrusted input reaches that function',
  inputHint: 'Whether an input path exists. Whether only administrators use it.',
  fixedLabel: 'Updated to the fixed release',
  fixedHint: 'Whether a release newer than the affected range is in use.',
  fixedTitle: 'The fixed release is in use, so this vulnerability does not affect you',
  affectedTitle: 'The vulnerability is reachable. Update first',
  usesTitle: 'The function is used, but untrusted input reaching it is unconfirmed',
  unusedTitle: 'The function is not called, so impact is limited',
  usesRow: 'Affected function used',
  inputRow: 'Untrusted input reaches it',
  execRow: 'Likelihood of execution',
  yes: 'Yes',
  no: 'No',
  high: 'High',
  check: 'Needs checking',
  low: 'Low',
  cvssNote:
    'A CVSS base score is environment-independent severity. Real priority also weighs the path, privileges and data sensitivity.',
};

function DependencyRiskDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const [scenarioId, setScenarioId] = useState<ScenarioId>('template');
  const [usesFunction, setUsesFunction] = useState(true);
  const [untrustedInput, setUntrustedInput] = useState(false);
  const [fixed, setFixed] = useState(false);
  const scenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0];

  const reachable = usesFunction && untrustedInput;
  const affected = reachable && !fixed;
  const verdict = fixed
    ? ('ok' as const)
    : affected
      ? ('bad' as const)
      : usesFunction
        ? ('warn' as const)
        : ('ok' as const);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <Segmented
          label={t.depLabel}
          value={scenarioId}
          options={SCENARIOS.map((item) => ({
            value: item.id,
            label: lang === 'en' ? item.labelEn : item.label,
          }))}
          onChange={(value) => setScenarioId(value as ScenarioId)}
        />
        <div className="result-box">
          <KeyValue
            rows={[
              [t.packageRow, <code key="pkg">{scenario.packageName}</code>],
              [t.cveRow, <code key="cve">{scenario.cve}</code>],
              [t.contentRow, lang === 'en' ? scenario.summaryEn : scenario.summary],
            ]}
          />
        </div>
        <div className="panel">
          <Switch
            label={t.usesLabel}
            hint={t.usesHint}
            checked={usesFunction}
            onChange={setUsesFunction}
          />
          <Switch
            label={t.inputLabel}
            hint={t.inputHint}
            checked={untrustedInput}
            onChange={setUntrustedInput}
          />
          <Switch
            label={t.fixedLabel}
            hint={t.fixedHint}
            checked={fixed}
            onChange={setFixed}
          />
        </div>
        <Verdict
          tone={verdict}
          title={
            fixed
              ? t.fixedTitle
              : affected
                ? t.affectedTitle
                : usesFunction
                  ? t.usesTitle
                  : t.unusedTitle
          }
        >
          <KeyValue
            rows={[
              [t.usesRow, usesFunction ? t.yes : t.no],
              [t.inputRow, untrustedInput ? t.yes : t.no],
              [t.execRow, affected ? t.high : reachable ? t.check : t.low],
            ]}
          />
          <p className="muted">{t.cvssNote}</p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'dependency-risk',
  title: '依存ライブラリの脆弱性 — 到達可能性まで確かめる',
  category: 'appsec',
  summary:
    'CVE があるだけで影響を受けるとは限りません。該当機能の利用と入力の到達経路を分けて確認します。',
  tags: ['依存関係', 'CVE', 'CVSS', 'サプライチェーン'],
  overview: [
    '依存ライブラリの脆弱性対応では、CVE の一覧だけが独り歩きしがちです。しかし、その機能を呼んでいるか、外部入力が届くかによって、実際の影響は大きく変わります。',
    'CVE は識別子、CVSS は深刻さの指標、CWE は脆弱性の種類です。どれも「自組織での優先度」を直接決めるものではありません。到達経路・権限・データの機密性を加えて判断します。',
    '一方で、「使っていないはず」という判断は根拠が必要です。動的呼び出しやフレームワーク経由の利用は、静的な検索だけでは見つかりません。',
  ],
  conditions: [
    '依存のバージョンが、脆弱性の影響範囲に入っている。',
    '該当する関数・機能を、アプリのコードから呼び出している。',
    '外部からの入力が、その機能に到達する経路がある。',
    '実行されるプロセスが、影響を広げる権限を持っている（DB 接続、ファイル読み書きなど）。',
    '依存が推移的に入り込み、直接の管理対象になっていない。',
  ],
  impact: [
    '入力によっては、任意コード実行・情報漏洩・サービス停止につながります。',
    '到達経路があるのに放置すると、公開後すぐに悪用される可能性があります。',
    '推移的依存は更新の影響範囲が読みにくく、対応が後回しになりがちです。',
    '誤った「非該当」判断は、監査やインシデント対応で説明できなくなります。',
  ],
  mechanism: {
    caption: 'CVE の存在から、実際の影響までを分けて確認する流れ',
    steps: [
      { from: 'user', to: 'client', label: '機能を使う', detail: 'テンプレートのプレビュー、ファイルの取り込みなど。' },
      { from: 'client', to: 'server', label: '入力がアプリへ', detail: '外部から制御できる文字列やファイル。' },
      { from: 'server', to: 'server', label: '依存ライブラリを呼ぶ', detail: '該当する関数に、その入力が渡るか。', tone: 'info' },
      { from: 'server', to: 'server', label: '脆弱な処理が動く', detail: 'バージョンが影響範囲内で、修正が入っていない。', tone: 'bad' },
      { from: 'server', to: 'network', label: '影響が外へ', detail: '任意コード実行やファイル読み取りが成立する。', tone: 'bad' },
      { from: 'server', to: 'server', label: '修正版へ更新', detail: '到達経路を確認したうえで、優先的に更新する。', tone: 'ok' },
    ],
  },
  demo: {
    title: 'CVE・機能利用・到達経路を切り替えて、影響を判定する',
    intro: '同じ CVE でも、呼び出しと入力の到達によって結論が変わります。',
    Component: DependencyRiskDemo,
  },
  badCode: {
    title: 'CVE の一覧だけを見て、到達経路を確認していない',
    lang: 'text',
    code: `# 脆弱性スキャンの結果（例）
template-engine@2.4.1  CVE-2024-0001  CVSS 9.8  Critical

# 対応メモ
「テンプレートエンジンは使っているが、入力は社内だけなので影響なし」
→ 呼び出し箇所・入力の出所・権限を確認した記録がない`,
    note: '「社内だけ」は到達経路の否定になりません。誰が入力できるか、どの権限で動くかを確認します。',
  },
  goodCode: {
    title: '利用箇所と到達経路を記録し、修正版へ更新する',
    lang: 'text',
    code: `# 対応記録（例）
- 該当: template-engine@2.4.1（CVE-2024-0001 の影響範囲）
- 呼び出し: src/render.ts:42 の compile()
- 入力: 管理画面のテンプレート本文（管理者のみ）
- 到達: 管理者権限が必要。ただし権限昇格の足がかりになり得る
- 対応: 2.4.3（修正版）へ更新。回帰テストを実行
- 残存: 更新後も、テンプレートの許可機能を最小化する`,
    note: '「非該当」と判断する場合も、確認した範囲と根拠を残します。',
  },
  limits: [
    'CVE の有無はデータベースの更新に依存します。公開直後の脆弱性は、スキャンに反映されていないことがあります。',
    '動的インポートや設定ファイル経由の呼び出しは、静的な検索では見つかりません。',
    'この教材の CVE・パッケージは架空で、実際の脆弱性情報の照会は行いません。',
    '修正版への更新は、互換性の検証とセットで行います。メジャー更新では破壊的変更を確認します。',
  ],
  references: [
    { title: 'Vulnerable and Outdated Components', url: 'https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/', source: 'OWASP' },
    { title: 'CVE プログラム', titleEn: 'CVE Program', url: 'https://www.cve.org/', source: 'その他' },
    { title: 'CVSS v4.0 仕様', url: 'https://www.first.org/cvss/v4-0/specification-document', source: 'その他' },
    { title: 'CWE-1104: Use of Unmaintained Third Party Components', url: 'https://cwe.mitre.org/data/definitions/1104.html', source: 'その他' },
  ],
  related: ['defense-in-depth', 'sql-injection'],
  issue: 15,
  minutes: 10,
};

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Vulnerable dependencies — checking reachability',
  summary:
    'A CVE in a dependency does not automatically affect you. Check the affected feature’s usage and the input path separately.',
  tags: ['Dependencies', 'CVE', 'CVSS', 'Supply chain'],
  overview: [
    'Dependency vulnerability work often reduces to a CVE list. But whether the function is called and whether untrusted input reaches it changes the real impact a great deal.',
    'CVE is an identifier, CVSS is a severity score and CWE is a vulnerability class. None of them decides your organization’s priority. Weigh the reachable path, privileges and data sensitivity.',
    'On the other hand, "we do not use it" needs evidence. Dynamic calls and framework-mediated use do not show up in a static search.',
  ],
  conditions: [
    'The dependency version is within the affected range.',
    'The affected function or feature is called from the app’s code.',
    'A path exists for untrusted input to reach that function.',
    'The process has privileges that widen the impact (DB access, file reads and writes).',
    'The dependency is transitive and not directly managed.',
  ],
  impact: [
    'Depending on the input, it leads to arbitrary code execution, data leakage or outage.',
    'Leaving a reachable path alone can be exploited soon after disclosure.',
    'Transitive dependencies make update impact hard to read, so work gets delayed.',
    'A wrong "not affected" call cannot be explained in an audit or incident review.',
  ],
  mechanism: {
    caption: 'Checking from the CVE’s existence to the real impact',
    steps: [
      { from: 'user', to: 'client', label: 'Use the feature', detail: 'A template preview, a file import and so on.' },
      { from: 'client', to: 'server', label: 'Input reaches the app', detail: 'A string or file an outsider can control.' },
      { from: 'server', to: 'server', label: 'Call the dependency', detail: 'Whether that input reaches the affected function.', tone: 'info' },
      { from: 'server', to: 'server', label: 'The vulnerable code runs', detail: 'The version is in range and the fix is absent.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'Impact escapes', detail: 'Arbitrary code execution or file reads succeed.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'Update to the fixed release', detail: 'Confirm the path, then update as a priority.', tone: 'ok' },
    ],
  },
  demo: {
    Component: DependencyRiskDemo,
    title: 'Toggle the CVE, usage and reachability to judge the impact',
    intro: 'The same CVE reaches a different conclusion depending on the call site and whether input reaches it.',
  },
  badCode: {
    lang: 'text',
    title: 'Looking only at the CVE list, not the path',
    code: `# Vulnerability scan result (example)
template-engine@2.4.1  CVE-2024-0001  CVSS 9.8  Critical

# Triage note
"We use the template engine, but the input is internal only, so no impact"
-> No record of checking call sites, input sources or privileges`,
    note: '"Internal only" does not deny the path. Check who can supply input and with what privileges it runs.',
  },
  goodCode: {
    lang: 'text',
    title: 'Record the call site and path, then update',
    code: `# Triage record (example)
- Affected: template-engine@2.4.1 (within CVE-2024-0001's range)
- Call site: compile() at src/render.ts:42
- Input: template body in the admin screen (administrators only)
- Path: requires admin rights, but can be a stepping stone for escalation
- Action: update to 2.4.3 (fixed). Run the regression tests
- Residual: even after the update, minimize the template features allowed`,
    note: 'Even when concluding "not affected", record the scope checked and the evidence.',
  },
  limits: [
    'CVE presence depends on database updates. A freshly disclosed vulnerability may not be in scans yet.',
    'Dynamic imports and calls via configuration files are not found by static search.',
    'The CVEs and packages here are fictional; no real vulnerability lookup happens.',
    'Update to the fixed release together with compatibility checks. Confirm breaking changes on major upgrades.',
  ],
};

export default lesson;
