/**
 * 実務クイズ。判断の型（sakurai-skill 準拠）を問う。
 *
 * 原則:
 * - 状況・選択肢・解説の三部構成。
 * - 断定できない条件は「不明」として扱い、根拠なく安全側へ倒さない。
 * - 正解はひとつだが、解説で「なぜ他が弱いか」も示す。
 * - 実際の攻撃手順は書かない。
 * - 英語文は日本語と同じ正解番号・同じ判断基準に対応させる。
 */

export interface QuizText {
  scenario: string;
  choices: string[];
  explanation: string;
  skill: string;
  basis?: string;
  choiceNotes?: string[];
  infoInsufficient?: boolean;
}

export interface QuizQuestion {
  id: string;
  lessonSlug: string;
  scenario: string;
  choices: string[];
  answer: number;
  explanation: string;
  skill: string;
  basis?: string;
  choiceNotes?: string[];
  infoInsufficient?: boolean;
  en: QuizText;
}

import { NEW_QUIZ_QUESTIONS } from './quizNew';

const BASE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    lessonSlug: 'sql-injection',
    scenario: '社内ツールの検索画面で、入力が SQL に連結されている可能性がある。WAF は導入済み。まず何を確認するか。',
    choices: [
      'WAF があるので様子を見る',
      '入力の組み立て箇所と DB の権限を確認する',
      '検索画面を非表示にする',
      'ログを 1 か月保存する',
    ],
    answer: 1,
    explanation: 'WAF は検知・低減であり、原因（文字列連結）は消えない。原因箇所と権限を確認し、プレースホルダ化と最小権限を検討する。',
    skill: '原因と検知を分ける',
    en: {
      scenario:
        'A search screen in an internal tool may be concatenating input into SQL. A WAF is in place. What do you check first?',
      choices: [
        'Wait and see, because the WAF is there',
        'Check where the query is assembled and what privileges the database user has',
        'Hide the search screen',
        'Keep logs for one month',
      ],
      explanation:
        'A WAF detects and reduces; it does not remove the cause (string concatenation). Check the cause and the privileges, then consider placeholders and least privilege.',
      skill: 'Separate cause from detection',
    },
  },
  {
    id: 'q2',
    lessonSlug: 'session-idor',
    scenario: 'ログイン済みなら誰でも /documents/42 を開ける。個人情報が入っているかは不明。判定として適切なのはどれか。',
    choices: [
      '個人情報が不明なので安全と判断する',
      'ログイン必須なので問題ない',
      '所有者確認の有無を確認し、不明なら「未確認」として残す',
      'URL をランダムにするだけでよい',
    ],
    answer: 2,
    explanation: '不明を安全側に倒さない。所有者確認という確定条件を確認し、分からない点は未確認として記録する。',
    skill: '不明を不明として扱う',
    en: {
      scenario:
        'Any signed-in user can open /documents/42. Whether it contains personal data is unknown. Which judgement is appropriate?',
      choices: [
        'Treat it as safe because the data is unknown',
        'No problem, because sign-in is required',
        'Check whether ownership is verified, and record it as unverified when you cannot tell',
        'Randomising the URL is enough',
      ],
      explanation:
        'Do not tilt unknown facts toward safe. Check the decisive condition (ownership verification) and record what you cannot establish as unverified.',
      skill: 'Treat the unknown as unknown',
    },
  },
  {
    id: 'q3',
    lessonSlug: 'ssrf',
    scenario: '画像取得機能に任意の URL を渡せる。内部ネットワークへの到達を防ぐ対策として最も効くのはどれか。',
    choices: ['取得回数を制限する', '取得先を許可リストに限定する', 'User-Agent を検査する', 'エラーを表示しない'],
    answer: 1,
    explanation: '許可リストは取得先そのものを制限する。回数制限やヘッダ検査は補助で、原因は残る。',
    skill: '根本原因を断つ',
    en: {
      scenario:
        'An image-fetch feature accepts an arbitrary URL. Which control most directly prevents reaching the internal network?',
      choices: ['Limit the number of fetches', 'Restrict destinations to an allowlist', 'Inspect the User-Agent', 'Hide errors'],
      explanation:
        'An allowlist constrains the destination itself. Rate limits and header checks are supporting controls; the cause remains.',
      skill: 'Cut the root cause',
    },
  },
  {
    id: 'q4',
    lessonSlug: 'same-origin-cors',
    scenario: 'API が任意のオリジンを反射し、Cookie 付きリクエストを許可している。最初に直すべきはどれか。',
    choices: ['Cookie を SameSite=None にする', '許可オリジンを列挙する', 'API のレスポンスを圧縮する', 'CSP を追加する'],
    answer: 1,
    explanation: '資格情報付きのワイルドカード許可が原因。許可オリジンの列挙が先で、CSP は補助。',
    skill: '設定の意図を確認する',
    en: {
      scenario: 'An API reflects any origin and allows credentialed requests. What should be fixed first?',
      choices: [
        'Set the cookie to SameSite=None',
        'Enumerate the allowed origins',
        'Compress the API responses',
        'Add a CSP',
      ],
      explanation:
        'The cause is a wildcard allowance combined with credentials. Enumerating allowed origins comes first; a CSP is supporting.',
      skill: 'Check the intent of the configuration',
    },
  },
  {
    id: 'q5',
    lessonSlug: 'cookie-attributes',
    scenario: 'セッション Cookie に HttpOnly が無い。XSS が別途存在する場合、何が起きうるか。',
    choices: [
      'XSS の影響は変わらない',
      'スクリプトから Cookie を読まれ、セッションを奪われうる',
      'CSRF だけが起きる',
      'TLS が無効になる',
    ],
    answer: 1,
    explanation: 'HttpOnly はスクリプトからの読み取りを防ぐ。XSS 自体は別問題として残る。',
    skill: '対策の守備範囲を言う',
    en: {
      scenario: 'The session cookie lacks HttpOnly. If XSS exists separately, what can happen?',
      choices: [
        'The impact of XSS is unchanged',
        'A script can read the cookie and steal the session',
        'Only CSRF happens',
        'TLS stops working',
      ],
      explanation:
        'HttpOnly prevents script reads of the cookie. The XSS itself remains a separate problem.',
      skill: 'State what a control covers',
    },
  },
  {
    id: 'q6',
    lessonSlug: 'http-tls',
    scenario: 'TLS はあるが HSTS が無い。初回アクセス時のリスクとして近いのはどれか。',
    choices: ['盗聴・改ざんの余地が残る', 'サーバが落ちる', 'SQLi が成立する', 'Cookie が消える'],
    answer: 0,
    explanation: 'HSTS が無いと、最初の HTTP アクセスでダウングレードや中間者攻撃の余地が残る。',
    skill: '前提条件を確認する',
    en: {
      scenario: 'TLS is in place but HSTS is not. Which risk is closest to the first visit?',
      choices: [
        'Room remains for interception and tampering',
        'The server goes down',
        'SQL injection becomes possible',
        'Cookies disappear',
      ],
      explanation:
        'Without HSTS, the first HTTP request still leaves room for downgrade and man-in-the-middle attacks.',
      skill: 'Check the preconditions',
    },
  },
  {
    id: 'q7',
    lessonSlug: 'csp-clickjacking',
    scenario: 'クリックジャッキング対策として frame-ancestors を設定した。これで防げないものはどれか。',
    choices: ['他サイトへの iframe 埋め込み', 'XSS によるスクリプト実行', 'クリックの乗っ取り', '同一オリジンの埋め込み'],
    answer: 1,
    explanation: 'frame-ancestors は埋め込みを制御する。XSS の原因は別で、CSP の script-src など別の対策が要る。',
    skill: '対策の適用範囲を限定する',
    en: {
      scenario: 'You set frame-ancestors as a clickjacking control. What does it not prevent?',
      choices: [
        'Embedding in an iframe on another site',
        'Script execution through XSS',
        'Click hijacking',
        'Embedding on the same origin',
      ],
      explanation:
        'frame-ancestors controls framing. The XSS cause is separate and needs another control such as script-src.',
      skill: 'Limit the scope of a control',
    },
  },
  {
    id: 'q8',
    lessonSlug: 'csrf',
    scenario: 'SameSite=Lax の Cookie を使う更新 API がある。CSRF 対策として追加で確認すべきはどれか。',
    choices: ['特に何もしなくてよい', '状態変更が GET で行われていないか', 'Cookie を長寿命にする', 'CORS を全許可する'],
    answer: 1,
    explanation: 'Lax はクロスサイトの POST を防ぐが、GET での状態変更は残る。トークンやメソッドの確認も要る。',
    skill: '境界条件を確認する',
    en: {
      scenario: 'A write API uses a SameSite=Lax cookie. What else should you check for CSRF?',
      choices: [
        'Nothing further is needed',
        'Whether state changes happen over GET',
        'Make the cookie long-lived',
        'Allow CORS from everywhere',
      ],
      explanation:
        'Lax stops cross-site POST, but state changes over GET remain. Check tokens and the HTTP method as well.',
      skill: 'Check the boundary conditions',
    },
  },
  {
    id: 'q9',
    lessonSlug: 'command-injection',
    scenario: '外部コマンドにユーザー入力を渡している。シェルを介さない呼び出しに変えた場合の変化はどれか。',
    choices: ['リスクは完全に無くなる', 'メタ文字の解釈は減るが、引数の意味は別途確認が必要', 'WAF が不要になる', '権限が自動で最小になる'],
    answer: 1,
    explanation: 'シェルを介さない呼び出しはメタ文字の影響を減らすが、引数の検証や権限は別に必要。',
    skill: '改善と残存リスクを分ける',
    en: {
      scenario:
        'User input is passed to an external command. What changes if you switch to a call that does not go through a shell?',
      choices: [
        'The risk disappears completely',
        'Shell metacharacters matter less, but argument handling still needs checking',
        'A WAF is no longer needed',
        'Privileges become least-privilege automatically',
      ],
      explanation:
        'Avoiding the shell reduces the effect of metacharacters, but argument validation and privileges are still separate requirements.',
      skill: 'Separate the improvement from the remaining risk',
    },
  },
  {
    id: 'q10',
    lessonSlug: 'error-information-leak',
    scenario: '本番でスタックトレースが出ている。情報漏洩として最初に確認するのはどれか。',
    choices: ['アクセス数', 'エラーに含まれる内部情報と到達経路', 'CSS の崩れ', 'ログの保存期間だけ'],
    answer: 1,
    explanation: '何が漏れ、誰が到達できるかで影響が変わる。表示の抑制とログ側の確認を分けて行う。',
    skill: '影響と経路を分ける',
    en: {
      scenario: 'A production error shows a stack trace. What do you check first as an information leak?',
      choices: [
        'The number of visits',
        'The internal details in the error and who can reach it',
        'Broken CSS',
        'Only the log retention period',
      ],
      explanation:
        'Impact depends on what leaks and who can reach it. Suppress the display and check the logs as separate steps.',
      skill: 'Separate impact from reachability',
    },
  },
  {
    id: 'q11',
    lessonSlug: 'directory-traversal',
    scenario: 'ファイル名をそのままパスに結合している。最も直接的な対策はどれか。',
    choices: ['WAF で ../ を遮断する', '許可したファイル名だけを受け付ける', 'ファイルを圧縮する', '拡張子を表示する'],
    answer: 1,
    explanation: '許可リストでパスの組み立て自体を制限する。WAF の文字列遮断は迂回されうる。',
    skill: '入力の意味を制限する',
    en: {
      scenario: 'A filename is concatenated straight into a path. Which control is most direct?',
      choices: [
        'Block ../ in the WAF',
        'Accept only allowlisted filenames',
        'Compress the files',
        'Show the file extension',
      ],
      explanation:
        'An allowlist constrains how the path is built. A WAF string block can be bypassed.',
      skill: 'Limit what the input can mean',
    },
  },
  {
    id: 'q12',
    lessonSlug: 'jwt',
    scenario: 'JWT の署名検証をしていない API がある。影響として近いのはどれか。',
    choices: ['トークンが長くなる', '改ざんされたトークンが受理されうる', 'CORS が無効になる', 'Cookie が送られなくなる'],
    answer: 1,
    explanation: '署名検証が無いと、クレームを書き換えたトークンが通る。アルゴリズム固定と鍵管理も合わせて確認する。',
    skill: '検証の有無を確認する',
    en: {
      scenario: 'An API does not verify JWT signatures. Which impact is closest?',
      choices: [
        'Tokens get longer',
        'A tampered token can be accepted',
        'CORS stops working',
        'Cookies are no longer sent',
      ],
      explanation:
        'Without signature verification, a token with rewritten claims passes. Check algorithm pinning and key management too.',
      skill: 'Check whether verification happens',
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [...BASE_QUIZ_QUESTIONS, ...NEW_QUIZ_QUESTIONS];

export function scoreQuiz(answers: (number | null)[]): { correct: number; total: number } {
  const total = QUIZ_QUESTIONS.length;
  const correct = QUIZ_QUESTIONS.reduce((sum, question, index) => (answers[index] === question.answer ? sum + 1 : sum), 0);
  return { correct, total };
}
