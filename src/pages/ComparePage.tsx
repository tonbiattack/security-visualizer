import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProfileForm } from '../components/ProfileForm';
import { DEFENSES } from '../data/practice/defenses';
import { compareDesign, compareToJson, compareToMarkdown, CHANGE_META, SNAPSHOT_DEFAULT, type DesignSnapshot } from '../lib/compare';

import { RULES_VERSION } from '../lib/review';
import type { DefenseId } from '../lib/practice';

const ORDER = ['fixed', 'reduced-reach', 'limited-impact', 'detection-only', 'worsened', 'unknown', 'unchanged'] as const;

function DefensePicker({
  idPrefix,
  selected,
  onToggle,
}: {
  idPrefix: string;
  selected: DefenseId[];
  onToggle: (id: DefenseId) => void;
}) {
  return (
    <div className="defense-picker">
      {DEFENSES.map((defense) => {
        const id = `${idPrefix}-${defense.id}`;
        return (
          <label key={defense.id} className="defense-option" htmlFor={id}>
            <input id={id} type="checkbox" checked={selected.includes(defense.id)} onChange={() => onToggle(defense.id)} />
            <span>
              <span className="defense-option__label">{defense.label}</span>
              <span className="defense-option__meta">{defense.kind === 'root' ? '原因を断つ' : '検知・低減'}</span>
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
}: {
  title: string;
  snapshot: DesignSnapshot;
  onChange: (next: DesignSnapshot) => void;
}) {
  const idPrefix = title === 'Before' ? 'before' : 'after';
  return (
    <div className="panel">
      <h2 className="panel__title">{title}</h2>
      <ProfileForm idPrefix={idPrefix} value={snapshot} onChange={(profile) => onChange({ ...snapshot, ...profile })} />
      <p className="field__hint" style={{ marginTop: '0.8rem' }}>
        対策（{snapshot.defenses.length} 件）
      </p>
      <DefensePicker
        idPrefix={idPrefix}
        selected={snapshot.defenses}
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
  const [before, setBefore] = useState<DesignSnapshot>(SNAPSHOT_DEFAULT);
  const [after, setAfter] = useState<DesignSnapshot>({ ...SNAPSHOT_DEFAULT, defenses: ['code-fix'] });
  const result = useMemo(() => compareDesign(before, after), [before, after]);
  const markdown = useMemo(() => compareToMarkdown(result), [result]);
  const json = useMemo(() => compareToJson(result), [result]);
  const [copyState, setCopyState] = useState('idle');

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
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/practice">実務で使う</Link>
        <span aria-hidden="true">/</span>
        <span>Before / After 比較</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">実務 / 残存リスク比較</p>
        <h1 className="lesson__title">Before / After 残存リスク比較</h1>
        <p className="lesson__summary">
          変更前と変更後の構成・対策を選ぶと、変化の種類（根本解消・到達低減・被害範囲・検知のみ・悪化）と、残るリスクを並べます。対策を外した場合の悪化も確認できます。
        </p>
        <p className="lesson__meta">ルール版 {RULES_VERSION} / 比較 {result.topics.length} テーマ</p>
      </header>

      <section className="block" aria-labelledby="compare-input">
        <h2 id="compare-input" className="section-title">
          <span className="section-title__no">01</span>比較する 2 つの状態
        </h2>
        <div className="compare-columns">
          <SnapshotPanel title="Before" snapshot={before} onChange={setBefore} />
          <SnapshotPanel title="After" snapshot={after} onChange={setAfter} />
        </div>
        {result.unknowns.length > 0 && (
          <div className="panel panel--warn">
            <p className="panel__title">不明の入力: {result.unknowns.length} 件</p>
            <p>不明が残るテーマは「判定できない」として扱っています。安全側の結論には使っていません。</p>
          </div>
        )}
      </section>

      <section className="block" aria-labelledby="compare-result">
        <h2 id="compare-result" className="section-title">
          <span className="section-title__no">02</span>変化と残存リスク
        </h2>
        <div className="axes-grid">
          {(
            [
              ['rootCause', '根本原因の解消', result.axes.rootCause],
              ['reachability', '到達可能性の低減', result.axes.reachability],
              ['impact', '被害範囲の制限', result.axes.impact],
              ['detection', '検知のみ', result.axes.detection],
            ] as const
          ).map(([key, label, lines]) => (
            <div key={key} className="axis-card">
              <h3 className="axis-card__title">{label}</h3>
              {lines.length ? (
                <ul className="notes-list">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="note">該当なし</p>
              )}
            </div>
          ))}
        </div>

        <ul className="compare-list">
          {[...result.topics]
            .sort((a, b) => ORDER.indexOf(a.change) - ORDER.indexOf(b.change))
            .map((topic) => (
              <li key={topic.topicId} className={`compare-item compare-item--${topic.change}`}>
                <div className="compare-item__head">
                  <span className={`change-badge change-badge--${CHANGE_META[topic.change].tone}`}>{CHANGE_META[topic.change].label}</span>
                  <Link className="compare-item__title" to={`/lessons/${topic.lessonSlug}`}>
                    {topic.title}
                  </Link>
                  <span className="compare-item__status">
                    {topic.beforeStatus} → {topic.afterStatus}
                  </span>
                </div>
                <p className="compare-item__reason">{topic.reasons.join(' ')}</p>
                <p className="compare-item__meta">
                  {topic.afterDefenses.length > 0 ? `対策: ${topic.afterDefenses.join(' / ')}` : '対策: なし'}
                </p>
              </li>
            ))}
        </ul>

        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(markdown)}>
            {copyState === 'copied' ? 'コピーしました' : 'Markdown をコピー'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => copy(json)}>
            JSON をコピー
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setAfter({ ...SNAPSHOT_DEFAULT, defenses: ['code-fix'] })}>
            After を戻す
          </button>
          {copyState === 'failed' && <span className="note">この環境ではコピーできません。</span>}
        </div>
        <details className="markdown-export">
          <summary>Markdown として表示（共有・保存用）</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
        <details className="markdown-export">
          <summary>学習の手順</summary>
          <ol className="notes-list">
            <li>変更前の構成を Before に入れる。不明な項目は「不明」のまま残す。</li>
            <li>変更後の構成と対策を After に入れる。</li>
            <li>「根本原因の解消」と「検知のみ」を分けて読む。検知だけで安全と判断しない。</li>
            <li>残るリスクと次に確認することを、確認できる担当・期限に落とす。</li>
            <li>外部共有の前に、出典と限界の記載を確認する。</li>
            <li>
              もっと詳しく: {DEFENSES.filter((defense) => defense.kind === 'root').map((defense) => defense.label).join(' / ')} は原因寄り、{' '}
              {DEFENSES.filter((defense) => defense.kind === 'mitigation').map((defense) => defense.label).join(' / ')} は検知・低減です。
            </li>
          </ol>
        </details>
      </section>
    </article>
  );
}
