import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  EXAMPLE_STATUS_LABELS,
  LANGUAGE_EXAMPLES_CHECKED,
  LANGUAGE_LABELS,
  LANGUAGE_ORDER,
  LANGUAGE_THEMES,
  getLanguageExample,
  getLanguageTheme,
  type ExampleStatus,
  type LanguageId,
  type LanguageTheme,
} from '../data/languageExamples';
import { LESSON_EN } from '../data/lessonsI18n';
import { LESSONS } from '../data/lessons';
import { useShell } from '../lib/lang';
import { CodeBlock } from '../components/CodeBlock';
import { Segmented } from '../components/controls';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '実務で使う',
    crumbPage: '言語別セキュア実装例',
    title: '言語別セキュア実装例',
    lead: 'SQL インジェクション、認可、入力検証、SSRF、エラー処理と秘密管理の 5 テーマを、Go・Java・TypeScript・Python の安全な実装で比べます。各例は説明用に短くまとめた抜粋で、実際の検証状態は例ごとに明記します。',
    statusTitle: '検証の状態と前提',
    statusLead:
      '実行確認をした例は、このサイトの制作環境でコンパイルまたは実行したものです。未実行の例は抜粋で、実際のプロジェクトでは依存関係・ミドルウェア・バージョンに合わせた確認が必要です。',
    checked: '確認日',
    countLabel: '教材数',
    themesLabel: 'テーマ',
    themeLabel: 'テーマを選ぶ',
    languageLabel: '言語を選ぶ',
    riskTitle: '何が問題になるか',
    principleTitle: '言語をまたぐ原則',
    codeTitle: '安全な実装例',
    pointsTitle: '押さえる点',
    pitfallsTitle: 'よくある誤り',
    statusField: '状態',
    runtimeField: '実行環境',
    stackField: '使用する標準・フレームワーク',
    referencesTitle: '公式資料',
    relatedTitle: '関連する教材',
    relatedTitleEn: 'Related lessons',
    relatedLabel: '関連教材',
    nextLabel: '次のテーマ',
    previousLabel: '前のテーマ',
    note: '例は学習用の抜粋で、プロジェクト全体の安全性を保証しません。認可・入力検証・秘密管理は、ミドルウェアやフレームワークの設定も含めて確認してください。',
    noTheme: 'テーマが見つかりません。',
    openLesson: '教材を開く',
    statusHint: {
      compiled: 'コンパイルまで確認',
      tested: '実行テストまで確認',
      'not-run': '未実行の抜粋',
    },
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Practice',
    crumbPage: 'Secure examples by language',
    title: 'Secure examples by language',
    lead: 'Compare safe implementations in Go, Java, TypeScript and Python across five themes: SQL injection, authorization, input validation, SSRF, and error handling and secrets. Each example is a short illustrative excerpt, with its verification state stated per example.',
    statusTitle: 'Verification state and assumptions',
    statusLead:
      'Examples marked as verified were compiled or run in the environment this site was built in. Examples not run are excerpts; in a real project, confirm them against your dependencies, middleware and versions.',
    checked: 'Checked',
    countLabel: 'Examples',
    themesLabel: 'Themes',
    themeLabel: 'Choose a theme',
    languageLabel: 'Choose a language',
    riskTitle: 'What goes wrong',
    principleTitle: 'Principle across languages',
    codeTitle: 'Safe implementation',
    pointsTitle: 'Key points',
    pitfallsTitle: 'Common mistakes',
    statusField: 'Status',
    runtimeField: 'Runtime',
    stackField: 'Standard library / framework',
    referencesTitle: 'Official references',
    relatedTitle: 'Related lessons',
    relatedTitleEn: 'Related lessons',
    relatedLabel: 'Related lessons',
    nextLabel: 'Next theme',
    previousLabel: 'Previous theme',
    note: 'The examples are short excerpts for learning and do not guarantee the safety of a whole project. Confirm authorization, input validation and secrets management together with the middleware and framework settings.',
    noTheme: 'Theme not found.',
    openLesson: 'Open lesson',
    statusHint: {
      compiled: 'Compiles',
      tested: 'Tested at runtime',
      'not-run': 'Excerpt, not run',
    },
  },
} as const;

function themeIdFrom(value: string | null): string {
  return value && getLanguageTheme(value) ? value : LANGUAGE_THEMES[0].id;
}

function languageFrom(value: string | null): LanguageId {
  return LANGUAGE_ORDER.includes(value as LanguageId) ? (value as LanguageId) : LANGUAGE_ORDER[0];
}

export function LanguageExamplesPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const [params, setParams] = useSearchParams();
  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const themeId = themeIdFrom(params.get('theme'));
  const language = languageFrom(params.get('lang'));
  const theme = getLanguageTheme(themeId);

  const update = (patch: { theme?: string; lang?: string }) => {
    const next = new URLSearchParams(paramsRef.current);
    if (patch.theme) next.set('theme', patch.theme);
    if (patch.lang) next.set('lang', patch.lang);
    paramsRef.current = next;
    setParams(next, { replace: true });
  };

  if (!theme) {
    return (
      <article className="about">
        <p>{text.noTheme}</p>
      </article>
    );
  }

  const example = getLanguageExample(theme, language);
  const exampleCount = LANGUAGE_THEMES.length * LANGUAGE_ORDER.length;
  const themeIndex = LANGUAGE_THEMES.findIndex((item) => item.id === theme.id);
  const nextTheme = LANGUAGE_THEMES[(themeIndex + 1) % LANGUAGE_THEMES.length];
  const previousTheme = LANGUAGE_THEMES[(themeIndex - 1 + LANGUAGE_THEMES.length) % LANGUAGE_THEMES.length];

  return (
    <article className="about language-examples">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/practice">{text.crumb}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumbPage}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="language-examples-status">
        <h2 id="language-examples-status" className="section-title">
          <span className="section-title__no">01</span>
          {text.statusTitle}
        </h2>
        <p className="note">{text.statusLead}</p>
        <dl className="lesson__facts">
          <div>
            <dt>{text.checked}</dt>
            <dd>{LANGUAGE_EXAMPLES_CHECKED}</dd>
          </div>
          <div>
            <dt>{text.themesLabel}</dt>
            <dd>{LANGUAGE_THEMES.length}</dd>
          </div>
          <div>
            <dt>{text.countLabel}</dt>
            <dd>{exampleCount}</dd>
          </div>
        </dl>
        <p className="note">{text.note}</p>
      </section>

      <section className="block" aria-labelledby="language-examples-choose">
        <h2 id="language-examples-choose" className="section-title">
          <span className="section-title__no">02</span>
          {text.themeLabel}
        </h2>
        <Segmented
          label={text.themeLabel}
          value={theme.id}
          options={LANGUAGE_THEMES.map((item) => ({
            value: item.id,
            label: item.title[lang],
          }))}
          onChange={(value) => update({ theme: value })}
        />
        <Segmented
          label={text.languageLabel}
          value={language}
          options={LANGUAGE_ORDER.map((item) => ({
            value: item,
            label: LANGUAGE_LABELS[item],
            detail: text.statusHint[exampleStatusOf(theme, item)],
          }))}
          onChange={(value) => update({ lang: value })}
        />
      </section>

      <section className="block" aria-labelledby="language-theme-title">
        <h2 id="language-theme-title" className="section-title">
          <span className="section-title__no">03</span>
          {theme.title[lang]}
        </h2>
        <p className="lesson__summary">{theme.summary[lang]}</p>

        <div className="language-examples__grid">
          <section aria-labelledby="language-theme-risk">
            <h3 id="language-theme-risk" className="section-title language-examples__sub">
              {text.riskTitle}
            </h3>
            <p>{theme.risk[lang]}</p>
          </section>
          <section aria-labelledby="language-theme-principle">
            <h3 id="language-theme-principle" className="section-title language-examples__sub">
              {text.principleTitle}
            </h3>
            <p>{theme.principle[lang]}</p>
          </section>
        </div>

        <div className="language-examples__example">
          <div className="language-examples__head">
            <h3 className="section-title language-examples__sub">
              {text.codeTitle}: {LANGUAGE_LABELS[language]}
            </h3>
            <span className={`language-examples__status language-examples__status--${example.status}`}>
              {EXAMPLE_STATUS_LABELS[example.status][lang]}
            </span>
          </div>
          <dl className="lesson__facts language-examples__facts">
            <div>
              <dt>{text.runtimeField}</dt>
              <dd>{example.runtime}</dd>
            </div>
            <div>
              <dt>{text.stackField}</dt>
              <dd>{example.stack[lang]}</dd>
            </div>
          </dl>
          <CodeBlock
            title={`${LANGUAGE_LABELS[language]}: ${theme.title[lang]}`}
            code={example.code}
            lang={language}
            tone="good"
          />
          <p className="note">{example.statusNote[lang]}</p>
        </div>

        <div className="language-examples__grid">
          <section aria-labelledby="language-theme-points">
            <h3 id="language-theme-points" className="section-title language-examples__sub">
              {text.pointsTitle}
            </h3>
            <ul>
              {example.points.map((point, index) => (
                <li key={index}>{point[lang]}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="language-theme-pitfalls">
            <h3 id="language-theme-pitfalls" className="section-title language-examples__sub">
              {text.pitfallsTitle}
            </h3>
            <ul>
              {example.pitfalls.map((pitfall, index) => (
                <li key={index}>{pitfall[lang]}</li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="language-theme-references">
          <h3 id="language-theme-references" className="section-title language-examples__sub">
            {text.referencesTitle}
          </h3>
          <ul className="refs">
            {example.references.map((reference) => (
              <li key={reference.url} className="refs__item">
                <a href={reference.url} target="_blank" rel="noopener noreferrer">
                  {lang === 'en' && reference.titleEn ? reference.titleEn : reference.title}
                  <span className="visually-hidden">
                    {lang === 'en' ? '(opens in a new tab)' : '（新しいタブで開きます）'}
                  </span>
                  <span aria-hidden="true" className="refs__ext">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="language-theme-related">
          <h3 id="language-theme-related" className="section-title language-examples__sub">
            {text.relatedTitle}
          </h3>
          <ul>
            {theme.relatedLessons.map((slug) => (
              <li key={slug}>
                <NewTabLink to={`/lessons/${slug}`}>
                  {lang === 'en'
                    ? (LESSON_EN[slug]?.title ?? LESSON_TITLE.get(slug) ?? slug)
                    : (LESSON_TITLE.get(slug) ?? slug)}
                </NewTabLink>
              </li>
            ))}
          </ul>
        </section>
      </section>

      <nav className="language-examples__pager" aria-label={lang === 'en' ? 'Theme navigation' : 'テーマの移動'}>
        <button
          type="button"
          className="tool-card__arrow"
          onClick={() => update({ theme: previousTheme.id })}
        >
          ← {text.previousLabel}: {previousTheme.title[lang]}
        </button>
        <button
          type="button"
          className="tool-card__arrow"
          onClick={() => update({ theme: nextTheme.id })}
        >
          {text.nextLabel}: {nextTheme.title[lang]} →
        </button>
      </nav>
    </article>
  );
}

function exampleStatusOf(theme: LanguageTheme, language: LanguageId): ExampleStatus {
  return (theme.examples.find((item) => item.language === language) ?? theme.examples[0])?.status ?? 'not-run';
}
