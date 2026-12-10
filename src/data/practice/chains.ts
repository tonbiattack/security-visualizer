import type { ChainScenario } from '../../lib/practice';

/** 架空の構成だけを使う。実サイトへの通信・攻撃実行は行わない。 */
export const CHAIN_SCENARIOS: ChainScenario[] = [
  {
    id: 'idor-admin',
    title: 'IDOR から管理 API を経て全テナントのデータへ',
    premise:
      '公開 API と管理 API が同じデータベースを共有し、管理 API は「社内からしか来ない」前提で認可を省略している構成。',
    nodes: [
      { id: 'user', label: '利用者', detail: '正規のアカウントを持つ利用者。' },
      { id: 'api', label: '公開 API', detail: '注文やプロフィールを返す。' },
      { id: 'admin', label: '管理 API', detail: '社内ツール向け。認可を省略。' },
      { id: 'db', label: 'データベース', detail: '全テナントのデータを保持。' },
      { id: 'log', label: '監査ログ', detail: '操作の記録。未整備。' },
    ],
    steps: [
      {
        id: 's1',
        from: 'user',
        to: 'api',
        title: '他人の ID を指定して閲覧',
        condition: 'ID が連番で推測でき、認可が画面側の表示制御だけ。',
        impact: '他人の注文・プロフィールを閲覧できる。',
        breaks: [
          { defense: '資源ごとの認可', effect: 'breaks', note: '所有者をサーバー側で確認すれば、この段階で止まる。' },
          { defense: 'WAF', effect: 'reduces', note: '正規の形式の要求なので、検知は難しい。' },
        ],
      },
      {
        id: 's2',
        from: 'api',
        to: 'admin',
        title: '内部 ID と管理 API の存在を知る',
        condition: '応答やエラーに内部 ID・エンドポイント名が含まれる。',
        impact: '次の攻撃対象と識別子が手に入る。',
        breaks: [
          { defense: '応答の最小化', effect: 'breaks', note: '内部 ID を返さなければ連鎖が切れる。' },
          { defense: 'エラー応答の分離', effect: 'breaks', note: '内部情報を出さない。' },
        ],
      },
      {
        id: 's3',
        from: 'admin',
        to: 'db',
        title: '管理 API から全テナントを参照',
        condition: '管理 API が呼び出し元を検証せず、DB への広い権限を持つ。',
        impact: 'テナントを越えてデータを取得できる。',
        breaks: [
          { defense: '管理 API の認可・mTLS', effect: 'breaks', note: '呼び出し元を検証すれば止まる。' },
          { defense: 'ネットワーク分離', effect: 'reduces', note: '到達範囲は狭がるが、同一セグメント内は残る。' },
          { defense: 'DB の最小権限', effect: 'reduces', note: '読める範囲を限定できる。' },
        ],
      },
      {
        id: 's4',
        from: 'db',
        to: 'log',
        title: '操作が記録されず検知が遅れる',
        condition: '監査ログがなく、異常な参照を検知できない。',
        impact: '影響の把握と封じ込めが遅れる。',
        breaks: [
          { defense: '監査ログとアラート', effect: 'breaks', note: '検知は予防ではないが、連鎖の継続を止められる。' },
        ],
      },
    ],
    limits:
      'ID の推測可否、管理 API の認証方式、DB の権限は構成依存である。図は「どこで切れるか」を示す概念図で、実際の侵害可能性を判定するものではない。',
    lessons: ['session-idor', 'defense-in-depth', 'error-information-leak'],
  },
  {
    id: 'ssrf-metadata',
    title: 'SSRF からクラウドの資格情報を経てストレージへ',
    premise:
      '画像取得のために外部 URL を受け取る API が、許可リストなしで任意の URL へ接続できる構成。IMDSv1 が有効。',
    nodes: [
      { id: 'api', label: '画像取得 API', detail: 'URL を受け取りサーバー側で取得。' },
      { id: 'imds', label: 'メタデータ', detail: '169.254.169.254。資格情報を返す。' },
      { id: 'role', label: 'IAM ロール', detail: 'ストレージへの広い権限。' },
      { id: 'storage', label: 'オブジェクトストレージ', detail: '顧客データを保存。' },
    ],
    steps: [
      {
        id: 's1',
        from: 'api',
        to: 'imds',
        title: '内部アドレスを URL に指定',
        condition: '接続先の検証がなく、リダイレクトや名前解決の変更も追従する。',
        impact: 'メタデータサービスへ到達し、一時資格情報を得る。',
        breaks: [
          { defense: '接続先の許可リスト', effect: 'breaks', note: '許可したホスト以外を拒否すれば止まる。' },
          { defense: 'IMDSv2 の必須化', effect: 'breaks', note: 'トークン取得を要求し、SSRF 単体では読めなくする。' },
          { defense: 'egress 制限', effect: 'reduces', note: '到達先を絞る。設定のずれに注意。' },
        ],
      },
      {
        id: 's2',
        from: 'imds',
        to: 'role',
        title: '資格情報からロールの権限を利用',
        condition: '取得した資格情報が広い権限を持ち、利用条件の制約がない。',
        impact: 'ストレージ操作の権限を得る。',
        breaks: [
          { defense: '最小権限のロール', effect: 'reduces', note: '読める範囲を限定する。' },
          { defense: '条件付きアクセス', effect: 'reduces', note: '送信元や時刻の条件で悪用を狭める。' },
        ],
      },
      {
        id: 's3',
        from: 'role',
        to: 'storage',
        title: '顧客データの読み出し',
        condition: 'ロールに読み取り権限があり、アクセスログの監視がない。',
        impact: '保存データが持ち出される。',
        breaks: [
          { defense: '監視・アラート', effect: 'reduces', note: '検知は予防ではないが、拡大を早く止められる。' },
          { defense: '暗号化と鍵分離', effect: 'reduces', note: '単独では読み出しを止めないが、影響を限定できる。' },
        ],
      },
    ],
    limits:
      'クラウドのメタデータ仕様やロール設計は環境依存である。IMDSv2 の挙動や egress の実装は、利用する基盤の資料で確認する必要がある。',
    lessons: ['ssrf', 'defense-in-depth'],
  },
  {
    id: 'xss-session',
    title: 'XSS からセッションを窃取し、管理操作へ',
    premise:
      'ユーザー入力が HTML にそのまま挿入され、セッション Cookie に HttpOnly がなく、CSP もない構成。',
    nodes: [
      { id: 'attacker', label: '攻撃者のページ', detail: '細工したリンクや投稿。' },
      { id: 'app', label: 'アプリ', detail: '入力をそのまま HTML に挿入。' },
      { id: 'browser', label: '利用者のブラウザ', detail: 'セッション Cookie を持つ。' },
      { id: 'admin', label: '管理画面', detail: '同じセッションで操作。' },
    ],
    steps: [
      {
        id: 's1',
        from: 'attacker',
        to: 'app',
        title: 'スクリプトを含む入力を送る',
        condition: '出力時のエスケープがなく、危険な挿入 API を使っている。',
        impact: '他の利用者のブラウザでスクリプトが動く。',
        breaks: [
          { defense: '文脈別のエスケープ', effect: 'breaks', note: '出力時に無害化すれば動かない。' },
          { defense: 'CSP', effect: 'reduces', note: 'インライン実行を制限できるが、設定次第で迂回される。' },
        ],
      },
      {
        id: 's2',
        from: 'app',
        to: 'browser',
        title: 'セッション値を読み出す',
        condition: 'Cookie に HttpOnly がない。',
        impact: 'セッション ID が攻撃者へ渡る。',
        breaks: [{ defense: 'HttpOnly', effect: 'breaks', note: 'JavaScript から読めなくする。' }],
      },
      {
        id: 's3',
        from: 'browser',
        to: 'admin',
        title: '盗んだセッションで管理操作',
        condition: 'セッションが管理者にも共通で、操作の再認証がない。',
        impact: '管理操作が実行される。',
        breaks: [
          { defense: '操作時の再認証', effect: 'breaks', note: '重要な操作で再確認すれば止まる。' },
          { defense: 'セッションの失効・監視', effect: 'reduces', note: '検知と遮断を早める。' },
        ],
      },
    ],
    limits:
      'CSP の有効性はポリシーとブラウザ実装に依存する。この図は攻撃の連鎖と防御点の関係を示すもので、実行可能な攻撃コードは含まない。',
    lessons: ['xss', 'cookie-attributes', 'csp-clickjacking'],
  },
];

export const CHAIN_MAP = new Map(CHAIN_SCENARIOS.map((scenario) => [scenario.id, scenario]));
