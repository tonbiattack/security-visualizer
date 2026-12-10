import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

interface TriageStep {
  id: string;
  title: string;
  prompt: string;
  example: string;
}

const STEPS: TriageStep[] = [
  {
    id: 'finding',
    title: '指摘を言い換える',
    prompt: '診断の指摘を、対象・条件・起きることの形で書き直す。',
    example: '例: 注文参照 API で、他人の注文 ID を指定すると内容が返る。',
  },
  {
    id: 'impact',
    title: '影響を特定する',
    prompt: '影響するデータ・機能・利用者を挙げ、範囲を確認する。',
    example: '例: 顧客の注文履歴。テナントを越える可能性は未確認。',
  },
  {
    id: 'cause',
    title: '原因を切り分ける',
    prompt: '入力の解釈・出力・認可・設定のどこで成立しているかを特定する。',
    example: '例: 資源ごとの認可判定がなく、画面側の表示制御だけ。',
  },
  {
    id: 'measure',
    title: '対策と持ち主を決める',
    prompt: '原因を断つ対策を先に置き、検知・低減は補助として扱う。持ち主を役割で決める。',
    example: '例: 認可をサーバー側に追加（アプリ）。監査ログの追加（運用）。',
  },
  {
    id: 'residual',
    title: '残存リスクを確認する',
    prompt: '対策後も残る条件・未確認事項・受容の判断を書く。',
    example: '例: 管理 API の認可は別途確認。受容は今週の設計レビューで判断。',
  },
];

const EXPORT_HEADER = `# 診断指摘の整理

- 出力日時: {{date}}
- 注意: この整理は学習用の補助であり、正式な診断結果や対応免除ではありません。判断は一次資料と実際の構成で確認してください。

`;

function buildMarkdown(values: Record<string, string>): string {
  const lines = [EXPORT_HEADER.replace('{{date}}', new Date().toISOString())];
  for (const step of STEPS) {
    const value = values[step.id]?.trim();
    lines.push(`## ${step.title}`, '', value ? value : '（未記入）', '');
  }
  return lines.join('\n');
}

export function TriagePage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const markdown = useMemo(() => buildMarkdown(values), [values]);
  const filled = STEPS.filter((step) => values[step.id]?.trim()).length;

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'triage-notes.md';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">指摘の整理</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">診断指摘の整理</h1>
        <p className="lesson__summary">
          診断で受け取った指摘を、影響・原因・対策・残存リスクの順に整理します。
          入力はブラウザ内だけで扱い、保存・送信しません。整理した内容は Markdown として持ち出せます。
        </p>
      </header>

      <section className="block" aria-labelledby="triage-steps">
        <h2 id="triage-steps" className="section-title">
          <span className="section-title__no">01</span>整理の手順
        </h2>
        <p className="triage-progress" aria-live="polite">
          {filled} / {STEPS.length} 件を記入済み
        </p>

        <ol className="triage-list">
          {STEPS.map((step, index) => (
            <li key={step.id} className="triage-step">
              <div className="triage-step__head">
                <span className="triage-step__no">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="triage-step__title">{step.title}</h3>
              </div>
              <p className="triage-step__prompt">{step.prompt}</p>
              <label className="field">
                <span className="field__label">記入</span>
                <textarea
                  className="triage-step__input"
                  rows={3}
                  value={values[step.id] ?? ''}
                  placeholder={step.example}
                  onChange={(event) => setValues((current) => ({ ...current, [step.id]: event.target.value }))}
                />
              </label>
            </li>
          ))}
        </ol>

        <p className="note">
          対策の持ち主を決めるときは
          <Link to="/owners">対策の持ち主</Link>
          を参照してください。原因を断つ変更と、検知・低減の変更を混ぜないことが要点です。
        </p>
      </section>

      <section className="block" aria-labelledby="triage-export">
        <h2 id="triage-export" className="section-title">
          <span className="section-title__no">02</span>持ち出し
        </h2>
        <div className="triage-actions">
          <button type="button" className="btn btn--ghost" onClick={copy}>
            {copied ? 'コピーしました' : 'Markdown をコピー'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={download}>
            .md をダウンロード
          </button>
        </div>
        <pre className="triage-preview" aria-label="出力のプレビュー">
          {markdown}
        </pre>
      </section>
    </article>
  );
}
