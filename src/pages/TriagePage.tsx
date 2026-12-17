import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { useShell } from '../lib/lang';

interface TriageStep {
  id: string;
  title: string;
  prompt: string;
  example: string;
}

const STEPS: Record<'ja' | 'en', TriageStep[]> = {
  ja: [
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
  ],
  en: [
    {
      id: 'finding',
      title: 'Restate the finding',
      prompt: 'Rewrite the finding as the target, the condition, and what happens.',
      example: 'e.g. The order API returns another user’s order when its ID is supplied.',
    },
    {
      id: 'impact',
      title: 'Identify the impact',
      prompt: 'List the data, features and users affected, and confirm the scope.',
      example: 'e.g. Customer order history. Cross-tenant access is unconfirmed.',
    },
    {
      id: 'cause',
      title: 'Separate the cause',
      prompt: 'Identify whether it arises in input parsing, output, authorization or configuration.',
      example: 'e.g. No per-resource authorization; only the UI hides the data.',
    },
    {
      id: 'measure',
      title: 'Choose the fix and its owner',
      prompt: 'Put a fix that removes the cause first; treat detection and mitigation as support. Assign an owner by role.',
      example: 'e.g. Add authorization on the server (application). Add audit logging (operations).',
    },
    {
      id: 'residual',
      title: 'Confirm the residual risk',
      prompt: 'Write down the conditions that remain after the fix, what is unconfirmed, and the acceptance decision.',
      example: 'e.g. Admin API authorization to be checked separately. Accept this week at design review.',
    },
  ],
};

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '指摘の整理',
    title: '診断指摘の整理',
    lead: '診断で受け取った指摘を、影響・原因・対策・残存リスクの順に整理します。入力はブラウザ内だけで扱い、保存・送信しません。整理した内容は Markdown として持ち出せます。',
    steps: '整理の手順',
    filled: (done: number, total: number) => `${done} / ${total} 件を記入済み`,
    entry: '記入',
    export: '持ち出し',
    copied: 'コピーしました',
    copy: 'Markdown をコピー',
    download: '.md をダウンロード',
    preview: '出力のプレビュー',
    note: '対策の持ち主を決めるときは',
    owners: '対策の持ち主',
    noteAfter: 'を参照してください。原因を断つ変更と、検知・低減の変更を混ぜないことが要点です。',
    header: (date: string) => `# 診断指摘の整理

- 出力日時: ${date}
- 注意: この整理は学習用の補助であり、正式な診断結果や対応免除ではありません。判断は一次資料と実際の構成で確認してください。

`,
    empty: '（未記入）',
    breadcrumb: 'パンくず',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Findings triage',
    title: 'Triage a security finding',
    lead: 'Organise a finding you received into impact, cause, fix and residual risk. Everything stays in the browser and is never saved or sent. The notes can be exported as Markdown.',
    steps: 'Triage steps',
    filled: (done: number, total: number) => `${done} / ${total} completed`,
    entry: 'Notes',
    export: 'Export',
    copied: 'Copied',
    copy: 'Copy Markdown',
    download: 'Download .md',
    preview: 'Export preview',
    note: 'When choosing an owner for the fix, see',
    owners: 'Owners of defenses',
    noteAfter: '. Keep changes that remove the cause separate from detection and mitigation.',
    header: (date: string) => `# Security finding triage

- Exported: ${date}
- Note: this is a learning aid, not a formal assessment or an exemption. Confirm decisions against primary sources and the real setup.

`,
    empty: '(not filled in)',
    breadcrumb: 'breadcrumb',
  },
} as const;

function buildMarkdown(values: Record<string, string>, lang: 'ja' | 'en'): string {
  const text = TEXT[lang];
  const lines = [text.header(new Date().toISOString())];
  for (const step of STEPS[lang]) {
    const value = values[step.id]?.trim();
    lines.push(`## ${step.title}`, '', value ? value : text.empty, '');
  }
  return lines.join('\n');
}

export function TriagePage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const steps = STEPS[lang];
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const markdown = useMemo(() => buildMarkdown(values, lang), [values, lang]);
  const filled = steps.filter((step) => values[step.id]?.trim()).length;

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
      <nav className="breadcrumb" aria-label={text.breadcrumb}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="triage-steps">
        <h2 id="triage-steps" className="section-title">
          <span className="section-title__no">01</span>
          {text.steps}
        </h2>
        <p className="triage-progress" aria-live="polite">
          {text.filled(filled, steps.length)}
        </p>

        <ol className="triage-list">
          {steps.map((step, index) => (
            <li key={step.id} className="triage-step">
              <div className="triage-step__head">
                <span className="triage-step__no">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="triage-step__title">{step.title}</h3>
              </div>
              <p className="triage-step__prompt">{step.prompt}</p>
              <label className="field">
                <span className="field__label">{text.entry}</span>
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
          {text.note}
          <NewTabLink to="/owners">{text.owners}</NewTabLink>
          {text.noteAfter}
        </p>
      </section>

      <section className="block" aria-labelledby="triage-export">
        <h2 id="triage-export" className="section-title">
          <span className="section-title__no">02</span>
          {text.export}
        </h2>
        <div className="triage-actions">
          <button type="button" className="btn btn--ghost" onClick={copy}>
            {copied ? text.copied : text.copy}
          </button>
          <button type="button" className="btn btn--ghost" onClick={download}>
            {text.download}
          </button>
        </div>
        <pre className="triage-preview" aria-label={text.preview}>
          {markdown}
        </pre>
      </section>
    </article>
  );
}
