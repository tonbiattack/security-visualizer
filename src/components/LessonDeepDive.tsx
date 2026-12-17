import { NewTabLink } from './NewTabLink';
import type { LessonDeepDive as LessonDeepDiveData } from '../data/lessonDeepDives';
import { GLOSSARY } from '../data/practice/glossary';
import { getLesson, getLessonEn } from '../data/lessons';
import type { Lang } from '../lib/i18n';

const TEXT = {
  ja: {
    title: '深掘り: 仕組み・誤解・残存リスク',
    lead: '入門では足りない人向けに、対策が効く理由と効かない条件を段階的に整理します。各項目は開いてから読めます。すべてを読む必要はありません。',
    prereq: '読む前の前提',
    intro: '入門: 何が起き、何をすればよいか',
    technical: '技術詳細: 仕組みと限界',
    practice: '実務の判断: どう選び、どう確認するか',
    why: 'なぜ対策が効くのか',
    fail: '効かない条件',
    exceptions: '対策が前提としない例外',
    misconceptions: 'よくある誤解と実際',
    examples: '具体例（架空の入力・構成）',
    residual: '残存リスク',
    myth: '誤解',
    reality: '実際',
    terms: 'この教材の用語',
    next: '次に読む教材',
    sources: '一次資料（版・確認日）',
    checked: '確認日',
    version: '版',
    termLink: '用語集で見る',
    open: '開く',
  },
  en: {
    title: 'Deep dive: mechanisms, misconceptions and residual risk',
    lead: 'For readers who want more than the introduction, this organizes why controls work and when they fail. Each item opens on demand; you do not need to read everything.',
    prereq: 'Prerequisites',
    intro: 'Intro: what happens and what to do',
    technical: 'Technical detail: mechanisms and limits',
    practice: 'Practitioner judgement: what to choose and how to verify',
    why: 'Why the control works',
    fail: 'When the control fails',
    exceptions: 'Exceptions the control does not assume',
    misconceptions: 'Common misconceptions and reality',
    examples: 'Concrete examples (fictional input and setup)',
    residual: 'Residual risk',
    myth: 'Misconception',
    reality: 'Reality',
    terms: 'Terms used in this lesson',
    next: 'Read next',
    sources: 'Primary sources (version and checked date)',
    checked: 'Checked',
    version: 'Version',
    termLink: 'Open glossary',
    open: 'Open',
  },
} as const;

function termHref(slug: string, term: string): string {
  const entry = GLOSSARY.find((item) => item.term === term);
  const key = entry?.term ?? term;
  return `/glossary#term-${entry?.lessonSlug ?? slug}-${key}`;
}

export function LessonDeepDive({ deepDive, slug, lang }: { deepDive: LessonDeepDiveData; slug: string; lang: Lang }) {
  const t = TEXT[lang];
  const list = (items: LessonDeepDiveData['intro'], heading?: string) =>
    items.length > 0 ? (
      <div className="deepdive__group">
        {heading ? <h4 className="deepdive__heading">{heading}</h4> : null}
        <ul className="list">
          {items.map((item) => (
            <li key={item[lang]}>{item[lang]}</li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <section id="deepdive" className="block deepdive" aria-labelledby="h-deepdive">
      <h2 id="h-deepdive" className="section-title">
        <span className="section-title__no">07</span>
        {t.title}
      </h2>
      <p className="block__lead">{t.lead}</p>

      <p className="deepdive__prereq">
        <strong>{t.prereq}:</strong> {deepDive.prerequisites[lang]}
      </p>

      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.intro}</summary>
        {list(deepDive.intro)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.technical}</summary>
        {list(deepDive.technical)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.practice}</summary>
        {list(deepDive.practice)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.why}</summary>
        {list(deepDive.whyControlsWork)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.fail}</summary>
        {list(deepDive.whenControlsFail)}
        {list(deepDive.exceptions, t.exceptions)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.misconceptions}</summary>
        <ul className="deepdive__myths">
          {deepDive.misconceptions.map((item) => (
            <li key={item.myth[lang]} className="deepdive__myth">
              <p>
                <span className="deepdive__badge deepdive__badge--myth">{t.myth}</span> {item.myth[lang]}
              </p>
              <p>
                <span className="deepdive__badge deepdive__badge--reality">{t.reality}</span> {item.reality[lang]}
              </p>
            </li>
          ))}
        </ul>
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.examples}</summary>
        {list(deepDive.examples)}
      </details>
      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.residual}</summary>
        {list(deepDive.residualRisks)}
      </details>

      {deepDive.terms.length > 0 ? (
        <div className="deepdive__group">
          <h4 className="deepdive__heading">{t.terms}</h4>
          <ul className="chips">
            {deepDive.terms.map((term) => (
              <li key={term}>
                <NewTabLink className="chip" to={termHref(slug, term)}>
                  {term}
                </NewTabLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {deepDive.nextLessons.length > 0 ? (
        <div className="deepdive__group">
          <h4 className="deepdive__heading">{t.next}</h4>
          <ul className="deepdive__next">
            {deepDive.nextLessons.map((next) => {
              const lesson = getLesson(next);
              if (!lesson) return null;
              const title = lang === 'en' ? getLessonEn(next)?.title ?? lesson.title : lesson.title;
              return (
                <li key={next}>
                  <NewTabLink to={`/lessons/${next}`}>{title}</NewTabLink>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <details className="deepdive__details">
        <summary className="deepdive__summary">{t.sources}</summary>
        <ul className="deepdive__sources">
          {deepDive.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.title}
              </a>{' '}
              — {source.publisher} · {t.version}: {source.version[lang]} · {t.checked}:{' '}
              <time dateTime={source.checkedOn}>{source.checkedOn}</time>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
