import { useMemo, useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { NoteList, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { scanSecrets } from '../../lib/secrets';
import type { Lesson } from '../../types';

const SAMPLE_JA = `// 設定ファイルのつもりで書いたコード
const config = {
  apiKey: 'sk_live_abcdefghijklmnop',
  db: 'postgres://app:hunter2@db.internal:5432/app',
};

fetch('/api/orders', {
  headers: { Authorization: 'Bearer ' + config.apiKey },
});`;

const SAMPLE_EN = `// Code written as if it were a config file
const config = {
  apiKey: 'sk_live_abcdefghijklmnop',
  db: 'postgres://app:hunter2@db.internal:5432/app',
};

fetch('/api/orders', {
  headers: { Authorization: 'Bearer ' + config.apiKey },
});`;

const TEXT_JA = {
  frameTitle: 'コードに残った秘密を、リポジトリの中で探す',
  frameIntro:
    '下のコードを編集すると、秘密情報らしき文字列をその場で検出します。値は架空のサンプルです。',
  inputLabel: '検査するコード',
  hint: '検出は正規表現による簡易チェックです。実際の値はこのページの外へ送信しません。',
  found: (count: number) => `${count} 件の候補`,
  none: '明らかな秘密情報は見つかりませんでした',
  empty: 'コードを貼り付けると検査します',
  severity: { critical: '重大', high: '高', medium: '中' } as Record<string, string>,
  position: (line: number) => `${line} 行目`,
  label: '見つかったもの',
  adviceLabel: 'どう直すか',
  footnote: '検査はブラウザ内だけで完結します。実際のシークレットを入力しないでください（サンプルを使ってください）。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Find secrets left in code, inside the repository',
  frameIntro:
    'Edit the code below and secret-like strings are detected on the spot. The values are fictional samples.',
  inputLabel: 'Code to check',
  hint: 'Detection is a simple pattern check. The values are never sent outside this page.',
  found: (count: number) => `${count} finding${count === 1 ? '' : 's'}`,
  none: 'No obvious secrets found',
  empty: 'Paste code to scan it',
  severity: { critical: 'Critical', high: 'High', medium: 'Medium' } as Record<string, string>,
  position: (line: number) => `line ${line}`,
  label: 'What was found',
  adviceLabel: 'How to fix it',
  footnote: 'Scanning runs entirely in the browser. Do not paste real secrets; use the sample.',
};

function SecretScanDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const [code, setCode] = useState(lang === 'en' ? SAMPLE_EN : SAMPLE_JA);
  const scan = useMemo(() => scanSecrets(code, lang), [code, lang]);
  const worst = scan.findings.some((finding) => finding.severity === 'critical')
    ? 'bad'
    : scan.findings.length > 0
      ? 'warn'
      : 'ok';

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <label className="field" htmlFor="secret-input">
          <span className="field__label">{t.inputLabel}</span>
          <textarea
            id="secret-input"
            className="field__input mono"
            rows={9}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck={false}
          />
          <span className="field__hint">{t.hint}</span>
        </label>
        <Verdict
          tone={worst === 'ok' ? 'ok' : worst === 'warn' ? 'warn' : 'bad'}
          title={scan.findings.length === 0 ? (code.trim() ? t.none : t.empty) : t.found(scan.findings.length)}
        >
          {scan.findings.length > 0 ? (
            <NoteList
              label={t.label}
              items={scan.findings.map(
                (finding) => `${t.severity[finding.severity]} — ${t.position(finding.line)}: ${finding.label}`,
              )}
            />
          ) : null}
          {scan.findings.length > 0 ? (
            <div className="field">
              <span className="field__label">{t.adviceLabel}</span>
              <ul className="note-list">
                {scan.findings.map((finding) => (
                  <li key={`${finding.rule}-${finding.line}`}>{finding.advice}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'secrets-management',
  title: '秘密情報の管理 — コードに残った鍵は、配布物ごと漏れる',
  category: 'appsec',
  summary:
    'API キー・パスワード・秘密鍵をコードや設定に直書きすると、リポジトリ・ビルド成果物・ブラウザ配布物から漏れます。置き場所とローテーションを分けて管理します。',
  tags: ['秘密情報', 'シークレット管理', '環境変数'],
  overview: [
    '秘密情報は「コードの一部」ではなく「コードから参照する外部の値」です。直書きすると、削除したつもりでも Git の履歴・ビルドのキャッシュ・エラーログに残ります。',
    '特にフロントエンドのビルドは、公開接頭辞（VITE_ や NEXT_PUBLIC_）の付いた環境変数をブラウザに配布します。サーバー用の秘密を同じ仕組みで渡すと、誰でも読める JavaScript に載ります。',
    '対策は、秘密の保管場所（シークレットストア）を決め、実行時に注入し、漏洩を前提にローテーションと失効の手順を用意することです。',
  ],
  conditions: [
    'API キー・パスワード・秘密鍵をソースコードや設定ファイルに直接書いている。',
    '公開接頭辞の付いた環境変数に、サーバー専用の秘密を入れている。',
    'サンプル・テスト・ドキュメントに実在のトークンを貼っている。',
    '秘密を含むファイルを .gitignore に入れておらず、履歴にも残っている。',
    '1 つの鍵を複数の環境・複数のサービスで共有している。',
  ],
  impact: [
    'リポジトリを読める人（退職者・外部委託・誤公開）が、そのまま本番の認証情報を入手します。',
    'ビルド成果物やブラウザの JavaScript から、サーバー用の鍵が読まれます。',
    '漏れた鍵で外部サービスを操作され、課金・データ改ざん・踏み台化につながります。',
    '鍵を共有していると、1 か所の漏洩で全環境の失効・再発行が必要になります。',
  ],
  mechanism: {
    caption: '直書きした秘密が、配布物と履歴から漏れる流れ',
    steps: [
      { from: 'user', to: 'client', label: 'アプリを読み込む', detail: 'ブラウザは配信された JavaScript を取得する。' },
      { from: 'client', to: 'network', label: 'ビルド済みコードを受け取る', detail: '公開接頭辞の環境変数は、値が埋め込まれた状態で配られる。' },
      { from: 'network', to: 'attacker', label: 'JavaScript を読む', detail: '開発者ツールでソースを開くと、キーがそのまま見える。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '鍵で API を呼ぶ', detail: '正規の利用者と同じ権限で、外部サービスを操作する。', tone: 'bad' },
      { from: 'server', to: 'network', label: '気づかないまま利用', detail: '正規のキーなので、侵害の検知が遅れる。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'コードを貼って、秘密情報の候補を検出する',
    intro: 'サンプルには API キー・接続文字列・パスワードが含まれています。消すと検出が減ります。',
    Component: SecretScanDemo,
  },
  badCode: {
    title: '秘密をコードに直書きしている',
    lang: 'javascript',
    code: `const config = {
  apiKey: 'sk_live_abcdefghijklmnop',           // 本番のキー
  db: 'postgres://app:hunter2@db.internal/app', // 認証情報入り
};

fetch('/api/orders', { headers: { Authorization: \`Bearer \${config.apiKey}\` } });`,
    note: 'コード・設定・サンプルのどこに書いても、配布物かリポジトリのどちらかから読まれます。',
  },
  goodCode: {
    title: '保管場所から実行時に読み、公開物には載せない',
    lang: 'javascript',
    code: `// サーバー側だけが読む（ブラウザには配らない）
const apiKey = process.env.ORDERS_API_KEY;
if (!apiKey) throw new Error('ORDERS_API_KEY is not set');

fetch(\`\${process.env.ORDERS_API_URL}/orders\`, {
  headers: { Authorization: \`Bearer \${apiKey}\` },
});`,
    note: '値はシークレットストアや実行環境から注入し、コードには参照名だけを残します。漏洩時に備えてローテーション手順も用意します。',
  },
  limits: [
    'この教材の検出は正規表現による簡易チェックで、すべての秘密を網羅しません。専用のスキャナ（gitleaks など）と併用します。',
    '検出できても、履歴・ログ・キャッシュに残った値は消えません。漏洩を前提に、キーの失効と再発行を行います。',
    '環境変数は便利ですが、プロセスの一覧やダンプから読める場合があります。権限の分離と実行環境の保護も必要です。',
    'このページの検査はブラウザ内で完結し、外部へ送信しません。',
  ],
  references: [
    { title: 'Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'CWE-798: Use of Hard-coded Credentials', url: 'https://cwe.mitre.org/data/definitions/798.html', source: 'その他' },
    { title: 'Vite: Env Variables and Modes', url: 'https://vite.dev/guide/env-and-mode', source: 'その他' },
  ],
  related: ['dependency-risk', 'error-information-leak'],
  issue: 59,
  minutes: 9,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'Managing secrets — a key left in code leaks with the bundle',
  summary:
    'Hard-coding API keys, passwords or private keys in code or configuration leaks them through the repository, build output and browser bundles. Keep them outside the code and rotate them.',
  tags: ['Secrets', 'Secrets management', 'Environment variables'],
  overview: [
    'A secret is not part of the code; it is an external value the code reads. Hard-coded values survive in Git history, build caches and error logs even after you delete the line.',
    'Front-end builds ship public-prefixed environment variables (VITE_ or NEXT_PUBLIC_) to the browser. Passing a server-only secret through the same mechanism puts it in JavaScript anyone can read.',
    'Decide where secrets are stored (a secrets manager), inject them at runtime, and prepare rotation and revocation assuming a leak.',
  ],
  conditions: [
    'API keys, passwords or private keys are written directly in source or configuration files.',
    'A public-prefixed environment variable holds a server-only secret.',
    'Real tokens are pasted into samples, tests or documentation.',
    'Files containing secrets are not in .gitignore and remain in history.',
    'One key is shared across environments or services.',
  ],
  impact: [
    'Anyone who can read the repository (former staff, contractors, an accidental public repo) obtains production credentials.',
    'Server-side keys are read from build output or browser JavaScript.',
    'A leaked key lets someone operate external services, causing charges, data changes or abuse as a foothold.',
    'A shared key means one leak forces revocation and reissue everywhere.',
  ],
  mechanism: {
    caption: 'How a hard-coded secret leaks through the bundle and history',
    steps: [
      { from: 'user', to: 'client', label: 'Load the app', detail: 'The browser fetches the delivered JavaScript.' },
      { from: 'client', to: 'network', label: 'Receive built code', detail: 'Public-prefixed environment variables are shipped with their values inlined.' },
      { from: 'network', to: 'attacker', label: 'Read the JavaScript', detail: 'Opening the source in devtools shows the key as it is.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Call the API with the key', detail: 'Act on external services with the same rights as the real app.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'Used without notice', detail: 'It is a valid key, so detection is slow.', tone: 'bad' },
    ],
  },
  demo: {
    Component: SecretScanDemo,
    title: 'Paste code and detect secret-like strings',
    intro: 'The sample contains an API key, a connection string and a password. Removing them reduces the findings.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Hard-coding secrets in code',
    code: `const config = {
  apiKey: 'sk_live_abcdefghijklmnop',           // production key
  db: 'postgres://app:hunter2@db.internal/app', // credentials inside
};

fetch('/api/orders', { headers: { Authorization: \`Bearer \${config.apiKey}\` } });`,
    note: 'Whether it is in code, config or a sample, it is read from either the bundle or the repository.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Read from a store at runtime and keep it out of public bundles',
    code: `// Read on the server only (never shipped to the browser)
const apiKey = process.env.ORDERS_API_KEY;
if (!apiKey) throw new Error('ORDERS_API_KEY is not set');

fetch(\`\${process.env.ORDERS_API_URL}/orders\`, {
  headers: { Authorization: \`Bearer \${apiKey}\` },
});`,
    note: 'Inject the value from a secrets manager or runtime environment and keep only the reference in code. Have a rotation procedure for leaks.',
  },
  limits: [
    'Detection here is a simple pattern check and does not cover every secret. Use it together with a dedicated scanner such as gitleaks.',
    'Finding a secret does not remove copies from history, logs or caches. Assume a leak and revoke and reissue the key.',
    'Environment variables are convenient but can be read from process listings or dumps. Isolate permissions and protect the runtime.',
    'Scanning on this page runs entirely in the browser and sends nothing outside.',
  ],
};

export default ja;
