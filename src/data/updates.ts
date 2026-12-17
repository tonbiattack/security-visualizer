/**
 * 公開した変更の履歴。RSS / Atom フィードの元データになる。
 *
 * ルール:
 * - 公開済みで、内容を確認したものだけを載せる。未確認の候補・下書きは載せない。
 * - URL はサイト内のパス（`/#/...`）。フィード側で絶対 URL に変換する。
 * - 同じ id を再利用しない（GUID の安定性のため）。訂正したときは updated を進める。
 * - 出来事の日付（published）と、最後に直した日（updated）を分けて持つ。
 */
export interface UpdateEntry {
  id: string;
  published: string;
  updated?: string;
  kind: 'lesson' | 'case' | 'tool' | 'fix';
  url: string;
  ja: { title: string; summary: string };
  en: { title: string; summary: string };
}

export const UPDATES: UpdateEntry[] = [
  {
    id: '2026-12-17-lesson-arrow-keys-hover',
    published: '2026-12-17',
    kind: 'fix',
    url: '/#/lessons/csrf',
    ja: {
      title: '図解にマウスを置いただけで ←→ の教材移動が止まる問題を修正',
      summary:
        '図解の上にマウスを置いただけの状態で ←→ キーが図解の手順移動に取られ、前後の教材へ移動できなくなっていました。図解にフォーカスしているときだけ ←→ で手順を移動し、それ以外は前後の教材へ移動するようにしました。',
    },
    en: {
      title: 'Arrow-key lesson navigation no longer blocked by hovering a diagram',
      summary:
        'Hovering over a diagram used to capture the arrow keys for stepping through the diagram, so previous/next lesson navigation stopped working. Arrow keys now step through a diagram only while it has keyboard focus; otherwise they move between lessons.',
    },
  },
  {
    id: '2026-12-17-reference-links-new-tab',
    published: '2026-12-17',
    kind: 'fix',
    url: '/#/lessons/xss',
    ja: {
      title: '参照リンクを新しいタブで開くように変更',
      summary:
        '関連教材・用語集・個別ケース・関連ツールなどの参照リンクを新しいタブで開くようにしました。読んでいるページの位置や入力状態を保ったまま参照できます。ヘッダーや前後移動などの主な導線は同じタブで移動します。',
    },
    en: {
      title: 'Reference links now open in a new tab',
      summary:
        'Related lessons, glossary terms, individual incident cases and related tools now open in a new tab so the page you are reading keeps its position and input state. Primary navigation such as the header and previous/next links stays in the same tab.',
    },
  },
  {
    id: '2026-12-17-quiz-challenge',
    published: '2026-12-17',
    kind: 'tool',
    url: '/#/quiz?mode=challenge',
    ja: {
      title: 'クイズにチャレンジモードを追加',
      summary:
        '3つのライフと制限時間で10問に挑戦するチャレンジモードを追加しました。連続正解のコンボ、スピードボーナス、自己ベスト、ランク判定、効果音と演出で、間違えた教材へすぐ戻れます。',
    },
    en: {
      title: 'Challenge mode added to the quiz',
      summary:
        'A challenge mode with three lives and a timer across ten questions. Build combos for bonus points, beat your best score, earn a rank, and jump straight to the lessons you missed.',
    },
  },
  {
    id: '2026-12-17-sticky-lesson-title',
    published: '2026-12-17',
    kind: 'fix',
    url: '/#/lessons/xss',
    ja: {
      title: '教材ページに題材名の追従表示を追加',
      summary:
        '教材を下までスクロールして本文の見出しが画面上部に隠れても、カテゴリと題材名をヘッダー下に表示し続けるようにしました。上部に戻ると通常の見出し表示に戻ります。',
    },
    en: {
      title: 'Sticky lesson title added to lesson pages',
      summary:
        'When scrolling down a lesson and its heading moves above the viewport, the category and lesson title now stay visible below the header. They disappear again when you return to the top.',
    },
  },
  {
    id: '2026-12-17-layered-security-architecture',
    published: '2026-12-17',
    kind: 'tool',
    url: '/#/practice/layers',
    ja: {
      title: 'レイヤー別セキュリティ構成を追加',
      summary:
        'Web / API・クラウド・AI エージェントの 3 つの架空構成を、層ごとの責任・信頼境界・通信・根本対策と緩和策の区別・公式資料の範囲・判断問題で学べる実務ツールを追加しました。',
    },
    en: {
      title: 'Layered security architecture added',
      summary:
        'A new practice tool follows three fictional systems—web / API, cloud and AI agent—layer by layer, covering responsibilities, trust boundaries, flows, root-cause fixes versus mitigations, source scope and judgement questions.',
    },
  },

  {
    id: '2026-12-17-language-examples',
    published: '2026-12-17',
    kind: 'tool',
    url: '/#/practice/languages',
    ja: {
      title: '言語別セキュア実装例を追加',
      summary:
        'SQL インジェクション・認可・入力検証・SSRF・エラー処理と秘密管理の 5 テーマを、Go・Java・TypeScript・Python の安全な実装で比較できる実務ツールを追加しました。公式資料・確認日・実行検証の状態を明記し、未実行の例は抜粋と表示します。',
    },
    en: {
      title: 'Secure examples by language added',
      summary:
        'A new practice tool compares safe implementations in Go, Java, TypeScript and Python across five themes: SQL injection, authorization, input validation, SSRF, and error handling and secrets. Official sources, check dates and verification status are shown, and untested examples are marked as excerpts.',
    },
  },  {
    id: '2026-12-17-interactive-prediction',
    published: '2026-12-17',
    kind: 'lesson',
    url: '/#/lessons/sql-injection',
    ja: {
      title: '教材に操作前の結果予測チェックを追加',
      summary:
        'SQL インジェクション、XSS、CSRF、SSRF など代表的な 10 教材に、条件を操作する前に結果を予測して実際の判定と因果を確認できる小問を追加しました。予測シナリオはデモの条件に適用でき、リセットからやり直せます。',
    },
    en: {
      title: 'Pre-operation prediction checks added to lessons',
      summary:
        'Ten representative lessons, including SQL injection, XSS, CSRF and SSRF, now include optional prediction questions that ask for the outcome before changing the demo, then compare it with the actual verdict and explain why. Scenarios can be applied to the demo and reset.',
    },
  },  {
    id: '2026-12-17-lesson-deepdives',
    published: '2026-12-17',
    kind: 'lesson',
    url: '/#/lessons/sql-injection',
    ja: {
      title: '教材に段階別の深掘りを追加',
      summary:
        'SQL インジェクションなど代表的な 10 教材に、入門・技術詳細・実務の判断・よくある誤解・残存リスクを段階的に読める「深掘り」節を追加しました。用語集と前提教材へその場で移動できます。',
    },
    en: {
      title: 'Progressive deep dives added to lessons',
      summary:
        'Ten representative lessons, including SQL injection, now include a deep-dive section covering the intro, technical detail, practitioner judgement, common misconceptions and residual risk. Links open the glossary and prerequisite lessons in place.',
    },
  },
  {
    id: '2026-12-14-secrets-rate-limit',
    published: '2026-12-14',
    kind: 'lesson',
    url: '/#/lessons/secrets-management',
    ja: {
      title: '教材を追加: 秘密情報の管理 / API レート制限',
      summary:
        'API キーの直書きと公開ビルドへの混入、試行回数の設計を扱う 2 教材を追加しました。ブラウザ内の模擬で確認できます。',
    },
    en: {
      title: 'New lessons: managing secrets / API rate limiting',
      summary:
        'Two new lessons cover hard-coded API keys leaking through a public build, and designing request limits. Both include in-browser simulations.',
    },
  },
  {
    id: '2026-12-14-case-filters',
    published: '2026-12-14',
    kind: 'tool',
    url: '/#/cases',
    ja: {
      title: '事故ケース: 発生日の範囲・企業名で絞り込み、URL で共有',
      summary:
        '実在事例を発生日の範囲や企業名で絞り込み、並び順を選べるようにしました。条件は URL に残るので共有できます。',
    },
    en: {
      title: 'Incident cases: filter by occurrence date and company, share by URL',
      summary:
        'Filter real incidents by occurrence date or company and choose the sort order. The filters stay in the URL, so you can share them.',
    },
  },
  {
    id: '2026-12-14-cases',
    published: '2026-12-14',
    kind: 'case',
    url: '/#/cases',
    ja: {
      title: '実在事故 6 件と学習シナリオ 6 件を公開',
      summary:
        '企業・当局の一次資料に基づく実在事例と、一般化した学習シナリオを分けて掲載しました。確認できたことと不明なことを区別しています。',
    },
    en: {
      title: 'Six real incidents and six learning scenarios published',
      summary:
        'Real incidents based on primary sources from companies and authorities, kept separate from generalised learning scenarios, with confirmed facts and unknowns separated.',
    },
  },
  {
    id: '2026-12-13-quiz-stats',
    published: '2026-12-13',
    kind: 'tool',
    url: '/#/quiz',
    ja: {
      title: '実務クイズ: 分野別の正答率と復習',
      summary: 'クイズの結果を分野別に集計し、苦手な分野を復習できるようにしました。履歴はブラウザ内にのみ保存します。',
    },
    en: {
      title: 'Practice quiz: accuracy by area and review',
      summary: 'Quiz results are summarised by area so you can review weak spots. History is stored only in your browser.',
    },
  },
  {
    id: '2026-12-11-lesson-bodies-en',
    published: '2026-12-11',
    kind: 'lesson',
    url: '/#/lessons',
    ja: {
      title: '教材本文の英語表示を追加',
      summary: '各教材の本文・図解・模擬操作を英語でも読めるようにしました。画面右上の表示切り替えで選べます。',
    },
    en: {
      title: 'English lesson bodies added',
      summary: 'Lesson bodies, diagrams and simulations can now be read in English. Switch the language from the top-right control.',
    },
  },
];
