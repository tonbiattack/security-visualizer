import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '../data/cases';
import { lessonLabel } from '../lib/review';

export function CasesPage() {
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/practice">実務で使う</Link>
        <span aria-hidden="true">/</span>
        <span>事故ケース</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">実務 / 公開情報</p>
        <h1 className="lesson__title">公開情報で知られる事故ケース</h1>
        <p className="lesson__summary">
          公開資料から読み取れる範囲で、何が起きたか・なぜ起きたか・どの教材に対応するかを要約します。組織・個人・時期の断定や、攻撃の再現手順は扱いません。
        </p>
        <p className="lesson__meta">{CASE_STUDIES.length} 件 / 確認できたことと不明なことを分けて記載</p>
      </header>

      <section className="block" aria-labelledby="cases-notice">
        <h2 id="cases-notice" className="section-title">
          <span className="section-title__no">00</span>読み方
        </h2>
        <div className="panel">
          <p>
            ここに載せるのは、公的な資料で一般に説明されている型の事例です。個別の被害数・原因コード・社内事情は、<strong>確認できていないものは「不明」</strong>と書いています。断定的な因果や対策の効果を保証するものではありません。
          </p>
        </div>
      </section>

      {CASE_STUDIES.map((entry, index) => (
        <section key={entry.id} className="block" aria-labelledby={`case-${entry.id}`}>
          <h2 id={`case-${entry.id}`} className="section-title">
            <span className="section-title__no">{String(index + 1).padStart(2, '0')}</span>
            {entry.title}
          </h2>
          <dl className="checklist__meta">
            <div>
              <dt>何が起きたか</dt>
              <dd>{entry.whatHappened}</dd>
            </div>
            <div>
              <dt>なぜ起きたか</dt>
              <dd>{entry.whyItHappened}</dd>
            </div>
            <div>
              <dt>確認できたこと</dt>
              <dd>{entry.confirmed}</dd>
            </div>
            <div>
              <dt>不明なこと</dt>
              <dd>{entry.unknown}</dd>
            </div>
            <div>
              <dt>持ち帰る判断</dt>
              <dd>{entry.takeaway}</dd>
            </div>
          </dl>
          <p className="checklist__links">
            対応する教材: <Link to={`/lessons/${entry.lessonSlug}`}>{lessonLabel(entry.lessonSlug)}</Link>
            {entry.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                出典: {source.label}
              </a>
            ))}
          </p>
        </section>
      ))}
    </article>
  );
}
