import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  SYLLABUS_AM2_SOURCE,
  SYLLABUS_AM2_VERSION,
  SYLLABUS_CHECKED,
  SYLLABUS_EXAM_GUIDE_SOURCE,
  SYLLABUS_EXAM_GUIDE_VERSION,
  SYLLABUS_INDEX_SOURCE,
  SYLLABUS_MAJORS,
  SYLLABUS_SOURCE,
  SYLLABUS_STATUS_LABEL,
  SYLLABUS_VERSION,
  syllabusCoverage,
} from '../data/syllabus';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { useShell } from '../lib/lang';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '支援士試験 対応表',
    title: '情報処理安全確保支援士試験と教材の対応',
    lead: 'このサイトの教材が、情報処理安全確保支援士試験（レベル4）のシラバスのどの項目に関係するかを整理した表です。日本固有の国家試験で、試験の網羅性や合格を保証するものではありません。過去問題は転載せず、公式の出典と確認日を添えています。',
    version: '版と確認日',
    dtVersion: '対象の版',
    dtChecked: '確認日',
    dtSource: '一次資料',
    dtExamGuide: '試験要綱',
    dtAm2: '追補版（科目A-2）',
    metaNote:
      '対応は 2023-12-25 掲載のシラバス Ver.2.1 を基準にしています。2027年度の新試験制度に向けたシラバス案 Ver.0.1（2026-08-31 掲載）は案の段階のため、この表には反映していません。最新の版は IPA 公式ページで確認してください。',
    summaryTitle: '対応の概要',
    summaryLead: '小項目30件のうち、教材で直接扱うもの・一部だけ扱うもの・未収録のものを数えています。',
    countDirect: '直接',
    countPartial: '一部',
    countNone: '未収録',
    countTotal: '小項目',
    listTitle: '大項目・小項目別の対応',
    scopeLabel: '対応する教材',
    noLessons: '対応する教材はありません。',
    gapsLabel: '扱っていない範囲・注意',
    roadmapLink: '学習ロードマップを見る',
    owaspLink: 'OWASP Top 10 との対応を見る',
    footer:
      '対応表は教材の守備範囲を示すもので、試験の出題範囲を網羅するものではありません。正式な範囲は IPA のシラバスと試験要綱で確認してください。',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Specialist exam mapping',
    title: 'Information security specialist exam and lesson mapping',
    lead: 'This table shows how the lessons on this site relate to the syllabus of the Information Security Specialist Examination (Level 4), a Japanese national exam. It does not guarantee coverage of the exam or a passing result. Past questions are not reproduced; official sources and check dates are given.',
    version: 'Version and check date',
    dtVersion: 'Version',
    dtChecked: 'Checked',
    dtSource: 'Primary source',
    dtExamGuide: 'Exam guide',
    dtAm2: 'Supplement (Subject A-2)',
    metaNote:
      'The mapping is based on Syllabus Ver.2.1, published 2023-12-25. The draft syllabus Ver.0.1 for the 2027 exam reform (published 2026-08-31) is still a draft and is not reflected here. Check the IPA official page for the latest version.',
    summaryTitle: 'Coverage summary',
    summaryLead: 'Of the 30 sub-items, these counts show which are covered directly, partially, or not at all.',
    countDirect: 'Direct',
    countPartial: 'Partial',
    countNone: 'Not covered',
    countTotal: 'Sub-items',
    listTitle: 'Coverage by major and sub-item',
    scopeLabel: 'Related lessons',
    noLessons: 'No lesson covers this item.',
    gapsLabel: 'Not covered / notes',
    roadmapLink: 'Open the learning roadmap',
    owaspLink: 'See the OWASP Top 10 mapping',
    footer:
      'This table shows the scope of the lessons. It does not cover the full exam scope. For the official scope, check the IPA syllabus and exam guide.',
  },
} as const;

export function SyllabusPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const coverage = syllabusCoverage();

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

      <section className="block" aria-labelledby="syllabus-meta">
        <h2 id="syllabus-meta" className="section-title">
          <span className="section-title__no">00</span>
          {text.version}
        </h2>
        <dl className="lesson__facts">
          <div>
            <dt>{text.dtVersion}</dt>
            <dd>{SYLLABUS_VERSION}</dd>
          </div>
          <div>
            <dt>{text.dtChecked}</dt>
            <dd>{SYLLABUS_CHECKED}</dd>
          </div>
          <div>
            <dt>{text.dtSource}</dt>
            <dd>
              <a href={SYLLABUS_SOURCE} target="_blank" rel="noreferrer noopener">
                IPA syllabus PDF <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
          <div>
            <dt>{text.dtExamGuide}</dt>
            <dd>
              <a href={SYLLABUS_EXAM_GUIDE_SOURCE} target="_blank" rel="noreferrer noopener">
                {SYLLABUS_EXAM_GUIDE_VERSION} <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
          <div>
            <dt>{text.dtAm2}</dt>
            <dd>
              <a href={SYLLABUS_AM2_SOURCE} target="_blank" rel="noreferrer noopener">
                {SYLLABUS_AM2_VERSION} <span aria-hidden="true">↗</span>
              </a>
            </dd>
          </div>
        </dl>
        <p className="note">{text.metaNote}</p>
        <p className="note">
          <a href={SYLLABUS_INDEX_SOURCE} target="_blank" rel="noreferrer noopener">
            IPA シラバス一覧 <span aria-hidden="true">↗</span>
          </a>
        </p>
      </section>

      <section className="block" aria-labelledby="syllabus-summary">
        <h2 id="syllabus-summary" className="section-title">
          <span className="section-title__no">01</span>
          {text.summaryTitle}
        </h2>
        <p className="note">{text.summaryLead}</p>
        <ul className="syllabus-counts">
          <li className="syllabus-count syllabus-count--direct">
            {text.countDirect} <strong>{coverage.direct}</strong>
          </li>
          <li className="syllabus-count syllabus-count--partial">
            {text.countPartial} <strong>{coverage.partial}</strong>
          </li>
          <li className="syllabus-count syllabus-count--none">
            {text.countNone} <strong>{coverage.none}</strong>
          </li>
          <li className="syllabus-count">
            {text.countTotal} <strong>{coverage.total}</strong>
          </li>
        </ul>
      </section>

      <section className="block" aria-labelledby="syllabus-list">
        <h2 id="syllabus-list" className="section-title">
          <span className="section-title__no">02</span>
          {text.listTitle}
        </h2>

        {SYLLABUS_MAJORS.map((major) => (
          <section key={major.id} className="syllabus-major" aria-labelledby={`syllabus-major-${major.id}`}>
            <h3 id={`syllabus-major-${major.id}`} className="syllabus-major__title">
              <span className="syllabus-major__no">{major.id}</span>
              {major.title[lang]}
            </h3>
            <div className="owasp-list">
              {major.items.map((item) => (
                <section key={item.id} className="owasp-card" id={item.id} aria-labelledby={`${item.id}-title`}>
                  <div className="owasp-card__head">
                    <p className="owasp-card__id">{item.id}</p>
                    <h4 id={`${item.id}-title`} className="owasp-card__title">
                      {item.title[lang]}
                    </h4>
                    <p className="owasp-card__en">{item.title[lang === 'en' ? 'ja' : 'en']}</p>
                  </div>
                  <p className="owasp-card__summary">{item.summary[lang]}</p>

                  <div className="owasp-card__section">
                    <p className="owasp-card__label">
                      {text.scopeLabel}{' '}
                      <span className={`coverage coverage--${item.status}`}>
                        {SYLLABUS_STATUS_LABEL[item.status][lang]}
                      </span>
                    </p>
                    {item.lessons.length === 0 ? (
                      <p className="note">{text.noLessons}</p>
                    ) : (
                      <ul className="owasp-card__lessons">
                        {item.lessons.map((slug) => (
                          <li key={slug}>
                            <NewTabLink to={`/lessons/${slug}`}>
                              {lang === 'en'
                                ? (LESSON_EN[slug]?.title ?? LESSON_TITLE.get(slug) ?? slug)
                                : (LESSON_TITLE.get(slug) ?? slug)}
                            </NewTabLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="owasp-card__section">
                    <p className="owasp-card__label">{text.gapsLabel}</p>
                    <p className="note">{item.note[lang]}</p>
                  </div>
                </section>
              ))}
            </div>
          </section>
        ))}
      </section>

      <p className="note">
        <NewTabLink to="/roadmap">{text.roadmapLink}</NewTabLink>
        {' ・ '}
        <NewTabLink to="/owasp">{text.owaspLink}</NewTabLink>
      </p>
      <p className="note">{text.footer}</p>
    </article>
  );
}
