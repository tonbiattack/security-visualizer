import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  INCIDENT_KIND_LABELS,
  INCIDENT_ROLE_LABELS,
  REAL_INCIDENTS,
} from '../data/cases';
import {
  INCIDENT_LESSON_TAGS,
  LESSON_TAG_BASIS_LABELS,
  tagsForIncident,
  type IncidentLessonTag,
  type IncidentLessonTagLink,
} from '../data/incidentLessonTags';
import { lessonLabel, reviewDesign, type DesignProfile } from '../lib/review';
import { useShell } from '../lib/lang';
import { OWASP_MAP } from '../data/practice/owasp';
import type { OwaspId } from '../lib/practice';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { CASE_QUIZ } from '../data/caseQuiz';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    cases: '事故ケース',
    kicker: '実在事故 / 教訓タグ',
    title: '事故の教訓タグから横断学習',
    summary:
      '実在事故の持ち帰りを、最小権限・委託先管理・監視などの教訓タグに分類し、関連する事故・教材・設計レビュー項目・クイズを横断して辿れるようにします。',
    meta: (incidents: number, tags: number) => `実在事例 ${incidents} 件 / 教訓タグ ${tags} 個`,
    noticeTitle: '読み方と限界',
    notice:
      'タグは学習のために分類したもので、事故の原因を断定するものではありません。「公表された原因・対策」は一次資料に書かれた内容、「学習上の教訓」は一般的な点検テーマです。両者をバッジで区別し、根拠のない分類は避けています。',
    tagsTitle: '教訓タグ一覧',
    tagsLead:
      'タグごとに、関連する事故・教材・設計レビュー項目・クイズ・OWASP/CWE 分類をまとめています。タグ名を押すと、そのタグの詳細へ移動します。',
    incidentsTitle: '事故別のタグ',
    incidentsLead:
      '各事故の持ち帰りをタグへ関連付けています。バッジで「公表された原因・対策」と「学習上の教訓」を区別しています。',
    relatedIncidents: '関連する事故',
    relatedLessons: '関連する教材',
    reviewItems: '設計レビュー項目',
    quizzes: '関連クイズ',
    classifications: 'OWASP / CWE',
    basis: '根拠',
    viewIncident: '事故ケースを見る',
    viewTag: 'タグの詳細を見る',
    noItems: '該当なし',
    quizLink: 'クイズを開く',
    caseQuizLink: 'ケーススタディクイズを開く',
    reviewLink: '設計レビューを開く',
    owaspLink: 'OWASP 分類を見る',
    cweLink: '逆引きで CWE を検索',
    backToCases: '事故ケース一覧へ',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    cases: 'Incident cases',
    kicker: 'Real incidents / lesson tags',
    title: 'Cross-cutting learning from incident lesson tags',
    summary:
      'Classify the takeaways from real incidents into lesson tags such as least privilege, vendor management and monitoring, then follow related incidents, lessons, design review items and quizzes across the site.',
    meta: (incidents: number, tags: number) => `${incidents} real incidents / ${tags} lesson tags`,
    noticeTitle: 'How to read this, and its limits',
    notice:
      'Tags are a learning classification and do not establish the cause of an incident. “Published cause or response” reflects primary sources; “Learning takeaway” is a general review theme. Badges distinguish the two, and unsupported classifications are avoided.',
    tagsTitle: 'Lesson tags',
    tagsLead:
      'Each tag collects related incidents, lessons, design review items, quizzes and OWASP/CWE classifications. Select a tag name to jump to its details.',
    incidentsTitle: 'Tags by incident',
    incidentsLead:
      'Each incident’s takeaways are linked to tags. Badges distinguish “Published cause or response” from “Learning takeaway”.',
    relatedIncidents: 'Related incidents',
    relatedLessons: 'Related lessons',
    reviewItems: 'Design review items',
    quizzes: 'Related quizzes',
    classifications: 'OWASP / CWE',
    basis: 'Basis',
    viewIncident: 'View incident case',
    viewTag: 'View tag details',
    noItems: 'None',
    quizLink: 'Open quiz',
    caseQuizLink: 'Open case study quiz',
    reviewLink: 'Open design review',
    owaspLink: 'View OWASP category',
    cweLink: 'Search CWE in the findings lookup',
    backToCases: 'Back to incident cases',
  },
} as const;

const ALL_ITEMS_PROFILE: DesignProfile = {
  exposure: 'intranet',
  auth: 'none',
  personalData: 'yes',
  externalCalls: 'yes',
  adminPath: 'yes',
  network: 'flat',
  waf: 'yes',
  dbPrivilege: 'shared',
  tls: 'no',
};

function incidentsForTag(tagId: string) {
  return REAL_INCIDENTS.flatMap((incident) => {
    const link = tagsForIncident(incident.id).find((entry) => entry.tagId === tagId);
    return link ? [{ incident, link }] : [];
  });
}

export function IncidentLessonsPage() {
  const { lang } = useShell();
  const t = TEXT[lang];

  const reviewTitles = useMemo(
    () => new Map(reviewDesign(ALL_ITEMS_PROFILE, lang).items.map((item) => [item.id, item.title])),
    [lang],
  );
  const quizById = useMemo(() => new Map(QUIZ_QUESTIONS.map((question) => [question.id, question])), []);
  const caseQuizById = useMemo(() => new Map(CASE_QUIZ.map((question) => [question.id, question])), []);

  const renderTagCard = (tag: IncidentLessonTag) => {
    const incidents = incidentsForTag(tag.id);
    return (
      <section key={tag.id} id={tag.id} className="case-card" aria-labelledby={`tag-${tag.id}`}>
        <h3 id={`tag-${tag.id}`} className="case-card__title">
          {tag.label[lang]}
        </h3>
        <p className="case-card__summary">{tag.summary[lang]}</p>

        <p className="case-card__sub">{t.relatedIncidents}</p>
        {incidents.length === 0 ? (
          <p>{t.noItems}</p>
        ) : (
          <ul className="case-sources">
            {incidents.map(({ incident, link }) => (
              <li key={incident.id}>
                <span className="case-badge">{LESSON_TAG_BASIS_LABELS[link.basis][lang]}</span>{' '}
                <NewTabLink to={`/cases?case=${incident.id}`}>
                  {lang === 'en' ? incident.organizationEn : incident.organization}
                </NewTabLink>
                <span className="case-card__summary"> — {link.reason[lang]}</span>
              </li>
            ))}
          </ul>
        )}

        <p className="case-card__sub">{t.relatedLessons}</p>
        <p className="checklist__links">
          {tag.lessons.map((slug, index) => (
            <span key={slug}>
              {index > 0 ? ' / ' : null}
              <NewTabLink to={`/lessons/${slug}`}>{lessonLabel(slug, lang)}</NewTabLink>
            </span>
          ))}
        </p>

        <p className="case-card__sub">{t.reviewItems}</p>
        {tag.reviewItems.length === 0 ? (
          <p>{t.noItems}</p>
        ) : (
          <p className="checklist__links">
            {tag.reviewItems.map((id, index) => (
              <span key={id}>
                {index > 0 ? ' / ' : null}
                <NewTabLink to="/review">{reviewTitles.get(id) ?? id}</NewTabLink>
              </span>
            ))}
          </p>
        )}

        <p className="case-card__sub">{t.quizzes}</p>
        <p className="checklist__links">
          {tag.quizIds.map((id, index) => {
            const quiz = quizById.get(id);
            const caseQuiz = caseQuizById.get(id);
            const href = quiz ? '/quiz' : caseQuiz ? '/cases/quiz' : '/quiz';
            return (
              <span key={id}>
                {index > 0 ? ' / ' : null}
                <NewTabLink to={href}>{id}</NewTabLink>
              </span>
            );
          })}
        </p>

        <p className="case-card__sub">{t.classifications}</p>
        <p className="checklist__links">
          {tag.owasp.map((id) => {
            const category = OWASP_MAP.get(id as OwaspId);
            return (
              <span key={id}>
                <NewTabLink to={`/owasp#${id}`}>
                  {id} {category ? (lang === 'en' ? category.name : category.nameJa) : ''}
                </NewTabLink>{' '}
              </span>
            );
          })}
          {tag.cwes.map((cwe) => (
            <span key={cwe}>
              <NewTabLink to={`/findings?q=${encodeURIComponent(cwe)}`}>{cwe}</NewTabLink>{' '}
            </span>
          ))}
        </p>
      </section>
    );
  };

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/cases">{t.cases}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(REAL_INCIDENTS.length, INCIDENT_LESSON_TAGS.length)}</p>
        <p className="case-quiz__link">
          <Link className="btn btn--ghost" to="/cases">
            {t.backToCases}
          </Link>
        </p>
      </header>

      <section className="block" aria-labelledby="tags-notice">
        <h2 id="tags-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel">
          <p>{t.notice}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="tags-list">
        <h2 id="tags-list" className="section-title">
          <span className="section-title__no">01</span>
          {t.tagsTitle}
        </h2>
        <p className="lead">{t.tagsLead}</p>
        {INCIDENT_LESSON_TAGS.map(renderTagCard)}
      </section>

      <section className="block" aria-labelledby="tags-incidents">
        <h2 id="tags-incidents" className="section-title">
          <span className="section-title__no">02</span>
          {t.incidentsTitle}
        </h2>
        <p className="lead">{t.incidentsLead}</p>
        {REAL_INCIDENTS.map((incident) => {
          const links = tagsForIncident(incident.id);
          return (
            <section
              key={incident.id}
              id={`tag-incident-${incident.id}`}
              className="case-card"
              aria-labelledby={`tag-incident-title-${incident.id}`}
            >
              <h3 id={`tag-incident-title-${incident.id}`} className="case-card__title">
                <NewTabLink to={`/cases?case=${incident.id}`}>
                  {lang === 'en' ? incident.organizationEn : incident.organization}
                </NewTabLink>
              </h3>
              <p className="case-card__badges">
                <span className="case-badge">{INCIDENT_KIND_LABELS[incident.kind][lang]}</span>
                <span className="case-badge">{INCIDENT_ROLE_LABELS[incident.role][lang]}</span>
              </p>
              <ul className="case-sources">
                {links.map((link: IncidentLessonTagLink) => {
                  const tag = INCIDENT_LESSON_TAGS.find((entry) => entry.id === link.tagId);
                  return (
                    <li key={link.tagId}>
                      <span className="case-badge">{LESSON_TAG_BASIS_LABELS[link.basis][lang]}</span>{' '}
                      <NewTabLink to={`/cases/lessons#${link.tagId}`}>{tag?.label[lang] ?? link.tagId}</NewTabLink>
                      <span className="case-card__summary"> — {link.reason[lang]}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </section>
    </article>
  );
}
