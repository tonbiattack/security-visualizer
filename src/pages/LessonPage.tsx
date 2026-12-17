import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { BeginnerGuide } from '../components/BeginnerGuide';
import { CodeBlock } from '../components/CodeBlock';
import { FlowDiagram } from '../components/FlowDiagram';
import { ReferenceList } from '../components/ReferenceList';
import { LessonDeepDive } from '../components/LessonDeepDive';
import { CATEGORY_MAP } from '../data/categories';
import { beginnerEntry } from '../data/beginner';
import { DIFFICULTY_LABEL, lessonDifficulty } from '../data/lessonLevels';
import { LESSONS, getLesson, getLessonEn } from '../data/lessons';
import { lessonEn } from '../data/lessonsI18n';
import { prerequisitesOf } from '../data/roadmap';
import { LESSON_RELATION_LABELS, incidentsForLesson } from '../data/cases';
import { LESSON_DEEP_DIVES } from '../data/lessonDeepDives';
import { useHomeText, useLessonText } from '../lib/i18n';
import type { Lesson } from '../types';
import { useShell } from '../lib/lang';
import { PROGRESS_STATUSES, setStatus, statusOf, useProgress } from '../lib/progress';
import { SITE_URL, copyText, lessonImageUrl, lessonUrl } from '../lib/share';
import { caseHref } from '../lib/caseSearch';
import {
  LAST_REVIEWED,
  REVIEW_SCOPE,
  REVIEW_SCOPE_EN,
  VOLATILE_LESSONS,
  VOLATILE_LESSONS_EN,
  formatDate,
  isReviewDue,
  nextReviewDate,
} from '../data/review';

const SECTIONS = [
  { id: 'overview', no: '01', ja: '概要', en: 'Overview' },
  { id: 'conditions', no: '02', ja: '発生条件と被害', en: 'Conditions and impact' },
  { id: 'mechanism', no: '03', ja: '仕組みの図解', en: 'How it works' },
  { id: 'demo', no: '04', ja: '対策前後の比較', en: 'Before and after' },
  { id: 'code', no: '05', ja: 'コードで比べる', en: 'Compare the code' },
  { id: 'limits', no: '06', ja: '限界と注意', en: 'Limits and caveats' },
  { id: 'deepdive', no: '07', ja: '深掘り', en: 'Deep dive' },
  { id: 'references', no: '08', ja: '参考資料', en: 'References' },
  { id: 'incidents', no: '09', ja: '関連する実在事故', en: 'Related real incidents' },
];

const CHROME = {
  ja: {
    conditions: '発生条件',
    impact: '成立したときの被害',
    demoLead:
      '条件を切り替えて、同じ操作が「対策前」と「対策後」でどう変わるかを確認してください。表示はすべて模擬で、実際の通信や実行は行いません。',
    referencesLead:
      '仕様と実装の一次情報です。教材の説明は簡略化しているため、判断が必要な場面では必ず原典を確認してください。',
    reviewed: '最終確認',
    sources: '出典',
    nextReview: '次回見直しの目安',
    reviewDue: '見直しの目安を過ぎています。仕様が変わっている可能性があるため、原典を確認してください。',
    volatile: '仕様変更の影響を受けやすい教材です。',
    pager: '前後の教材',
    prev: '前の教材',
    next: '次の教材',
    pagerHint: '← → キーでも前後の教材へ移動できます（図解の上では手順の移動）',
    incidentsLead:
      'この教材に関連付いた実在事故です。公開資料で直接確認された技術的関連と、一般的な学習上の関連を区別し、原因が未確認の事故を特定の脆弱性の実例と断定しません。',
    incidentPrimary: '主教材',
    incidentRelated: '関連教材',
    disclosed: '公表日',
    occurred: '発生日',
    occurredUnknown: '発生日: 不明',
    reason: '関連理由',
    primarySource: '一次資料',
    caseLink: '個別ケース',
  },
  en: {
    conditions: 'Trigger conditions',
    impact: 'Impact when it works',
    demoLead:
      'Switch the conditions and compare the same operation before and after the control. Everything shown is simulated; no network traffic or code runs.',
    referencesLead:
      'Primary sources for the specification and the implementation. The lesson simplifies, so check the original when a decision depends on it.',
    reviewed: 'Last reviewed',
    sources: 'Sources',
    nextReview: 'Next review',
    reviewDue: 'The review date has passed. Check the primary sources in case the specs have changed.',
    volatile: 'This lesson is sensitive to specification changes.',
    pager: 'Lesson navigation',
    prev: 'Previous lesson',
    next: 'Next lesson',
    pagerHint: 'You can also press ← / → to move between lessons (over a diagram, the arrows step through it)',
    incidentsLead:
      'Real incidents linked to this lesson. The list separates directly confirmed technical links from general learning links, and does not present an incident with an unknown cause as an example of a specific vulnerability.',
    incidentPrimary: 'Primary lesson',
    incidentRelated: 'Related lesson',
    disclosed: 'Disclosed',
    occurred: 'Occurred',
    occurredUnknown: 'Occurred: unknown',
    reason: 'Why it is linked',
    primarySource: 'Primary sources',
    caseLink: 'Incident page',
  },
};


export function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const { lang } = useShell();
  const lt = useLessonText(lang);
  const ht = useHomeText(lang);
  const c = CHROME[lang];
  const sec = (id: string) => SECTIONS.find((section) => section.id === id)?.[lang] ?? '';
  const enBody = lang === 'en' && lesson ? getLessonEn(lesson.slug) : undefined;
  const shown = enBody ?? lesson;
  const en = lang === 'en' && lesson && !enBody ? lessonEn(lesson.slug) : undefined;
  const title = en?.title ?? shown?.title ?? '';
  const summary = en?.summary ?? shown?.summary ?? '';
  const categoryLabel = lesson ? (ht.categories[lesson.category]?.label ?? CATEGORY_MAP.get(lesson.category)?.label ?? '') : '';
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!lesson) return;
    document.title = `${title} — Security Visualizer`;
    const primary = document.querySelector('link[rel="canonical"]');
    const link = (primary as HTMLLinkElement | null) ?? document.createElement('link');
    link.rel = 'canonical';
    link.href = lessonUrl(lesson.slug, lang);
    document.head.appendChild(link);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    const metaUrl = (ogUrl as HTMLMetaElement | null) ?? document.createElement('meta');
    metaUrl.setAttribute('property', 'og:url');
    metaUrl.setAttribute('content', lessonUrl(lesson.slug, lang));

    const locale = document.querySelector('meta[property="og:locale"]');
    const metaLocale = (locale as HTMLMetaElement | null) ?? document.createElement('meta');
    metaLocale.setAttribute('property', 'og:locale');
    metaLocale.setAttribute('content', lang === 'en' ? 'en_US' : 'ja_JP');
    document.head.appendChild(metaLocale);
    document.head.appendChild(metaUrl);

    const ogImage = document.querySelector('meta[property="og:image"]');
    const metaImage = (ogImage as HTMLMetaElement | null) ?? document.createElement('meta');
    metaImage.setAttribute('property', 'og:image');
    metaImage.setAttribute('content', lessonImageUrl(lesson.slug));
    document.head.appendChild(metaImage);

    const alternatives: [string, string][] = [
      ['ja', lessonUrl(lesson.slug, 'ja')],
      ['en', lessonUrl(lesson.slug, 'en')],
      ['x-default', lessonUrl(lesson.slug, 'ja')],
    ];
    for (const [hreflang, href] of alternatives) {
      const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
      const existing = document.querySelector(selector);
      const alternate = (existing as HTMLLinkElement | null) ?? document.createElement('link');
      alternate.rel = 'alternate';
      alternate.hreflang = hreflang;
      alternate.href = href;
      document.head.appendChild(alternate);
    }

    return () => {
      document.title =
        lang === 'en' ? 'Security Visualizer — learn web security with diagrams' : 'Security Visualizer — Webセキュリティを図解で学ぶ';
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', lang === 'en' ? `${SITE_URL}/en/` : `${SITE_URL}/`);
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', lang === 'en' ? `${SITE_URL}/en/` : `${SITE_URL}/`);
      document
        .querySelector('meta[property="og:image"]')
        ?.setAttribute('content', `${SITE_URL}/og/home.png`);
    };
  }, [lesson, title, lang]);

  if (!lesson) {
    return (
      <div className="notfound">
        <p className="eyebrow">404</p>
        <h1>教材が見つかりません</h1>
        <p>URL が変わったか、まだ公開されていない教材です。</p>
        <Link className="btn btn--primary" to="/">
          教材一覧へ戻る
        </Link>
      </div>
    );
  }

  const relatedIncidents = incidentsForLesson(lesson.slug);
  const deepDive = LESSON_DEEP_DIVES[lesson.slug];
  const sections = SECTIONS.filter(
    (section) =>
      (section.id !== 'incidents' || relatedIncidents.length > 0) &&
      (section.id !== 'deepdive' || Boolean(deepDive)),
  ).map((section) => {
    if (section.id === 'references' && !deepDive) return { ...section, no: '07' };
    if (section.id === 'incidents' && !deepDive) return { ...section, no: '08' };
    return section;
  });
  const sectionNo = (id: string) => sections.find((section) => section.id === id)?.no ?? '';

  const index = LESSONS.findIndex((item) => item.slug === lesson.slug);
  const prev = index > 0 ? LESSONS[index - 1] : null;
  const next = index >= 0 && index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
  if (!shown) return null;
  const Demo = shown.demo.Component;
  const guide = beginnerEntry(shown.slug);
  const progress = useProgress();
  const lessonStatus = progress[lesson.slug] ?? 'unstarted';
  const prerequisites = prerequisitesOf(lesson.slug);
  const level = lessonDifficulty(shown);
  const pagerTitle = (item: Lesson | null) => (item ? (lang === 'en' ? getLessonEn(item.slug)?.title ?? item.title : item.title) : '');
  const navigate = useNavigate();
  const location = useLocation();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [stickyTitle, setStickyTitle] = useState(false);

  // ページ本文の見出しが画面上端より上に消えたら、題材名を追従バーに出す。
  useEffect(() => {
    const heading = titleRef.current;
    if (!heading) return;
    const update = () => {
      const header = document.querySelector<HTMLElement>('.site-header');
      const titleRect = heading.getBoundingClientRect();
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      setStickyTitle(titleRect.height > 0 && titleRect.bottom <= headerBottom);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [lesson.slug, lang]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]') || target?.isContentEditable) return;
      const item = event.key === 'ArrowLeft' ? prev : next;
      if (!item) return;
      event.preventDefault();
      navigate(`/lessons/${item.slug}${location.search}`);
      window.scrollTo({ top: 0 });
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [navigate, prev, next, location.search]);

  // 教材を開いた時点で「学習中」にする。完了や、明示的に選んだ未着手は上書きしない。
  useEffect(() => {
    if (statusOf(lesson.slug) === 'unstarted') setStatus(lesson.slug, 'learning');
  }, [lesson.slug]);

  return (
    <article className="lesson">
      {stickyTitle ? (
        <div className="lesson-sticky" aria-hidden="true">
          <div className="lesson-sticky__inner">
            <span className="lesson-sticky__category">{categoryLabel}</span>
            <span className="lesson-sticky__title">{title}</span>
          </div>
        </div>
      ) : null}
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{lang === 'en' ? 'Lessons' : '教材一覧'}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${lesson.category}`}>{categoryLabel}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title" ref={titleRef}>{title}</h1>
        <p className="lesson__summary">{summary}</p>
        <p className="lesson__meta">
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className={`level level--${level}`}>{DIFFICULTY_LABEL[level][lang]}</span>
          <span aria-hidden="true">·</span>
          <span>{lt.minutes(shown.minutes)}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="share"
            onClick={async () => {
              const ok = await copyText(lessonUrl(lesson.slug, lang));
              if (!ok) return;
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2400);
            }}
          >
            {copied
              ? lang === 'en'
                ? 'URL copied'
                : 'URL をコピーしました'
              : lang === 'en'
                ? 'Copy link to this lesson'
                : 'この教材の URL をコピー'}
          </button>
          <span className="visually-hidden" role="status">
            {copied
              ? lang === 'en'
                ? 'Lesson URL copied to the clipboard'
                : '教材の URL をクリップボードにコピーしました'
              : ''}
          </span>
        </p>
        <ul className="lesson__tags" aria-label={lang === 'en' ? 'Tags' : 'タグ'}>
          {(enBody?.tags ?? en?.tags ?? lesson.tags).map((tag) => (
            <li key={tag} className="tag">
              {tag}
            </li>
          ))}
        </ul>
        <div className="lesson__safety">
          <p>
            <strong>{lang === 'en' ? 'Scope of this lesson:' : 'この教材の範囲:'}</strong>{' '}
            {lang === 'en'
              ? 'No real attacks, scans or diagnostics are performed. Only diagrams and in-browser simulations are used to compare trigger conditions and controls.'
              : '外部への攻撃・診断・スキャンは行いません。図解とブラウザ内の模擬操作だけで、成立条件と対策を比較します。'}
          </p>
        </div>
        {lang === 'en' && !enBody && lt.partial ? <p className="lesson__notice">{lt.partial}</p> : null}
      </header>

      <BeginnerGuide lesson={shown} />

      <div className="lesson-progress">
        <span>{lang === 'en' ? 'Progress' : '読む進捗'}</span>
        <div
          className="status-group"
          role="group"
          aria-label={lang === 'en' ? `Progress for ${lesson.title}` : `${lesson.title} の進捗`}
        >
          {PROGRESS_STATUSES.map((value) => (
            <button
              key={value}
              type="button"
              className={`status-chip${lessonStatus === value ? ' is-active' : ''}`}
              aria-pressed={lessonStatus === value}
              onClick={() => setStatus(lesson.slug, value)}
            >
              {value === 'unstarted'
                ? lang === 'en'
                  ? 'Not started'
                  : '未着手'
                : value === 'learning'
                  ? lang === 'en'
                    ? 'Learning'
                    : '学習中'
                  : lang === 'en'
                    ? 'Done'
                    : '完了'}
            </button>
          ))}
        </div>
        <NewTabLink to="/roadmap" className="lesson-progress__roadmap">
          {lang === 'en' ? 'Open the roadmap' : 'ロードマップで見る'}
        </NewTabLink>
      </div>

      {prerequisites.length > 0 ? (
        <p className="lesson-prereq">
          <span>{lang === 'en' ? 'Easier after' : '先に読むと分かりやすい'}:</span>{' '}
          {prerequisites.map((slug, index) => {
            const prior = getLesson(slug);
            if (!prior) return null;
            const priorTitle = lang === 'en' ? getLessonEn(slug)?.title ?? prior.title : prior.title;
            return (
              <span key={slug}>
                {index > 0 ? ', ' : null}
                <NewTabLink to={`/lessons/${slug}`}>{priorTitle}</NewTabLink>
              </span>
            );
          })}
        </p>
      ) : null}

      <div className="lesson__layout">
        <nav className="toc" aria-label={lt.tocAria}>
          <p className="toc__title">{lt.toc}</p>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  className="toc__link"
                  onClick={() => {
                    const target = document.getElementById(section.id);
                    if (!target) return;
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                  }}
                >
                  <span className="toc__no">{section.no}</span>
                  {section[lang]}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="lesson__main">
          <section id="overview" className="block" aria-labelledby="h-overview">
            <h2 id="h-overview" className="section-title">
              <span className="section-title__no">01</span>{sec('overview')}
            </h2>
            {shown.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>

          <section id="conditions" className="block" aria-labelledby="h-conditions">
            <h2 id="h-conditions" className="section-title">
              <span className="section-title__no">02</span>{sec('conditions')}
            </h2>
            <div className="split">
              <div className="panel">
                <h3 className="panel__title">{c.conditions}</h3>
                <ul className="list">
                  {shown.conditions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="panel panel--warn">
                <h3 className="panel__title">{c.impact}</h3>
                <ul className="list">
                  {shown.impact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="mechanism" className="block" aria-labelledby="h-mechanism">
            <h2 id="h-mechanism" className="section-title">
              <span className="section-title__no">03</span>{sec('mechanism')}
            </h2>
            <FlowDiagram steps={shown.mechanism.steps} caption={shown.mechanism.caption} />
          </section>

          <section id="demo" className="block" aria-labelledby="h-demo">
            <h2 id="h-demo" className="section-title">
              <span className="section-title__no">04</span>{sec('demo')}
            </h2>
            <p className="block__lead">{c.demoLead}</p>
            {guide ? <p className="demo-guide">{guide.demo.before[lang]}</p> : null}
            <Demo />
            {guide ? <p className="demo-guide demo-guide--after">{guide.demo.after[lang]}</p> : null}
          </section>

          <section id="code" className="block" aria-labelledby="h-code">
            <h2 id="h-code" className="section-title">
              <span className="section-title__no">05</span>{sec('code')}
            </h2>
            <div className="code-pair">
              <CodeBlock
                title={shown.badCode.title}
                code={shown.badCode.code}
                lang={shown.badCode.lang}
                tone="bad"
                note={shown.badCode.note}
              />
              <CodeBlock
                title={shown.goodCode.title}
                code={shown.goodCode.code}
                lang={shown.goodCode.lang}
                tone="good"
                note={shown.goodCode.note}
              />
            </div>
          </section>

          <section id="limits" className="block" aria-labelledby="h-limits">
            <h2 id="h-limits" className="section-title">
              <span className="section-title__no">06</span>{sec('limits')}
            </h2>
            <ul className="list list--limits">
              {shown.limits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {deepDive ? <LessonDeepDive deepDive={deepDive} slug={lesson.slug} lang={lang} /> : null}

          <section id="references" className="block" aria-labelledby="h-references">
            <h2 id="h-references" className="section-title">
              <span className="section-title__no">{sectionNo('references')}</span>{sec('references')}
            </h2>
            <p className="block__lead">{c.referencesLead}</p>
            <dl className="review-meta">
              <div className="review-meta__row">
                <dt>{c.reviewed}</dt>
                <dd>{formatDate(LAST_REVIEWED)}</dd>
              </div>
              <div className="review-meta__row">
                <dt>{c.sources}</dt>
                <dd>{lang === 'en' ? `${shown.references.length} sources` : `${shown.references.length} 件`}</dd>
              </div>
              <div className="review-meta__row">
                <dt>{c.nextReview}</dt>
                <dd>{formatDate(nextReviewDate())}</dd>
              </div>
            </dl>
            {isReviewDue() ? (
              <p className="review-note review-note--due">{c.reviewDue}</p>
            ) : null}
            {(lang === 'en' ? VOLATILE_LESSONS_EN : VOLATILE_LESSONS)[lesson.slug] ? (
              <p className="review-note">
                <strong>{c.volatile}</strong>{' '}
                {(lang === 'en' ? VOLATILE_LESSONS_EN : VOLATILE_LESSONS)[lesson.slug]}
              </p>
            ) : null}
            <p className="review-note review-note--scope">
              {lang === 'en' ? REVIEW_SCOPE_EN : REVIEW_SCOPE}
            </p>
            <ReferenceList references={shown.references} />
          </section>

          {relatedIncidents.length > 0 ? (
            <section id="incidents" className="block" aria-labelledby="h-incidents">
              <h2 id="h-incidents" className="section-title">
                <span className="section-title__no">{sectionNo('incidents')}</span>
                {sec('incidents')}
              </h2>
              <p className="block__lead">{c.incidentsLead}</p>
              {relatedIncidents.map(({ incident, role, relation }) => (
                <section
                  key={incident.id}
                  className="case-card"
                  aria-labelledby={'lesson-incident-' + incident.id}
                >
                  <div className="case-card__head">
                    <h3 id={'lesson-incident-' + incident.id} className="case-card__title">
                      {lang === 'en' ? incident.organizationEn : incident.organization}
                    </h3>
                    <p className="case-card__badges">
                      <span className="case-badge">{LESSON_RELATION_LABELS[relation.type][lang]}</span>
                      <span className="case-badge">
                        {role === 'primary' ? c.incidentPrimary : c.incidentRelated}
                      </span>
                    </p>
                  </div>
                  <p className="case-card__dates">
                    <span>
                      {c.disclosed}: <time dateTime={incident.disclosedOn}>{incident.disclosedOn}</time>
                    </span>
                    {incident.occurredOn ? (
                      <span>
                        {c.occurred}: <time dateTime={incident.occurredOn}>{incident.occurredOn}</time>
                      </span>
                    ) : (
                      <span>{c.occurredUnknown}</span>
                    )}
                  </p>
                  <p>
                    <strong>{c.reason}:</strong> {relation.reason[lang]}
                  </p>
                  <p className="case-card__sub">{c.primarySource}</p>
                  <ul className="case-sources">
                    {incident.sources
                      .filter((source) => source.kind === 'primary')
                      .map((source) => (
                        <li key={source.url}>
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.publisher}: {source.title}
                          </a>{' '}
                          <time dateTime={source.date}>{source.date}</time>
                        </li>
                      ))}
                  </ul>
                  <p className="checklist__links">
                    <NewTabLink className="case-link" to={caseHref(incident.id)}>
                      {c.caseLink}: {caseHref(incident.id)}
                    </NewTabLink>
                  </p>
                </section>
              ))}
            </section>
          ) : null}
          <nav className="lesson__pager" aria-label={c.pager}>
            {prev ? (
              <Link className="pager pager--prev" to={`/lessons/${prev.slug}`}>
                <span className="pager__label">{c.prev}</span>
                <span className="pager__title">{pagerTitle(prev)}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className="pager pager--next" to={`/lessons/${next.slug}`}>
                <span className="pager__label">{c.next}</span>
                <span className="pager__title">{pagerTitle(next)}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
          <p className="pager-hint">{c.pagerHint}</p>
        </div>
      </div>
    </article>
  );
}





