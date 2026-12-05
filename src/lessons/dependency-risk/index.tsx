import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import type { Lesson } from '../../types';

type ScenarioId = 'template' | 'xml' | 'upload';

const SCENARIOS: { id: ScenarioId; label: string; packageName: string; cve: string; summary: string }[] = [
  {
    id: 'template',
    label: 'テンプレートエンジン',
    packageName: 'template-engine@2.4.1',
    cve: 'CVE-2024-0001（架空）',
    summary: 'テンプレートのコンパイル時に、細工した文字列で任意の式が評価される。',
  },
  {
    id: 'xml',
    label: 'XML パーサー',
    packageName: 'xml-parse@1.9.0',
    cve: 'CVE-2024-0002（架空）',
    summary: '外部実体参照（XXE）を許可しており、ローカルファイルを読める。',
  },
  {
    id: 'upload',
    label: '画像処理',
    packageName: 'image-lib@3.1.2',
    cve: 'CVE-2024-0003（架空）',
    summary: '特定の画像形式で、境界外メモリ書き込みが発生する。',
  },
];

function DependencyRiskDemo() {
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
    <DemoFrame
      title="CVE の有無と、実際に届くかを分けて考える"
      intro="依存に脆弱性があっても、該当機能を使っていなければ影響は限定的です。逆に、到達するなら修正版への更新が最優先です。"
      footnote="CVE 番号・パッケージ・脆弱性はすべて架空のサンプルです。実際のスキャンや照会は行いません。"
    >
      <div className="demo-grid">
        <Segmented
          label="依存ライブラリ"
          value={scenarioId}
          options={SCENARIOS.map((item) => ({ value: item.id, label: item.label }))}
          onChange={(value) => setScenarioId(value as ScenarioId)}
        />
        <div className="result-box">
          <KeyValue
            rows={[
              ['パッケージ', <code key="pkg">{scenario.packageName}</code>],
              ['脆弱性', <code key="cve">{scenario.cve}</code>],
              ['内容', scenario.summary],
            ]}
          />
        </div>
        <div className="panel">
          <Switch
            label="その機能を実際に呼び出している"
            hint="依存を入れているだけか、該当する API を使っているか。"
            checked={usesFunction}
            onChange={setUsesFunction}
          />
          <Switch
            label="外部からの入力がその機能に届く"
            hint="入力の到達経路があるか。管理者だけが使う機能か。"
            checked={untrustedInput}
            onChange={setUntrustedInput}
          />
          <Switch
            label="修正版へ更新済み"
            hint="該当バージョンより新しい、修正を含む版を使っているか。"
            checked={fixed}
            onChange={setFixed}
          />
        </div>
        <Verdict
          tone={verdict}
          title={
            fixed
              ? '修正版を使用しているため、この脆弱性の影響は受けません'
              : affected
                ? '脆弱性が到達可能です。更新を優先してください'
                : usesFunction
                  ? '該当機能は使っていますが、外部入力の到達が確認できません'
                  : '該当機能を呼び出していないため、影響は限定的です'
          }
        >
          <KeyValue
            rows={[
              ['該当機能の利用', usesFunction ? 'あり' : 'なし'],
              ['外部入力の到達', untrustedInput ? 'あり' : 'なし'],
              ['実行される可能性', affected ? '高い' : reachable ? '要確認' : '低い'],
            ]}
          />
          <p className="muted">
            CVSS の基本値は「環境によらない深刻さ」です。実際の優先度は、到達経路・権限・データの機密性を加えて判断します。
          </p>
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
    { title: 'CVE プログラム', url: 'https://www.cve.org/', source: 'その他' },
    { title: 'CVSS v4.0 仕様', url: 'https://www.first.org/cvss/v4-0/specification-document', source: 'その他' },
    { title: 'CWE-1104: Use of Unmaintained Third Party Components', url: 'https://cwe.mitre.org/data/definitions/1104.html', source: 'その他' },
  ],
  related: ['defense-in-depth', 'sql-injection'],
  issue: 15,
  minutes: 10,
};

export default lesson;
