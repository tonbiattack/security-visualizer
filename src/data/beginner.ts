export interface BeginnerEntry {
  /** 「ひとことでいうと」— 冒頭で結論を1文だけ示す。 */
  oneLiner: { ja: string; en: string };
  /** 本文より先に、初出用語を短く説明する。 */
  terms: { term: { ja: string; en: string }; note: { ja: string; en: string } }[];
  /** 模擬デモの前後に置く案内。 */
  demo: { before: { ja: string; en: string }; after: { ja: string; en: string } };
}

const t = (termJa: string, termEn: string, noteJa: string, noteEn: string) => ({
  term: { ja: termJa, en: termEn },
  note: { ja: noteJa, en: noteEn },
});

/**
 * 入門教材の読み始め支援。
 *
 * 対象は `data/lessonLevels.ts` で「入門」に分類した教材のうち、実際に本文を書き終えたもの。
 * 教材本体のメタデータではなくこの表に置くのは、日英の文面を1か所で並べて確認するため。
 * 未記入の教材は、既存の概要だけで読める（前提知識を要求しない）ように書いてある。
 */
export const BEGINNER_GUIDE: Record<string, BeginnerEntry> = {
  xss: {
    oneLiner: {
      ja: '入力した文字が、他の人のブラウザで「命令」として動いてしまう問題です。',
      en: 'Text you typed can run as an instruction inside someone else’s browser.',
    },
    terms: [
      t(
        'エスケープ（エンコード）',
        'escaping / encoding',
        'その場所で特別な意味を持つ文字を、意味を持たない文字列に置き換えること。HTML なら < を &lt; にする。',
        'Replacing characters that are special in a given place so they are shown as text — in HTML, < becomes &lt;.',
      ),
      t(
        'コンテキスト',
        'context',
        '入力が埋め込まれる位置のこと。HTML 本文・属性・URL・JavaScript のどれかで、必要な処理が変わる。',
        'Where the input is inserted — HTML body, attribute, URL or JavaScript — which changes the correct handling.',
      ),
      t(
        'DOM',
        'DOM',
        'ブラウザが読み込んだ HTML を、プログラムから扱える形にしたもの。',
        'The browser’s programmatic representation of the parsed HTML.',
      ),
    ],
    demo: {
      before: {
        ja: 'まず、同じ入力でも「どこに埋め込むか」で意味が変わることを意識してください。',
        en: 'Start by noticing that the same input means different things depending on where it is inserted.',
      },
      after: {
        ja: '出力先ごとに結果を見比べ、エスケープの有無で何が変わるかを確認してください。',
        en: 'Compare the results per output context and check what escaping changes.',
      },
    },
  },
  csrf: {
    oneLiner: {
      ja: 'ログイン済みのブラウザを、別のサイトから勝手に操作させる問題です。',
      en: 'Another site can make your logged-in browser perform actions you did not ask for.',
    },
    terms: [
      t(
        '同一オリジン',
        'same origin',
        'プロトコル・ホスト・ポートがすべて同じこと。ブラウザはこの単位で Cookie 送信や読み取りを制限する。',
        'Same protocol, host and port — the unit the browser uses for cookie sending and script access.',
      ),
      t(
        'SameSite',
        'SameSite',
        'Cookie を別サイトからのリクエストに付けるかどうかの属性。Lax は主にトップレベルの遷移だけに付ける。',
        'A cookie attribute controlling cross-site sending; Lax mainly sends on top-level navigations.',
      ),
      t(
        'CSRF トークン',
        'CSRF token',
        'フォームごとに発行する推測不能な値。第三者のサイトは値を知らないため、正規の送信と区別できる。',
        'An unguessable per-form value that a third-party site cannot know, separating real submissions from forgeries.',
      ),
    ],
    demo: {
      before: {
        ja: '攻撃者のページから送信したときに「Cookie が付くか」「トークンが一致するか」を別々に見てください。',
        en: 'When submitting from the attacker page, look at “is the cookie sent?” and “does the token match?” separately.',
      },
      after: {
        ja: 'SameSite とトークンのどちらが効いたのかを、条件を1つずつ変えて確かめてください。',
        en: 'Change one control at a time to see whether SameSite or the token made the difference.',
      },
    },
  },
  'sql-injection': {
    oneLiner: {
      ja: '入力が SQL の一部になり、データベースへの命令を書き換えられてしまう問題です。',
      en: 'Input becomes part of a SQL statement and rewrites what the database is told to do.',
    },
    terms: [
      t(
        'SQL',
        'SQL',
        'データベースに問い合わせるための言語。SELECT で検索、INSERT で追加、UPDATE で変更する。',
        'The language used to query databases: SELECT, INSERT, UPDATE and so on.',
      ),
      t(
        'プレースホルダ（パラメータ）',
        'placeholder / parameter',
        'SQL の文と値を別々に渡す仕組み。値が命令として解釈されない。',
        'A mechanism that sends SQL text and values separately, so values are never treated as instructions.',
      ),
      t(
        'エスケープ',
        'escaping',
        '引用符などを無効化して文字列として扱わせる処理。文脈を誤ると破れるため、原則はプレースホルダを使う。',
        'Neutralising quotes so they stay text; fragile outside the right context, so placeholders are the default.',
      ),
    ],
    demo: {
      before: {
        ja: '入力欄に「検索語」と「SQL の断片」を入れたときの差を見てください。',
        en: 'Compare a plain search term with a SQL fragment typed into the same field.',
      },
      after: {
        ja: '値の連結とプレースホルダで、生成される SQL と結果がどう変わるかを確認してください。',
        en: 'See how concatenating values versus placeholders changes the resulting SQL and rows.',
      },
    },
  },
  'cookie-attributes': {
    oneLiner: {
      ja: 'Cookie に付ける属性が、盗難・改ざん・送信先の危険を大きく左右します。',
      en: 'Cookie attributes largely decide the risk of theft, tampering and where it is sent.',
    },
    terms: [
      t(
        'HttpOnly',
        'HttpOnly',
        'JavaScript から Cookie を読めなくする属性。XSS があっても値の窃取を難しくする。',
        'Stops JavaScript from reading the cookie, making theft harder even with XSS.',
      ),
      t(
        'Secure',
        'Secure',
        'HTTPS の通信でしか Cookie を送らない属性。平文の経路への漏えいを防ぐ。',
        'Sends the cookie only over HTTPS, preventing leaks over plaintext paths.',
      ),
      t(
        'SameSite',
        'SameSite',
        '別サイトからのリクエストに Cookie を付けるかを決める属性。CSRF の成立条件に影響する。',
        'Controls cross-site cookie sending and therefore the conditions for CSRF.',
      ),
    ],
    demo: {
      before: {
        ja: '属性を変えると「誰が読めるか」「どこへ送られるか」が変わることを意識してください。',
        en: 'Watch how changing attributes changes who can read the cookie and where it is sent.',
      },
      after: {
        ja: '同じ Cookie でも、属性の組み合わせで守れる脅威が違うことを確認してください。',
        en: 'Confirm that the same cookie protects against different threats depending on the attribute set.',
      },
    },
  },
  'directory-traversal': {
    oneLiner: {
      ja: 'ファイル名に ../ を混ぜて、公開ディレクトリの外のファイルを読ませる問題です。',
      en: 'A crafted file name with ../ makes the server read files outside the public directory.',
    },
    terms: [
      t(
        'ドキュメントルート',
        'document root',
        'Web サーバーが公開してよいファイルを置く基準ディレクトリ。この外は本来読めない。',
        'The base directory a web server is allowed to serve; files outside should not be readable.',
      ),
      t(
        'パスの正規化',
        'path normalisation',
        '../ や ./ を解決して、実際に指す場所を1つに決めること。',
        'Resolving ../ and ./ so a path points to exactly one location.',
      ),
      t(
        'allowlist',
        'allowlist',
        '許可する値だけを列挙し、それ以外を拒否する方式。ファイル名の検証で有効。',
        'Listing only permitted values and rejecting everything else; effective for file names.',
      ),
    ],
    demo: {
      before: {
        ja: '最初に「正規のファイル名」で動かし、次に ../ を足すと何が変わるかを見てください。',
        en: 'First run a legitimate file name, then add ../ and see what changes.',
      },
      after: {
        ja: '正規化と allowlist のどちらが、どの入力で効くかを確かめてください。',
        en: 'Check which input is stopped by normalisation and which by the allowlist.',
      },
    },
  },
  'open-redirect': {
    oneLiner: {
      ja: '正規サイトの URL から、攻撃者のサイトへ飛ばされてしまう問題です。',
      en: 'A trusted site’s URL can bounce visitors to an attacker’s site.',
    },
    terms: [
      t(
        'リダイレクト',
        'redirect',
        '別の URL へ移動させる応答。ログイン後の戻り先などに使う。',
        'A response that navigates elsewhere, often used for post-login destinations.',
      ),
      t(
        'next / return_to パラメータ',
        'next / return_to parameter',
        '戻り先 URL を受け取るクエリ。外部 URL をそのまま使うと悪用される。',
        'A query parameter carrying a return URL; using it verbatim enables abuse.',
      ),
      t(
        'allowlist（相対パス限定）',
        'allowlist / relative paths only',
        '移動先を自サイトのパスだけに制限する方法。もっとも単純で壊れにくい。',
        'Restricting destinations to same-site paths — the simplest and most robust fix.',
      ),
    ],
    demo: {
      before: {
        ja: '正規の戻り先と、外部 URL を入れたときの応答を見比べてください。',
        en: 'Compare the response for a legitimate destination and for an external URL.',
      },
      after: {
        ja: '相対パス限定と allowlist のどちらが、どの入力で効くかを確認してください。',
        en: 'Check which input is stopped by relative-only paths and which by an allowlist.',
      },
    },
  },
  'error-information-leak': {
    oneLiner: {
      ja: 'エラー画面が、内部の構造・設定・ライブラリの情報を漏らしてしまいます。',
      en: 'Error pages leak internal structure, configuration and library details.',
    },
    terms: [
      t(
        'スタックトレース',
        'stack trace',
        'エラーが起きた関数の呼び出し履歴。ファイルパスやライブラリの版が分かる。',
        'The call history at the error site, revealing file paths and library versions.',
      ),
      t(
        'ステータスコード',
        'status code',
        '404 や 500 など、応答の種類を表す番号。攻撃者は存在するパスを推測する手がかりにする。',
        'The response class (404, 500…), which attackers use to infer existing paths.',
      ),
      t(
        '汎用メッセージ',
        'generic message',
        '詳細を出さず、利用者向けの定型文だけを返す方針。調査用の情報はサーバー側のログに残す。',
        'Returning only a fixed user-facing message while keeping details in server logs.',
      ),
    ],
    demo: {
      before: {
        ja: 'わざと入力を壊して、本番相当の設定と開発用の設定で表示がどう変わるかを見てください。',
        en: 'Break the input on purpose and compare production-like and development settings.',
      },
      after: {
        ja: '何を画面に出し、何をログに残すのが適切かを確認してください。',
        en: 'Check what belongs on screen and what belongs in logs.',
      },
    },
  },
};

export function beginnerEntry(slug: string | undefined): BeginnerEntry | undefined {
  return slug ? BEGINNER_GUIDE[slug] : undefined;
}
