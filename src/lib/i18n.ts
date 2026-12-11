/**
 * UI シェルの多言語化（日本語 / 英語）。
 *
 * 範囲: ヘッダー、ヒーロー、ホームの一覧、教材ページの見出し・注意、フッター、404。
 * 教材本文・リスク判定の質問文は日本語（用語の正確さを優先）。段階的に英訳を広げる。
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

export interface HomeText {
  heroLine1: string;
  heroLine2: string;
  heroLead: string;
  heroMeta: (lessons: number, categories: number) => string;
  entriesLabel: string;
  entryFinderTitle: string;
  entryFinderText: string;
  entryRiskTitle: string;
  entryRiskText: string;
  catalogTitle: string;
  count: (n: number, query: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  clear: string;
  filterLabel: string;
  all: string;
  emptyTitle: string;
  emptyBody: string;
  reset: string;
  minutes: (n: number) => string;
  read: (n: number) => string;
  categories: Record<string, { label: string; short: string; description: string }>;
}

export const HOME_TEXT: Record<Lang, HomeText> = {
  ja: {
    heroLine1: '仕組みが分かると、',
    heroLine2: '対策は選べる。',
    heroLead:
      'XSS、CSRF、SQLインジェクション、TLS、CORS、JWT。名前は知っていても、「どこで何が起きるのか」は見えにくいままです。この教材は、攻撃と防御を図解とブラウザ内の模擬操作で並べ、対策前後を同じ条件で比べられるようにしました。',
    heroMeta: (lessons, categories) =>
      `${lessons} 本の教材、${categories} つのカテゴリ。攻撃コードは実行せず、結果だけを図で示します。読み方は教材の方針にまとめています。`,
    entriesLabel: '診断とリスクの入口',
    entryFinderTitle: '診断の指摘から探す',
    entryFinderText: '「Secure 未設定」「CWE-79」などの指摘名から、対応する教材へ逆引きできます。',
    entryRiskTitle: '構成から優先度を整理する',
    entryRiskText: '公開範囲・認証・機密性を答えると、成立条件と残存リスクから対応の順番を整理します。',
    catalogTitle: '教材を探す',
    count: (n, query) => `${n} 件${query ? ` 「${query}」` : ''}`,
    searchLabel: 'キーワード検索',
    searchPlaceholder: '例: CSRF、TLS、SameSite、JWT（/ キーで移動）',
    clear: 'クリア',
    filterLabel: 'カテゴリで絞り込む',
    all: 'すべて',
    emptyTitle: '該当する教材がありません。',
    emptyBody: 'キーワードを短くするか、カテゴリを「すべて」に戻してください。',
    reset: '条件をリセット',
    minutes: (n) => `${n} 分`,
    read: (n) => `${n} 分で読む`,
    categories: {
      network: { label: '通信の保護', short: '通信', description: 'HTTP と HTTPS、TLS の役割、盗聴と改ざんの起きる場所を扱います。' },
      crypto: { label: '暗号技術', short: '暗号', description: '共通鍵・公開鍵・電子署名・ハッシュの違いを、実際の計算で確かめます。' },
      browser: { label: 'ブラウザの防御', short: 'ブラウザ', description: '同一オリジンポリシー、CORS、CSP、iframe による埋め込み制限を扱います。' },
      cookie: { label: 'Cookie と状態', short: 'Cookie', description: 'Secure・HttpOnly・SameSite が、どの場面で Cookie を守るのかを整理します。' },
      appsec: { label: 'Web アプリの脆弱性', short: '脆弱性', description: 'XSS・CSRF・SQLインジェクション・SSRF の成立条件と、対策の考え方を扱います。' },
      auth: { label: '認証と認可', short: '認証', description: 'セッション、JWT、OAuth 2.0 と PKCE、オブジェクト単位の認可を扱います。' },
    },
  },
  en: {
    heroLine1: 'Understand the mechanism,',
    heroLine2: 'and you can choose the control.',
    heroLead:
      'XSS, CSRF, SQL injection, TLS, CORS, JWT — the names are familiar, but where each failure actually happens is not. Each lesson pairs the attack and the defence with a diagram and an in-browser simulation, so you can compare before and after under the same conditions.',
    heroMeta: (lessons, categories) =>
      `${lessons} lessons across ${categories} categories. No attack code is executed; only the outcome is shown. See the About page for how to read them.`,
    entriesLabel: 'Finding and risk entry points',
    entryFinderTitle: 'Start from a finding',
    entryFinderText:
      'Look up a lesson by finding name such as "Secure not set" or "CWE-79" and jump to the matching explanation.',
    entryRiskTitle: 'Rank work from your architecture',
    entryRiskText:
      'Answer exposure, authentication and data sensitivity questions to order remediation by trigger conditions and residual risk.',
    catalogTitle: 'Explore lessons',
    count: (n, query) => `${n} lesson${n === 1 ? '' : 's'}${query ? ` for "${query}"` : ''}`,
    searchLabel: 'Keyword search',
    searchPlaceholder: 'e.g. CSRF, TLS, SameSite, JWT (press / to focus)',
    clear: 'Clear',
    filterLabel: 'Filter by category',
    all: 'All',
    emptyTitle: 'No lessons match.',
    emptyBody: 'Try a shorter keyword, or reset the category to All.',
    reset: 'Reset filters',
    minutes: (n) => `${n} min`,
    read: (n) => `${n} min read`,
    categories: {
      network: {
        label: 'Transport protection',
        short: 'Transport',
        description: 'HTTP versus HTTPS, what TLS does, and where interception and tampering happen.',
      },
      crypto: {
        label: 'Cryptography',
        short: 'Crypto',
        description: 'Symmetric and public-key encryption, signatures and hashes, checked with real computation.',
      },
      browser: {
        label: 'Browser defences',
        short: 'Browser',
        description: 'Same-origin policy, CORS, CSP and iframe embedding restrictions.',
      },
      cookie: {
        label: 'Cookies and state',
        short: 'Cookie',
        description: 'When Secure, HttpOnly and SameSite actually protect a cookie.',
      },
      appsec: {
        label: 'Web application vulnerabilities',
        short: 'AppSec',
        description: 'Trigger conditions and controls for XSS, CSRF, SQL injection and SSRF.',
      },
      auth: {
        label: 'Authentication and authorization',
        short: 'Auth',
        description: 'Sessions, JWT, OAuth 2.0 with PKCE, and object-level authorization.',
      },
    },
  },
};

export interface LessonText {
  toc: string;
  tocAria: string;
  partial: string;
  minutes: (n: number) => string;
  prev: string;
  next: string;
  backToLessons: string;
}

export const LESSON_TEXT: Record<Lang, LessonText> = {
  ja: {
    toc: '目次',
    tocAria: 'この教材の目次',
    partial: '',
    minutes: (n) => `約 ${n} 分`,
    prev: '前の教材',
    next: '次の教材',
    backToLessons: '教材一覧へ',
  },
  en: {
    toc: 'Contents',
    tocAria: 'Contents of this lesson',
    partial:
      'This English page shows the title and summary. The detailed sections below are still in Japanese while translation is in progress.',
    minutes: (n) => `About ${n} min`,
    prev: 'Previous lesson',
    next: 'Next lesson',
    backToLessons: 'All lessons',
  },
};

export function useHomeText(lang: Lang): HomeText {
  return HOME_TEXT[lang];
}

export function useLessonText(lang: Lang): LessonText {
  return LESSON_TEXT[lang];
}

const LANG_SEGMENT = /^(en|ja)(?=\/|$)/;

/** パス先頭の言語セグメント（/en/… または /ja/…）を読む。無ければ null。 */
export function langFromPath(pathname: string, base: string): Lang | null {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  const match = LANG_SEGMENT.exec(rest);
  return match ? (match[1] as Lang) : null;
}

/** 同じ画面のまま言語セグメントだけを差し替えたパスを作る。 */
export function pathForLang(lang: Lang, pathname: string, base: string): string {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  const stripped = rest.replace(/^(en|ja)(?=\/|$)/, '').replace(/^\/+/, '');
  return `${base}${lang === 'en' ? 'en/' : ''}${stripped}`;
}

/**
 * 表示言語を決める。優先順位は URL の言語セグメント → 保存した選択 → ブラウザ設定。
 * URL を最優先にするのは、共有された /en/ のリンクや検索結果から来た人が
 * 直前の保存設定で日本語に戻されないようにするため。
 */
export function readLang(): Lang {
  if (typeof window !== 'undefined') {
    const fromPath = langFromPath(window.location.pathname, import.meta.env.BASE_URL);
    if (fromPath) return fromPath;
  }
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'ja') return stored;
  } catch {
    /* localStorage が使えない環境では自動判定だけを使う */
  }
  const languages = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language];
  const primary = (languages[0] ?? 'ja').toLowerCase();
  return primary.startsWith('ja') ? 'ja' : 'en';
}

export function writeLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* 保存できない環境では表示のみ切り替える */
  }
}
