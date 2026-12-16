import { useEffect, useMemo, useRef, useState } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useTheme, type ThemeChoice } from './lib/theme';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { FindingsPage } from './pages/FindingsPage';
import { RiskPage } from './pages/RiskPage';
import { AboutPage } from './pages/AboutPage';
import { PracticePage } from './pages/PracticePage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { DefensesPage } from './pages/DefensesPage';
import { ChainPage } from './pages/ChainPage';
import { OwnersPage } from './pages/OwnersPage';
import { OwaspPage } from './pages/OwaspPage';
import { SearchPage } from './pages/SearchPage';
import { TriagePage } from './pages/TriagePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReviewPage } from './pages/ReviewPage';
import { AiReviewPage } from './pages/AiReviewPage';
import { ScenarioPage } from './pages/ScenarioPage';
import { ComparePage } from './pages/ComparePage';
import { BuilderPage } from './pages/BuilderPage';
import { CasesPage } from './pages/CasesPage';
import { IncidentComparePage } from './pages/IncidentComparePage';
import { IncidentCrossComparePage } from './pages/IncidentCrossComparePage';
import { IncidentLessonsPage } from './pages/IncidentLessonsPage';
import { CaseTimelinePage } from './pages/CaseTimelinePage';
import { CvesPage } from './pages/CvesPage';
import { CaseQuizPage } from './pages/CaseQuizPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SyllabusPage } from './pages/SyllabusPage';
import { SourceOpsPage } from './pages/SourceOpsPage';
import { MasteryPage } from './pages/MasteryPage';
import { GraphPage } from './pages/GraphPage';
import { QuizPage } from './pages/QuizPage';
import { LanguageExamplesPage } from './pages/LanguageExamplesPage';
import { LayerArchitecturePage } from './pages/LayerArchitecturePage';
import { LangContext, useShell } from './lib/lang';
import { LANG_STORAGE_KEY, langFromPath, pathForLang, readLang, writeLang, SHELL_TEXT, type Lang } from './lib/i18n';

const BASE_URL = import.meta.env.BASE_URL;

function storedLang(): Lang | null {
  try {
    const value = localStorage.getItem(LANG_STORAGE_KEY);
    return value === 'en' || value === 'ja' ? value : null;
  } catch {
    return null;
  }
}

function replacePath(next: Lang) {
  if (typeof window === 'undefined') return;
  const path = pathForLang(next, window.location.pathname, BASE_URL);
  if (path === window.location.pathname) return;
  window.history.replaceState(null, '', `${path}${window.location.search}${window.location.hash}`);
}

function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="29" height="29" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 9 L16 22 L24 9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16" cy="24.5" r="1.4" fill="currentColor" />
      <path d="M4 16 H9 M23 16 H28" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ThemeSwitch() {
  const { choice, setChoice } = useTheme();
  const { text } = useShell();
  const options: { value: ThemeChoice; label: string }[] = [
    { value: 'auto', label: text.themeAuto },
    { value: 'light', label: text.themeLight },
    { value: 'dark', label: text.themeDark },
  ];
  return (
    <div className="theme" role="group" aria-label={text.theme}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={choice === option.value ? 'is-active' : undefined}
          aria-pressed={choice === option.value}
          title={text.themeSwitch(option.label)}
          onClick={() => setChoice(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function LanguageSwitch() {
  const { lang, text, setLang } = useShell();
  return (
    <button type="button" className="lang-switch" onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')} title={text.langSwitch}>
      {lang === 'ja' ? 'JP' : 'EN'}
    </button>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function Shell() {
  const { lang, text } = useShell();
  const headerRef = useRef<HTMLElement>(null);

  // 追従ヘッダーの実測高さを CSS 変数に反映する。教材ページの追従タイトルと目次の位置合わせに使う。
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const sync = () => {
      const height = header.getBoundingClientRect().height;
      if (height > 0) document.documentElement.style.setProperty('--site-header-h', `${height}px`);
    };
    sync();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null;
    observer?.observe(header);
    window.addEventListener('resize', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, []);
  return (
    <div className="shell">
      <button
        type="button"
        className="skip-link"
        onClick={() => {
          const main = document.getElementById('main');
          main?.focus();
          main?.scrollIntoView({ block: 'start' });
        }}
      >
        {text.skip}
      </button>
      <header className="site-header" ref={headerRef}>
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <BrandMark />
            <span className="brand__text">
              <span className="brand__name">Security Visualizer</span>
              <span className="brand__tag">{text.tagline}</span>
            </span>
          </Link>
          <nav className="site-nav" aria-label={text.navLabel}>
            <NavLink to="/" end>
              {text.nav.lessons}
            </NavLink>
            <NavLink to="/findings">{text.nav.finder}</NavLink>
            <NavLink to="/risk">{text.nav.risk}</NavLink>
            <NavLink to="/roadmap">{lang === 'en' ? 'Roadmap' : 'ロードマップ'}</NavLink>
            <NavLink to="/mastery">{lang === 'en' ? 'Mastery' : '習熟度'}</NavLink>
            <NavLink to="/graph">{lang === 'en' ? 'Graph' : '関連図'}</NavLink>
            <NavLink to="/glossary">{lang === 'en' ? 'Glossary' : '用語集'}</NavLink>
            <NavLink to="/practice">{text.nav.practice}</NavLink>
            <NavLink to="/review">{text.nav.review}</NavLink>
            <NavLink to="/about">{text.nav.about}</NavLink>
            <a href="https://github.com/tonbiattack/security-visualizer" target="_blank" rel="noopener noreferrer">
              GitHub
              <span className="visually-hidden">{text.newTab}</span>
            </a>
          </nav>
          <div className="site-header__controls">
            <LanguageSwitch />
            <ThemeSwitch />
          </div>
        </div>
      </header>

      <main id="main" className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lessons/:slug" element={<LessonPage />} />
          <Route path="/findings" element={<FindingsPage />} />
          <Route path="/risk" element={<RiskPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/practice/architecture" element={<ArchitecturePage />} />
          <Route path="/practice/defenses" element={<DefensesPage />} />
          <Route path="/practice/triage" element={<TriagePage />} />
          <Route path="/practice/chains" element={<ChainPage />} />
          <Route path="/practice/owners" element={<OwnersPage />} />
          <Route path="/practice/owasp" element={<OwaspPage />} />
          <Route path="/practice/search" element={<SearchPage />} />
          <Route path="/practice/languages" element={<LanguageExamplesPage />} />
          <Route path="/practice/layers" element={<LayerArchitecturePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/review/ai" element={<AiReviewPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/practice/scenarios" element={<ScenarioPage />} />
          <Route path="/build" element={<BuilderPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/cases/compare" element={<IncidentComparePage />} />
          <Route path="/cases/compare-incidents" element={<IncidentCrossComparePage />} />
          <Route path="/cases/lessons" element={<IncidentLessonsPage />} />
          <Route path="/cases/timeline" element={<CaseTimelinePage />} />
          <Route path="/cves" element={<CvesPage />} />
          <Route path="/cases/quiz" element={<CaseQuizPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/syllabus" element={<SyllabusPage />} />
          <Route path="/sources" element={<SourceOpsPage />} />
          <Route path="/mastery" element={<MasteryPage />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <p className="site-footer__brand">Security Visualizer</p>
            <p className="site-footer__note">{text.footer}</p>
          </div>
          <div className="site-footer__links">
            <Link to="/about">{text.footerPolicy}</Link>
            <a href="https://github.com/tonbiattack/security-visualizer" target="_blank" rel="noopener noreferrer">
              GitHub
              <span className="visually-hidden">{text.newTab}</span>
            </a>
            <a
              href="https://tonbiattack.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${text.footerMore}${text.newTab}`}
            >
              {text.footerMore}
              <span aria-hidden="true"> ↗</span>
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  const [lang, setLangState] = useState<Lang>(readLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    if (document.title.includes(' — ') && document.title.endsWith('Security Visualizer')) return;
    document.title =
      lang === 'en' ? 'Security Visualizer — learn web security with diagrams' : 'Security Visualizer — Webセキュリティを図解で学ぶ';
  }, [lang]);
  useEffect(() => {
    // 初回のみ: ブラウザ言語が英語で、URL にも保存設定にも言語が無い場合は /en/ へ寄せる。
    if (langFromPath(window.location.pathname, BASE_URL) || storedLang() || lang !== 'en') return;
    replacePath('en');
  }, [lang]);
  const value = useMemo(
    () => ({
      lang,
      text: SHELL_TEXT[lang],
      setLang: (next: Lang) => {
        setLangState(next);
        writeLang(next);
        replacePath(next);
      },
    }),
    [lang],
  );
  return (
    <LangContext.Provider value={value}>
      <HashRouter>
        <ScrollToTop />
        <Shell />
      </HashRouter>
    </LangContext.Provider>
  );
}
