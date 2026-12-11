import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '../data/cases';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    practice: '実務で使う',
    title: '事故ケース',
    kicker: '実務 / 公開情報',
    heading: '公開情報で知られる事故ケース',
    summary:
      '公開資料から読み取れる範囲で、何が起きたか・なぜ起きたか・どの教材に対応するかを要約します。組織・個人・時期の断定や、攻撃の再現手順は扱いません。',
    meta: (count: number) => `${count} 件 / 確認できたことと不明なことを分けて記載`,
    howToRead: '読み方',
    readNotice:
      'ここに載せるのは、公的な資料で一般に説明されている型の事例です。個別の被害数・原因コード・社内事情は、確認できていないものは「不明」と書いています。断定的な因果や対策の効果を保証するものではありません。',
    whatHappened: '何が起きたか',
    whyItHappened: 'なぜ起きたか',
    confirmed: '確認できたこと',
    unknown: '不明なこと',
    takeaway: '持ち帰る判断',
    lesson: '対応する教材:',
    source: '出典:',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    practice: 'Use it at work',
    title: 'Incident cases',
    kicker: 'Practice / public information',
    heading: 'Incident cases known from public information',
    summary:
      'Summaries of what happened, why, and which lesson it maps to, limited to what public sources support. No attribution of organisations or individuals, no dates, and no attack steps.',
    meta: (count: number) => `${count} cases / known and unknown kept separate`,
    howToRead: 'How to read this',
    readNotice:
      'These are patterns described in public material. Where the number of victims, the faulty code or internal circumstances are not established, the summary says “unknown”. Nothing here claims a proven cause and effect or guarantees that a control works.',
    whatHappened: 'What happened',
    whyItHappened: 'Why it happened',
    confirmed: 'What is confirmed',
    unknown: 'What is unknown',
    takeaway: 'What to take away',
    lesson: 'Related lesson:',
    source: 'Source:',
  },
};

export function CasesPage() {
  const { lang } = useShell();
  const t = TEXT[lang];

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.heading}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(CASE_STUDIES.length)}</p>
      </header>

      <section className="block" aria-labelledby="cases-notice">
        <h2 id="cases-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.howToRead}
        </h2>
        <div className="panel">
          <p>{t.readNotice}</p>
        </div>
      </section>

      {CASE_STUDIES.map((entry, index) => {
        const text = lang === 'en' ? entry.en : entry;
        return (
          <section key={entry.id} className="block" aria-labelledby={`case-${entry.id}`}>
            <h2 id={`case-${entry.id}`} className="section-title">
              <span className="section-title__no">{String(index + 1).padStart(2, '0')}</span>
              {text.title}
            </h2>
            <dl className="checklist__meta">
              <div>
                <dt>{t.whatHappened}</dt>
                <dd>{text.whatHappened}</dd>
              </div>
              <div>
                <dt>{t.whyItHappened}</dt>
                <dd>{text.whyItHappened}</dd>
              </div>
              <div>
                <dt>{t.confirmed}</dt>
                <dd>{text.confirmed}</dd>
              </div>
              <div>
                <dt>{t.unknown}</dt>
                <dd>{text.unknown}</dd>
              </div>
              <div>
                <dt>{t.takeaway}</dt>
                <dd>{text.takeaway}</dd>
              </div>
            </dl>
            <p className="checklist__links">
              {t.lesson} <Link to={`/lessons/${entry.lessonSlug}`}>{lessonLabel(entry.lessonSlug)}</Link>
              {entry.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                  {t.source} {source.label}
                </a>
              ))}
            </p>
          </section>
        );
      })}
    </article>
  );
}
