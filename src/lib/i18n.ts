/**
 * UI シェルの多言語化（日本語 / 英語）。
 *
 * 範囲: ヘッダー、ヒーロー、主要ボタン、テーマ切替、フッター、404。
 * 教材本文・リスク判定の質問文は日本語（用語の正確さを優先）。段階的な拡大を前提にする。
 */
export type Lang = 'ja' | 'en';

export const LANG_STORAGE_KEY = 'sv-lang';

export interface ShellText {
  siteName: string;
  tagline: string;
  skip: string;
  navLabel: string;
  newTab: string;
  nav: {
    lessons: string;
    finder: string;
    risk: string;
    practice: string;
    review: string;
    about: string;
  };
  theme: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  themeSwitch: (label: string) => string;
  langSwitch: string;
  footer: string;
  footerPolicy: string;
  footerMore: string;
  heroTitle: string;
  heroLead: string;
  startLessons: string;
  searchPlaceholder: string;
  searchLabel: string;
  notFound: string;
  backHome: string;
}

export const SHELL_TEXT: Record<Lang, ShellText> = {
  ja: {
    siteName: 'Security Visualizer',
    tagline: 'Webセキュリティを、見て・動かして・判断する。',
    skip: '本文へスキップ',
    navLabel: 'サイト内',
    newTab: '（新しいタブで開きます）',
    nav: { lessons: '教材一覧', finder: '逆引き検索', risk: 'リスク判定', practice: '実務で使う', review: '設計レビュー', about: 'この教材について' },
    theme: '配色',
    themeAuto: '自動',
    themeLight: 'ライト',
    themeDark: 'ダーク',
    themeSwitch: (label: string) => `配色を切り替える（現在: ${label}）`,
    langSwitch: '表示言語を切り替える（日本語 / English）',
    footer: '学習用の教材です。外部への攻撃・診断・スキャンは行いません。実際のシステムへの適用は、各自の環境と組織のルールに従ってください。',
    footerMore: '他のアプリを見る',
    footerPolicy: '方針と使い方',
    heroTitle: '安全かどうかは、設計と前提で決まる。',
    heroLead: 'Webセキュリティの判断を、教材・シミュレーション・チェックリストで確かめる。すべてブラウザ内で完結します。',
    startLessons: '教材から読む',
    searchPlaceholder: '教材名・キーワードで探す',
    searchLabel: '教材を検索',
    notFound: 'ページが見つかりません',
    backHome: 'ホームへ戻る',
  },
  en: {
    siteName: 'Security Visualizer',
    tagline: 'See it, run it, judge it — web security.',
    skip: 'Skip to content',
    navLabel: 'Site',
    newTab: ' (opens in a new tab)',
    nav: { lessons: 'Lessons', finder: 'Finder', risk: 'Risk check', practice: 'Practice', review: 'Design review', about: 'About' },
    theme: 'Theme',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSwitch: (label: string) => `Switch theme (current: ${label})`,
    langSwitch: 'Switch display language (Japanese / English)',
    footer: 'Lesson content is for learning. No real attacks, scans or diagnostics are performed. Apply to real systems under your own rules.',
    footerMore: 'See other apps',
    footerPolicy: 'Policy & usage',
    heroTitle: 'Safety is decided by design and assumptions.',
    heroLead: 'Check web security judgement with lessons, simulations and checklists. Everything runs in your browser.',
    startLessons: 'Start with lessons',
    searchPlaceholder: 'Search lessons by name or keyword',
    searchLabel: 'Search lessons',
    notFound: 'Page not found',
    backHome: 'Back to home',
  },
};

export function useShellText(lang: Lang): ShellText {
  return SHELL_TEXT[lang];
}

export function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'ja';
  } catch {
    return 'ja';
  }
}

export function writeLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* 保存できない環境では表示のみ切り替える */
  }
}
