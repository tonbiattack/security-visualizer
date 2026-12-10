/**
 * 実務クイズ。判断の型（sakurai-skill 準拠）を問う。
 *
 * 原則:
 * - 状況・選択肢・解説の三部構成。
 * - 断定できない条件は「不明」として扱い、根拠なく安全側へ倒さない。
 * - 正解はひとつだが、解説で「なぜ他が弱いか」も示す。
 * - 実際の攻撃手順は書かない。
 */

export interface QuizQuestion {
  id: string;
  lessonSlug: string;
  scenario: string;
  choices: string[];
  answer: number;
  explanation: string;
  skill: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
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
  },
  {
    id: 'q3',
    lessonSlug: 'ssrf',
    scenario: '画像取得機能に任意の URL を渡せる。内部ネットワークへの到達を防ぐ対策として最も効くのはどれか。',
    choices: ['取得回数を制限する', '取得先を許可リストに限定する', 'User-Agent を検査する', 'エラーを表示しない'],
    answer: 1,
    explanation: '許可リストは取得先そのものを制限する。回数制限やヘッダ検査は補助で、原因は残る。',
    skill: '根本原因を断つ',
  },
  {
    id: 'q4',
    lessonSlug: 'same-origin-cors',
    scenario: 'API が任意のオリジンを反射し、Cookie 付きリクエストを許可している。最初に直すべきはどれか。',
    choices: ['Cookie を SameSite=None にする', '許可オリジンを列挙する', 'API のレスポンスを圧縮する', 'CSP を追加する'],
    answer: 1,
    explanation: '資格情報付きのワイルドカード許可が原因。許可オリジンの列挙が先で、CSP は補助。',
    skill: '設定の意図を確認する',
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
  },
  {
    id: 'q6',
    lessonSlug: 'http-tls',
    scenario: 'TLS はあるが HSTS が無い。初回アクセス時のリスクとして近いのはどれか。',
    choices: ['盗聴・改ざんの余地が残る', 'サーバが落ちる', 'SQLi が成立する', 'Cookie が消える'],
    answer: 0,
    explanation: 'HSTS が無いと、最初の HTTP アクセスでダウングレードや中間者攻撃の余地が残る。',
    skill: '前提条件を確認する',
  },
  {
    id: 'q7',
    lessonSlug: 'csp-clickjacking',
    scenario: 'クリックジャッキング対策として frame-ancestors を設定した。これで防げないものはどれか。',
    choices: ['他サイトへの iframe 埋め込み', 'XSS によるスクリプト実行', 'クリックの乗っ取り', '同一オリジンの埋め込み'],
    answer: 1,
    explanation: 'frame-ancestors は埋め込みを制御する。XSS の原因は別で、CSP の script-src など別の対策が要る。',
    skill: '対策の適用範囲を限定する',
  },
  {
    id: 'q8',
    lessonSlug: 'csrf',
    scenario: 'SameSite=Lax の Cookie を使う更新 API がある。CSRF 対策として追加で確認すべきはどれか。',
    choices: ['特に何もしなくてよい', '状態変更が GET で行われていないか', 'Cookie を長寿命にする', 'CORS を全許可する'],
    answer: 1,
    explanation: 'Lax はクロスサイトの POST を防ぐが、GET での状態変更は残る。トークンやメソッドの確認も要る。',
    skill: '境界条件を確認する',
  },
  {
    id: 'q9',
    lessonSlug: 'command-injection',
    scenario: '外部コマンドにユーザー入力を渡している。シェルを介さない呼び出しに変えた場合の変化はどれか。',
    choices: ['リスクは完全に無くなる', 'メタ文字の解釈は減るが、引数の意味は別途確認が必要', 'WAF が不要になる', '権限が自動で最小になる'],
    answer: 1,
    explanation: 'シェルを介さない呼び出しはメタ文字の影響を減らすが、引数の検証や権限は別に必要。',
    skill: '改善と残存リスクを分ける',
  },
  {
    id: 'q10',
    lessonSlug: 'error-information-leak',
    scenario: '本番でスタックトレースが出ている。情報漏洩として最初に確認するのはどれか。',
    choices: ['アクセス数', 'エラーに含まれる内部情報と到達経路', 'CSS の崩れ', 'ログの保存期間だけ'],
    answer: 1,
    explanation: '何が漏れ、誰が到達できるかで影響が変わる。表示の抑制とログ側の確認を分けて行う。',
    skill: '影響と経路を分ける',
  },
  {
    id: 'q11',
    lessonSlug: 'directory-traversal',
    scenario: 'ファイル名をそのままパスに結合している。最も直接的な対策はどれか。',
    choices: ['WAF で ../ を遮断する', '許可したファイル名だけを受け付ける', 'ファイルを圧縮する', '拡張子を表示する'],
    answer: 1,
    explanation: '許可リストでパスの組み立て自体を制限する。WAF の文字列遮断は迂回されうる。',
    skill: '入力の意味を制限する',
  },
  {
    id: 'q12',
    lessonSlug: 'jwt',
    scenario: 'JWT の署名検証をしていない API がある。影響として近いのはどれか。',
    choices: ['トークンが長くなる', '改ざんされたトークンが受理されうる', 'CORS が無効になる', 'Cookie が送られなくなる'],
    answer: 1,
    explanation: '署名検証が無いと、クレームを書き換えたトークンが通る。アルゴリズム固定と鍵管理も合わせて確認する。',
    skill: '検証の有無を確認する',
  },
];

export function scoreQuiz(answers: (number | null)[]): { correct: number; total: number } {
  const total = QUIZ_QUESTIONS.length;
  const correct = QUIZ_QUESTIONS.reduce((sum, question, index) => (answers[index] === question.answer ? sum + 1 : sum), 0);
  return { correct, total };
}
