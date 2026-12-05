import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Verdict } from '../../components/controls';
import {
  evaluateRedirect,
  REDIRECT_EXAMPLES,
  type RedirectValidation,
} from '../../lib/openRedirect';
import type { Lesson } from '../../types';

const VALIDATIONS: { value: RedirectValidation; label: string; detail: string }[] = [
  { value: 'none', label: '検証なし', detail: 'そのまま Location へ' },
  { value: 'startsWith-slash', label: '先頭 / のみ', detail: 'よくある誤った対策' },
  { value: 'allowlist', label: '固定の許可リスト', detail: 'パスを列挙' },
  { value: 'parsed', label: 'URL 解析', detail: '同一オリジン確認' },
];

function OpenRedirectDemo() {
  const [validation, setValidation] = useState<RedirectValidation>('none');
  const [target, setTarget] = useState('//evil.example/phish');
  const result = evaluateRedirect(target, validation);

  return (
    <DemoFrame
      title="遷移先の検証方法を比べる"
      intro="ログイン後の戻り先を指定する場面を例に、検証の強さで外部サイトへ飛ばされるかが変わります。"
      footnote="実際のリダイレクトは行いません。遷移先は文字列として表示するだけです。"
    >
      <div className="demo-grid">
        <Field id="redirect-target" label="戻り先（next パラメータ）" hint="`//` や `@`、`javascript:` を含めて試せます。">
          <input
            className="mono"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            aria-label="戻り先"
          />
        </Field>
        <div className="chips" aria-label="入力例">
          {REDIRECT_EXAMPLES.map((example) => (
            <button
              key={example.value}
              type="button"
              className={`chip${target === example.value ? ' is-active' : ''}`}
              onClick={() => setTarget(example.value)}
            >
              {example.label}
            </button>
          ))}
        </div>
        <Segmented
          label="検証の方法"
          value={validation}
          options={VALIDATIONS}
          onChange={(value) => setValidation(value as RedirectValidation)}
        />
        <div className="browser">
          <div className="browser__bar">
            <span className="browser__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="browser__url">{result.blocked ? 'リダイレクトしない' : result.destination}</span>
          </div>
          <div className="browser__page">
            <p className="muted">
              {result.blocked
                ? 'アプリ内の画面に留まります。'
                : 'ブラウザは Location ヘッダーの指す先へ遷移します。'}
            </p>
          </div>
        </div>
        <div className="result-box">
          <KeyValue
            rows={[
              ['入力', <code key="target">{result.target}</code>],
              ['遷移先', <code key="dest">{result.destination}</code>],
              ['拒否', result.blocked ? 'する' : 'しない'],
            ]}
          />
        </div>
        <Verdict tone={result.blocked ? 'ok' : 'bad'} title={result.blocked ? '外部への遷移を拒否しました' : '外部サイトへ遷移します'}>
          <p>{result.explanation}</p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'open-redirect',
  title: 'オープンリダイレクト — 戻り先が外部サイトになる',
  category: 'appsec',
  summary:
    'ログイン後の戻り先をリクエストから受け取ると、`//evil.example` などで外部サイトへ飛ばされます。',
  tags: ['リダイレクト', 'URL 検証', 'フィッシング', 'CWE-601'],
  overview: [
    'オープンリダイレクトは、アプリが遷移先を外部から指定できる状態です。ログイン後の戻り先、言語切替、外部リンクのリダイレクトなどで発生します。',
    '一見すると「飛ばされるだけ」ですが、正規ドメインの URL から始まるため、フィッシングの信頼を借ります。OAuth のリダイレクト URI と組み合わせると、認可コードを外部へ渡す経路にもなります。',
    '対策は、遷移先を「アプリ内の固定パス」に限定することです。文字列の先頭確認だけでは、`//host` や `/\host` で回避されます。',
  ],
  conditions: [
    'クエリやフォームから受け取った URL を、そのまま `Location` ヘッダーや `window.location` に渡している。',
    '`/` で始まるかどうかだけを確認している（`//evil.example` は先頭が `/`）。',
    '許可リストが無く、任意のホストを受け付ける。',
    'URL の解析を自前の文字列操作で行い、ユーザー情報（`user@host`）やバックスラッシュを考慮していない。',
    'OAuth や SSO の戻り先として、外部ドメインを動的に受け入れている。',
  ],
  impact: [
    '正規ドメインから外部の偽サイトへ飛ばされ、認証情報の入力を促されます。',
    'OAuth の認可コードが攻撃者のサーバーへ渡り、アカウントが乗っ取られます。',
    'メールやチャットのリンクとして拡散され、組織内の信頼を悪用した攻撃になります。',
    '短縮 URL や QR コードと組み合わせると、遷移先の確認が難しくなります。',
  ],
  mechanism: {
    caption: 'next パラメータが、外部サイトへの遷移として使われる流れ',
    steps: [
      { from: 'attacker', to: 'user', label: '正規ドメインのリンクを送る', detail: '`https://app.example/login?next=//evil.example` のような URL。' },
      { from: 'user', to: 'client', label: 'リンクを開く', detail: 'ドメインは正規のため、怪しさに気付きにくい。' },
      { from: 'user', to: 'server', label: 'ログインする', detail: '正規の画面で認証を済ませる。' },
      { from: 'server', to: 'client', label: 'next をそのまま Location に', detail: '`//evil.example` はプロトコル相対 URL として外部を指す。', tone: 'bad' },
      { from: 'client', to: 'attacker', label: '偽サイトへ遷移', detail: '「セッションが切れました」などと再入力を促す。', tone: 'bad' },
      { from: 'attacker', to: 'user', label: '認証情報を窃取', detail: '正規サイトと見分けが付きにくい画面で入力させる。', tone: 'bad' },
    ],
  },
  demo: {
    title: '検証方法ごとに、外部へ飛ぶかを比べる',
    intro: '「検証なし」「先頭が / か」「固定リスト」「URL 解析」の4通りを切り替えます。',
    Component: OpenRedirectDemo,
  },
  badCode: {
    title: 'next をそのまま Location に設定している',
    lang: 'javascript',
    code: `app.get('/login', (req, res) => {
  const next = req.query.next; // 例: "//evil.example/phish"
  res.redirect(next); // 外部サイトへも遷移してしまう
});`,
    note: '`//host` はプロトコル相対 URL で、別ホストを指します。`/` で始まるから安全、とは言えません。',
  },
  goodCode: {
    title: 'アプリ内の固定パスだけを許可する',
    lang: 'javascript',
    code: `const ALLOWED = new Set(['/settings', '/dashboard', '/help']);

app.get('/login', (req, res) => {
  const next = String(req.query.next ?? '/dashboard');
  const destination = ALLOWED.has(next) ? next : '/dashboard';
  res.redirect(destination);
});`,
    note: '値そのものを許可リストと照合します。URL として解析する場合も、同一オリジン・https・ユーザー情報なしを確認します。',
  },
  limits: [
    '許可リストに無い正当な戻り先（ブックマークなど）は失われます。UX とのバランスが必要です。',
    '`javascript:` や `data:` を許可しないことも重要です。遷移先のスキームを制限します。',
    'OAuth のリダイレクト URI は、事前登録した完全一致の URL だけを許可します（部分一致は避ける）。',
    'この教材は遷移を模擬表示するもので、実際に外部サイトへは移動しません。',
  ],
  references: [
    { title: 'Unvalidated Redirects and Forwards', url: 'https://owasp.org/www-community/vulnerabilities/Unvalidated_Redirects_and_Forwards', source: 'OWASP' },
    { title: 'CWE-601: URL Redirection to Untrusted Site', url: 'https://cwe.mitre.org/data/definitions/601.html', source: 'その他' },
    { title: 'Open Redirect', url: 'https://portswigger.net/kb/issues/00500100_open-redirection-reflected', source: 'その他' },
  ],
  related: ['oauth-pkce', 'xss'],
  issue: 20,
  minutes: 10,
};

export default lesson;

