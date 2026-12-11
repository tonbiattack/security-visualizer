import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CodeBlock } from '../components/CodeBlock';
import { FlowDiagram } from '../components/FlowDiagram';
import { ReferenceList } from '../components/ReferenceList';
import { CATEGORY_MAP } from '../data/categories';
import { LESSONS, getLesson } from '../data/lessons';
import { lessonEn } from '../data/lessonsI18n';
import { useHomeText, useLessonText } from '../lib/i18n';
import { useShell } from '../lib/lang';
import { SITE_URL, copyText, lessonImageUrl, lessonUrl } from '../lib/share';
import {
  LAST_REVIEWED,
  REVIEW_SCOPE,
  VOLATILE_LESSONS,
  formatDate,
  isReviewDue,
  nextReviewDate,
} from '../data/review';

const SECTIONS = [
  { id: 'overview', no: '01', label: '概要' },
  { id: 'conditions', no: '02', label: '発生条件と被害' },
  { id: 'mechanism', no: '03', label: '仕組みの図解' },
  { id: 'demo', no: '04', label: '対策前後の比較' },
  { id: 'code', no: '05', label: 'コードで比べる' },
  { id: 'limits', no: '06', label: '限界と注意' },
  { id: 'references', no: '07', label: '参考資料' },
];

export function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = slug ? getLesson(slug) : undefined;
  const { lang } = useShell();
  const lt = useLessonText(lang);
  const ht = useHomeText(lang);
  const en = lang === 'en' && lesson ? lessonEn(lesson.slug) : undefined;
  const title = en?.title ?? lesson?.title ?? '';
  const summary = en?.summary ?? lesson?.summary ?? '';
  const categoryLabel = lesson ? (ht.categories[lesson.category]?.label ?? CATEGORY_MAP.get(lesson.category)?.label ?? '') : '';
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!lesson) return;
    document.title = `${title} — Security Visualizer`;
    const primary = document.querySelector('link[rel="canonical"]');
    const link = (primary as HTMLLinkElement | null) ?? document.createElement('link');
    link.rel = 'canonical';
    link.href = lessonUrl(lesson.slug);
    document.head.appendChild(link);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    const metaUrl = (ogUrl as HTMLMetaElement | null) ?? document.createElement('meta');
    metaUrl.setAttribute('property', 'og:url');
    metaUrl.setAttribute('content', lessonUrl(lesson.slug));
    document.head.appendChild(metaUrl);

    const ogImage = document.querySelector('meta[property="og:image"]');
    const metaImage = (ogImage as HTMLMetaElement | null) ?? document.createElement('meta');
    metaImage.setAttribute('property', 'og:image');
    metaImage.setAttribute('content', lessonImageUrl(lesson.slug));
    document.head.appendChild(metaImage);

    return () => {
      document.title = 'Security Visualizer — Webセキュリティを図解で学ぶ';
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE_URL}/`);
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', `${SITE_URL}/`);
      document
        .querySelector('meta[property="og:image"]')
        ?.setAttribute('content', `${SITE_URL}/og/home.png`);
    };
  }, [lesson, title]);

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

  const index = LESSONS.findIndex((item) => item.slug === lesson.slug);
  const prev = index > 0 ? LESSONS[index - 1] : null;
  const next = index >= 0 && index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
  const Demo = lesson.demo.Component;

  return (
    <article className="lesson">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{lang === 'en' ? 'Lessons' : '教材一覧'}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${lesson.category}`}>{categoryLabel}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{title}</h1>
        <p className="lesson__summary">{summary}</p>
        <p className="lesson__meta">
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{lt.minutes(lesson.minutes)}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="share"
            onClick={async () => {
              const ok = await copyText(lessonUrl(lesson.slug));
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
          {(en?.tags ?? lesson.tags).map((tag) => (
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
        {lang === 'en' && lt.partial ? <p className="lesson__notice">{lt.partial}</p> : null}
      </header>

      <div className="lesson__layout">
        <nav className="toc" aria-label={lt.tocAria}>
          <p className="toc__title">{lt.toc}</p>
          <ol>
            {SECTIONS.map((section) => (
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
                  {section.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="lesson__main">
          <section id="overview" className="block" aria-labelledby="h-overview">
            <h2 id="h-overview" className="section-title">
              <span className="section-title__no">01</span>概要
            </h2>
            {lesson.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>

          <section id="conditions" className="block" aria-labelledby="h-conditions">
            <h2 id="h-conditions" className="section-title">
              <span className="section-title__no">02</span>発生条件と被害
            </h2>
            <div className="split">
              <div className="panel">
                <h3 className="panel__title">発生条件</h3>
                <ul className="list">
                  {lesson.conditions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="panel panel--warn">
                <h3 className="panel__title">成立したときの被害</h3>
                <ul className="list">
                  {lesson.impact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="mechanism" className="block" aria-labelledby="h-mechanism">
            <h2 id="h-mechanism" className="section-title">
              <span className="section-title__no">03</span>仕組みの図解
            </h2>
            <FlowDiagram steps={lesson.mechanism.steps} caption={lesson.mechanism.caption} />
          </section>

          <section id="demo" className="block" aria-labelledby="h-demo">
            <h2 id="h-demo" className="section-title">
              <span className="section-title__no">04</span>対策前後の比較
            </h2>
            <p className="block__lead">
              条件を切り替えて、同じ操作が「対策前」と「対策後」でどう変わるかを確認してください。
              表示はすべて模擬で、実際の通信や実行は行いません。
            </p>
            <Demo />
          </section>

          <section id="code" className="block" aria-labelledby="h-code">
            <h2 id="h-code" className="section-title">
              <span className="section-title__no">05</span>コードで比べる
            </h2>
            <div className="code-pair">
              <CodeBlock
                title={lesson.badCode.title}
                code={lesson.badCode.code}
                lang={lesson.badCode.lang}
                tone="bad"
                note={lesson.badCode.note}
              />
              <CodeBlock
                title={lesson.goodCode.title}
                code={lesson.goodCode.code}
                lang={lesson.goodCode.lang}
                tone="good"
                note={lesson.goodCode.note}
              />
            </div>
          </section>

          <section id="limits" className="block" aria-labelledby="h-limits">
            <h2 id="h-limits" className="section-title">
              <span className="section-title__no">06</span>限界と注意
            </h2>
            <ul className="list list--limits">
              {lesson.limits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section id="references" className="block" aria-labelledby="h-references">
            <h2 id="h-references" className="section-title">
              <span className="section-title__no">07</span>参考資料
            </h2>
            <p className="block__lead">
              仕様と実装の一次情報です。教材の説明は簡略化しているため、判断が必要な場面では必ず原典を確認してください。
            </p>
            <dl className="review-meta">
              <div className="review-meta__row">
                <dt>最終確認</dt>
                <dd>{formatDate(LAST_REVIEWED)}</dd>
              </div>
              <div className="review-meta__row">
                <dt>出典</dt>
                <dd>{lesson.references.length} 件</dd>
              </div>
              <div className="review-meta__row">
                <dt>次回見直しの目安</dt>
                <dd>{formatDate(nextReviewDate())}</dd>
              </div>
            </dl>
            {isReviewDue() ? (
              <p className="review-note review-note--due">
                見直しの目安を過ぎています。仕様が変わっている可能性があるため、原典を確認してください。
              </p>
            ) : null}
            {VOLATILE_LESSONS[lesson.slug] ? (
              <p className="review-note">
                <strong>仕様変更の影響を受けやすい教材です。</strong> {VOLATILE_LESSONS[lesson.slug]}
              </p>
            ) : null}
            <p className="review-note review-note--scope">{REVIEW_SCOPE}</p>
            <ReferenceList references={lesson.references} />
          </section>

          <nav className="lesson__pager" aria-label="前後の教材">
            {prev ? (
              <Link className="pager pager--prev" to={`/lessons/${prev.slug}`}>
                <span className="pager__label">前の教材</span>
                <span className="pager__title">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className="pager pager--next" to={`/lessons/${next.slug}`}>
                <span className="pager__label">次の教材</span>
                <span className="pager__title">{next.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>
      </div>
    </article>
  );
}
