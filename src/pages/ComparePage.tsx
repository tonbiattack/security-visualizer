import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { ProfileForm } from '../components/ProfileForm';
import { DEFENSES, DEFENSE_EN } from '../data/practice/defenses';
import { compareDesign, compareToJson, compareToMarkdown, CHANGE_META, CHANGE_META_EN, SNAPSHOT_DEFAULT, type CompareResult, type DesignSnapshot } from '../lib/compare';
import { useShell } from '../lib/lang';
import { RULES_VERSION } from '../lib/review';
import type { DefenseId } from '../lib/practice';

const ORDER = ['fixed', 'reduced-reach', 'limited-impact', 'detection-only', 'worsened', 'unknown', 'unchanged'] as const;
type Lang = 'ja' | 'en';

const TEXT = {
  ja: {
    home: 'ホーム',
    practice: '実務で使う',
    crumb: 'Before / After 比較',
    kicker: '実務 / 残存リスク比較',
    title: 'Before / After 残存リスク比較',
    summary:
      '変更前と変更後の構成・対策を選ぶと、変化の種類（根本解消・到達低減・被害範囲・検知のみ・悪化）と、残るリスクを並べます。対策を外した場合の悪化も確認できます。',
    meta: (version: string, count: number) => `ルール版 ${version} / 比較 ${count} テーマ`,
    sectionInput: '比較する 2 つの状態',
    sectionResult: '変化と残存リスク',
    unknownTitle: (count: number) => `不明の入力: ${count} 件`,
    unknownBody: '不明が残るテーマは「判定できない」として扱っています。安全側の結論には使っていません。',
    defenseCount: (count: number) => `対策（${count} 件）`,
    rootKind: '原因を断つ',
    mitigationKind: '検知・低減',
    none: '該当なし',
    defenseNone: '対策: なし',
    defensePrefix: '対策: ',
    copy: 'Markdown をコピー',
    copied: 'コピーしました',
    copyFailed: 'この環境ではコピーできません。',
    copyJson: 'JSON をコピー',
    reset: 'After を戻す',
    markdownSummary: 'Markdown として表示（共有・保存用）',
    stepsSummary: '学習の手順',
    steps: [
      '変更前の構成を Before に入れる。不明な項目は「不明」のまま残す。',
      '変更後の構成と対策を After に入れる。',
      '「根本原因の解消」と「検知のみ」を分けて読む。検知だけで安全と判断しない。',
      '残るリスクと次に確認することを、確認できる担当・期限に落とす。',
      '外部共有の前に、出典と限界の記載を確認する。',
    ],
    detail: 'もっと詳しく',
    axes: [
      ['rootCause', '根本原因の解消'],
      ['reachability', '到達可能性の低減'],
      ['impact', '被害範囲の制限'],
      ['detection', '検知のみ'],
    ] as ReadonlyArray<[keyof CompareResult['axes'], string]>,
  },
  en: {
    home: 'Home',
    practice: 'Practice',
    crumb: 'Before / after comparison',
    kicker: 'Practice / residual risk',
    title: 'Before / after residual risk',
    summary:
      'Choose the design and defenses before and after a change to see the kind of change (root cause removed, reachability reduced, impact limited, detection only, worsened) and the risk that remains. Removing a defense shows how the result worsens.',
    meta: (version: string, count: number) => `Rules version ${version} / ${count} topics compared`,
    sectionInput: 'The two states to compare',
    sectionResult: 'Change and residual risk',
    unknownTitle: (count: number) => `Unconfirmed inputs: ${count}`,
    unknownBody: 'Topics with “unknown” inputs are treated as “cannot tell”. They are never used to claim safety.',
    defenseCount: (count: number) => `Defenses (${count})`,
    rootKind: 'Removes the cause',
    mitigationKind: 'Detect / reduce',
    none: 'None',
    defenseNone: 'Defenses: none',
    defensePrefix: 'Defenses: ',
    copy: 'Copy Markdown',
    copied: 'Copied',
    copyFailed: 'Copying is not available in this environment.',
    copyJson: 'Copy JSON',
    reset: 'Reset After',
    markdownSummary: 'Show as Markdown (to share or save)',
    stepsSummary: 'How to use this',
    steps: [
      'Enter the design before the change in Before. Leave items you are unsure about as “Unknown”.',
      'Enter the design and defenses after the change in After.',
      'Read “root cause removed” and “detection only” separately. Do not treat detection alone as safety.',
      'Turn the remaining risk and next checks into an owner and a due date you can verify.',
      'Before sharing externally, check that sources and limitations are stated.',
    ],
    detail: 'More detail',
    axes: [
      ['rootCause', 'Root cause removed'],
      ['reachability', 'Reachability reduced'],
      ['impact', 'Impact limited'],
      ['detection', 'Detection only'],
    ] as ReadonlyArray<[keyof CompareResult['axes'], string]>,
  },
};

function DefensePicker({
  idPrefix,
  selected,
  onToggle,
  lang,
}: {
  idPrefix: string;
  selected: DefenseId[];
  onToggle: (id: DefenseId) => void;
  lang: Lang;
}) {
  const t = TEXT[lang];
  return (
    <div className="defense-picker">
      {DEFENSES.map((defense) => {
        const id = `${idPrefix}-${defense.id}`;
        return (
          <label key={defense.id} className="defense-option" htmlFor={id}>
            <input id={id} type="checkbox" checked={selected.includes(defense.id)} onChange={() => onToggle(defense.id)} />
            <span>
              <span className="defense-option__label">{lang === 'en' ? DEFENSE_EN[defense.id]?.label ?? defense.label : defense.label}</span>
              <span className="defense-option__meta">{defense.kind === 'root' ? t.rootKind : t.mitigationKind}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

function SnapshotPanel({
  title,
  snapshot,
  onChange,
  lang,
}: {
  title: string;
  snapshot: DesignSnapshot;
  onChange: (next: DesignSnapshot) => void;
  lang: Lang;
}) {
  const idPrefix = title === 'Before' ? 'before' : 'after';
  const t = TEXT[lang];
  return (
    <div className="panel">
      <h2 className="panel__title">{title}</h2>
      <ProfileForm idPrefix={idPrefix} value={snapshot} onChange={(profile) => onChange({ ...snapshot, ...profile })} lang={lang} />
      <p className="field__hint" style={{ marginTop: '0.8rem' }}>
        {t.defenseCount(snapshot.defenses.length)}
      </p>
      <DefensePicker
        idPrefix={idPrefix}
        selected={snapshot.defenses}
        lang={lang}
        onToggle={(id) =>
          onChange({
            ...snapshot,
            defenses: snapshot.defenses.includes(id) ? snapshot.defenses.filter((entry) => entry !== id) : [...snapshot.defenses, id],
          })
        }
      />
    </div>
  );
}

export function ComparePage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [before, setBefore] = useState<DesignSnapshot>(SNAPSHOT_DEFAULT);
  const [after, setAfter] = useState<DesignSnapshot>({ ...SNAPSHOT_DEFAULT, defenses: ['code-fix'] });
  const result = useMemo(() => compareDesign(before, after, lang), [before, after, lang]);
  const markdown = useMemo(() => compareToMarkdown(result, lang), [result, lang]);
  const json = useMemo(() => compareToJson(result), [result]);
  const [copyState, setCopyState] = useState('idle');
  const meta = lang === 'en' ? CHANGE_META_EN : CHANGE_META;

  const copy = (text: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopyState('copied');
        window.setTimeout(() => setCopyState('idle'), 2000);
      })
      .catch(() => setCopyState('failed'));
  };

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{t.home}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(RULES_VERSION, result.topics.length)}</p>
      </header>

      <section className="block" aria-labelledby="compare-input">
        <h2 id="compare-input" className="section-title">
          <span className="section-title__no">01</span>
          {t.sectionInput}
        </h2>
        <div className="compare-columns">
          <SnapshotPanel title="Before" snapshot={before} onChange={setBefore} lang={lang} />
          <SnapshotPanel title="After" snapshot={after} onChange={setAfter} lang={lang} />
        </div>
        {result.unknowns.length > 0 && (
          <div className="panel panel--warn">
            <p className="panel__title">{t.unknownTitle(result.unknowns.length)}</p>
            <p>{t.unknownBody}</p>
          </div>
        )}
      </section>

      <section className="block" aria-labelledby="compare-result">
        <h2 id="compare-result" className="section-title">
          <span className="section-title__no">02</span>
          {t.sectionResult}
        </h2>
        <div className="axes-grid">
          {t.axes.map(([key, label]) => {
            const lines = result.axes[key];
            return (
              <div key={key} className="axis-card">
                <h3 className="axis-card__title">{label}</h3>
                {lines.length ? (
                  <ul className="notes-list">
                    {lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="note">{t.none}</p>
                )}
              </div>
            );
          })}
        </div>

        <ul className="compare-list">
          {[...result.topics]
            .sort((a, b) => ORDER.indexOf(a.change) - ORDER.indexOf(b.change))
            .map((topic) => (
              <li key={topic.topicId} className={`compare-item compare-item--${topic.change}`}>
                <div className="compare-item__head">
                  <span className={`change-badge change-badge--${meta[topic.change].tone}`}>{meta[topic.change].label}</span>
                  <NewTabLink className="compare-item__title" to={`/lessons/${topic.lessonSlug}`}>
                    {topic.title}
                  </NewTabLink>
                  <span className="compare-item__status">
                    {topic.beforeStatus} → {topic.afterStatus}
                  </span>
                </div>
                <p className="compare-item__reason">{topic.reasons.join(' ')}</p>
                <p className="compare-item__meta">
                  {topic.afterDefenses.length > 0 ? `${t.defensePrefix}${topic.afterDefenses.join(' / ')}` : t.defenseNone}
                </p>
              </li>
            ))}
        </ul>

        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(markdown)}>
            {copyState === 'copied' ? t.copied : t.copy}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => copy(json)}>
            {t.copyJson}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setAfter({ ...SNAPSHOT_DEFAULT, defenses: ['code-fix'] })}>
            {t.reset}
          </button>
          {copyState === 'failed' && <span className="note">{t.copyFailed}</span>}
        </div>
        <details className="markdown-export">
          <summary>{t.markdownSummary}</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
        <details className="markdown-export">
          <summary>{t.stepsSummary}</summary>
          <ol className="notes-list">
            {t.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
            <li>
              {t.detail}:{' '}
              {DEFENSES.filter((defense) => defense.kind === 'root')
                .map((defense) => (lang === 'en' ? DEFENSE_EN[defense.id]?.label ?? defense.label : defense.label))
                .join(' / ')}{' '}
              {lang === 'en' ? 'remove the cause; ' : 'は原因寄り、'}{' '}
              {DEFENSES.filter((defense) => defense.kind === 'mitigation')
                .map((defense) => (lang === 'en' ? DEFENSE_EN[defense.id]?.label ?? defense.label : defense.label))
                .join(' / ')}{' '}
              {lang === 'en' ? 'detect and reduce.' : 'は検知・低減です。'}
            </li>
          </ol>
        </details>
      </section>
    </article>
  );
}

