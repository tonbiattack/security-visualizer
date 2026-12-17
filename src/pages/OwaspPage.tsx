import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { OWASP_CATEGORIES, OWASP_CHECKED, OWASP_SOURCE, OWASP_VERSION } from '../data/practice/owasp';
import { OWASP_EN, OWASP_NOTE_EN } from '../data/practice/owaspI18n';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { useShell } from '../lib/lang';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: 'OWASP 対応表',
    title: 'OWASP Top 10 との対応',
    lead: 'このサイトの教材が、OWASP Top 10 のどのカテゴリに関係するかを整理した表です。「直接」はカテゴリの中心的な弱点を教材で扱っているもの、「一部」は周辺の条件だけを扱うものです。対応表は、教材が無い範囲を隠すためではなく、扱っていない範囲を明示するために置いています。',
    version: '版と確認日',
    dtVersion: '対象の版',
    dtChecked: '確認日',
    dtSource: '一次資料',
    metaNote:
      '分類は 2025 年版の並びに合わせています。2021 年版とはカテゴリの構成が異なるため、古い資料と照合するときは版を確認してください。SSRF は 2025 年版で独立したカテゴリになっていないため、到達先の制御として A01 に一部だけ関連付けています。',
    listTitle: 'カテゴリ別の対応',
    scopeLabel: 'この教材で扱う範囲',
    noLessons: '直接扱う教材はありません。',
    levelDirect: '直接',
    levelPartial: '一部',
    gapsLabel: '扱っていない範囲',
    cwesLabel: '関連 CWE',
    footer:
      '対応表は教材の守備範囲を示すもので、組織の対策状況や診断結果を評価するものではありません。正式な分類・評価は一次資料と実際の構成で確認してください。',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'OWASP mapping',
    title: 'Mapping to the OWASP Top 10',
    lead: 'This table shows how the lessons on this site relate to each OWASP Top 10 category. “Direct” means the lesson covers the central weakness of the category; “partial” means it covers only the surrounding conditions. The table exists to show what is not covered, not to hide the gaps.',
    version: 'Version and check date',
    dtVersion: 'Version',
    dtChecked: 'Checked',
    dtSource: 'Primary source',
    metaNote:
      'The order follows the 2025 edition. The category structure differs from 2021, so check the edition before comparing with older material. SSRF is not a separate category in 2025, so it is linked to A01 only as control of the destination.',
    listTitle: 'Coverage by category',
    scopeLabel: 'Covered by lessons',
    noLessons: 'No lesson covers this category directly.',
    levelDirect: 'Direct',
    levelPartial: 'Partial',
    gapsLabel: 'Not covered',
    cwesLabel: 'Related CWEs',
    footer:
      'This table shows the scope of the lessons. It does not assess an organization’s controls or the results of an assessment. For formal classification and evaluation, check the primary source against the actual configuration.',
  },
} as const;

export function OwaspPage() {
  const { lang } = useShell();
  const text = TEXT[lang];

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'breadcrumb' : 'パンくず'}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="owasp-meta">
        <h2 id="owasp-meta" className="section-title">
          <span className="section-title__no">00</span>
          {text.version}
        </h2>
        <dl className="lesson__facts">
          <div>
            <dt>{text.dtVersion}</dt>
            <dd>{OWASP_VERSION}</dd>
          </div>
          <div>
            <dt>{text.dtChecked}</dt>
            <dd>{OWASP_CHECKED}</dd>
          </div>
          <div>
            <dt>{text.dtSource}</dt>
            <dd>
              <a href={OWASP_SOURCE} target="_blank" rel="noreferrer noopener">
                top10.owasp.org <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
        </dl>
        <p className="note">{text.metaNote}</p>
      </section>

      <section className="block" aria-labelledby="owasp-list">
        <h2 id="owasp-list" className="section-title">
          <span className="section-title__no">01</span>
          {text.listTitle}
        </h2>

        <div className="owasp-list">
          {OWASP_CATEGORIES.map((category) => {
            const en = OWASP_EN[category.id];
            const summary = lang === 'en' ? en.summary : category.summary;
            const gaps = lang === 'en' ? en.gaps : category.gaps;
            return (
              <section key={category.id} className="owasp-card" id={category.id} aria-labelledby={`${category.id}-title`}>
                <div className="owasp-card__head">
                  <p className="owasp-card__id">{category.id}</p>
                  <h3 id={`${category.id}-title`} className="owasp-card__title">
                    {lang === 'en' ? category.name : category.nameJa}
                  </h3>
                  <p className="owasp-card__en">{lang === 'en' ? category.nameJa : category.name}</p>
                </div>
                <p className="owasp-card__summary">{summary}</p>

                <div className="owasp-card__section">
                  <p className="owasp-card__label">{text.scopeLabel}</p>
                  {category.mappings.length === 0 ? (
                    <p className="note">{text.noLessons}</p>
                  ) : (
                    <ul className="owasp-card__lessons">
                      {category.mappings.map((mapping) => {
                        const note = lang === 'en' ? OWASP_NOTE_EN[`${mapping.lessonSlug}:${category.id}`] : mapping.note;
                        return (
                          <li key={mapping.lessonSlug}>
                            <NewTabLink to={`/lessons/${mapping.lessonSlug}`}>
                              {lang === 'en'
                                ? (LESSON_EN[mapping.lessonSlug]?.title ?? LESSON_TITLE.get(mapping.lessonSlug) ?? mapping.lessonSlug)
                                : (LESSON_TITLE.get(mapping.lessonSlug) ?? mapping.lessonSlug)}
                            </NewTabLink>
                            <span className={`coverage coverage--${mapping.level}`}>
                              {mapping.level === 'direct' ? text.levelDirect : text.levelPartial}
                            </span>
                            {note ? <span className="owasp-card__mapping-note">{note}</span> : null}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="owasp-card__section">
                  <p className="owasp-card__label">{text.gapsLabel}</p>
                  <p className="note">{gaps}</p>
                </div>

                <p className="owasp-card__cwes">
                  <span className="owasp-card__label">{text.cwesLabel}</span>{' '}
                  {category.cwes.map((cwe) => (
                    <NewTabLink key={cwe} className="cwe" to={`/findings?cwe=${encodeURIComponent(cwe)}`}>
                      {cwe}
                    </NewTabLink>
                  ))}
                </p>
              </section>
            );
          })}
        </div>
      </section>

      <p className="note">{text.footer}</p>
    </article>
  );
}

