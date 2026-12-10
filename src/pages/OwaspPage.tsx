import { Link } from 'react-router-dom';
import { OWASP_CATEGORIES, OWASP_CHECKED, OWASP_SOURCE, OWASP_VERSION } from '../data/practice/owasp';
import { LESSONS } from '../data/lessons';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

export function OwaspPage() {
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">OWASP 対応表</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">OWASP Top 10 との対応</h1>
        <p className="lesson__summary">
          このサイトの教材が、OWASP Top 10 のどのカテゴリに関係するかを整理した表です。
          「直接」はカテゴリの中心的な弱点を教材で扱っているもの、「一部」は周辺の条件だけを扱うものです。
          対応表は、教材が無い範囲を隠すためではなく、扱っていない範囲を明示するために置いています。
        </p>
      </header>

      <section className="block" aria-labelledby="owasp-meta">
        <h2 id="owasp-meta" className="section-title">
          <span className="section-title__no">00</span>版と確認日
        </h2>
        <dl className="lesson__facts">
          <div>
            <dt>対象の版</dt>
            <dd>{OWASP_VERSION}</dd>
          </div>
          <div>
            <dt>確認日</dt>
            <dd>{OWASP_CHECKED}</dd>
          </div>
          <div>
            <dt>一次資料</dt>
            <dd>
              <a href={OWASP_SOURCE} target="_blank" rel="noreferrer noopener">
                top10.owasp.org <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
        </dl>
        <p className="note">
          分類は 2025 年版の並びに合わせています。2021 年版とはカテゴリの構成が異なるため、古い資料と照合するときは
          版を確認してください。SSRF は 2025 年版で独立したカテゴリになっていないため、到達先の制御として
          A01 に一部だけ関連付けています。
        </p>
      </section>

      <section className="block" aria-labelledby="owasp-list">
        <h2 id="owasp-list" className="section-title">
          <span className="section-title__no">01</span>カテゴリ別の対応
        </h2>

        <div className="owasp-list">
          {OWASP_CATEGORIES.map((category) => (
            <section key={category.id} className="owasp-card" id={category.id} aria-labelledby={`${category.id}-title`}>
              <div className="owasp-card__head">
                <p className="owasp-card__id">{category.id}</p>
                <h3 id={`${category.id}-title`} className="owasp-card__title">
                  {category.nameJa}
                </h3>
                <p className="owasp-card__en">{category.name}</p>
              </div>
              <p className="owasp-card__summary">{category.summary}</p>

              <div className="owasp-card__section">
                <p className="owasp-card__label">この教材で扱う範囲</p>
                {category.mappings.length === 0 ? (
                  <p className="note">直接扱う教材はありません。</p>
                ) : (
                  <ul className="owasp-card__lessons">
                    {category.mappings.map((mapping) => (
                      <li key={mapping.lessonSlug}>
                        <Link to={`/lessons/${mapping.lessonSlug}`}>
                          {LESSON_TITLE.get(mapping.lessonSlug) ?? mapping.lessonSlug}
                        </Link>
                        <span className={`coverage coverage--${mapping.level}`}>
                          {mapping.level === 'direct' ? '直接' : '一部'}
                        </span>
                        {mapping.note ? <span className="owasp-card__mapping-note">{mapping.note}</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="owasp-card__section">
                <p className="owasp-card__label">扱っていない範囲</p>
                <p className="note">{category.gaps}</p>
              </div>

              <p className="owasp-card__cwes">
                <span className="owasp-card__label">関連 CWE</span>{' '}
                {category.cwes.map((cwe) => (
                  <Link key={cwe} className="cwe" to={`/findings?cwe=${encodeURIComponent(cwe)}`}>
                    {cwe}
                  </Link>
                ))}
              </p>
            </section>
          ))}
        </div>
      </section>

      <p className="note">
        対応表は教材の守備範囲を示すもので、組織の対策状況や診断結果を評価するものではありません。
        正式な分類・評価は一次資料と実際の構成で確認してください。
      </p>
    </article>
  );
}
