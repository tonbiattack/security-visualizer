import { useEffect } from 'react';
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

const THEME_OPTIONS: { value: ThemeChoice; label: string; title: string }[] = [
  { value: 'auto', label: '自動', title: 'OS の設定に合わせる' },
  { value: 'light', label: 'ライト', title: 'ライト表示' },
  { value: 'dark', label: 'ダーク', title: 'ダーク表示' },
];

function ThemeSwitch() {
  const { choice, setChoice } = useTheme();
  return (
    <div className="theme" role="group" aria-label="配色">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={choice === option.value ? 'is-active' : undefined}
          aria-pressed={choice === option.value}
          title={option.title}
          onClick={() => setChoice(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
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
        本文へスキップ
      </button>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <BrandMark />
            <span className="brand__text">
              <span className="brand__name">Security Visualizer</span>
              <span className="brand__tag">Web セキュリティ図解教材</span>
            </span>
          </Link>
          <nav className="site-nav" aria-label="サイト内">
            <NavLink to="/" end>
              教材一覧
            </NavLink>
            <NavLink to="/findings">逆引き検索</NavLink>
            <NavLink to="/risk">リスク判定</NavLink>
            <NavLink to="/practice">実務で使う</NavLink>
            <NavLink to="/about">この教材について</NavLink>
            <a
              href="https://github.com/tonbiattack/security-visualizer"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
              <span className="visually-hidden">（新しいタブで開きます）</span>
            </a>
          </nav>
          <ThemeSwitch />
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
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <p className="site-footer__brand">Security Visualizer</p>
            <p className="site-footer__note">
              学習用の教材です。外部への攻撃・診断・スキャンは行いません。実際のシステムへの適用は、
              各自の環境と組織のルールに従ってください。
            </p>
          </div>
          <div className="site-footer__links">
            <Link to="/about">方針と使い方</Link>
            <a
              href="https://github.com/tonbiattack/security-visualizer"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
              <span className="visually-hidden">（新しいタブで開きます）</span>
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Shell />
    </HashRouter>
  );
}
