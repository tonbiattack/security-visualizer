import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Verdict } from '../../components/controls';
import {
  evaluateRedirect,
  REDIRECT_EXAMPLES,
  type RedirectValidation,
} from '../../lib/openRedirect';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

const VALIDATIONS_JA: { value: RedirectValidation; label: string; detail: string }[] = [
  { value: 'none', label: '検証なし', detail: 'そのまま Location へ' },
  { value: 'startsWith-slash', label: '先頭 / のみ', detail: 'よくある誤った対策' },
  { value: 'allowlist', label: '固定の許可リスト', detail: 'パスを列挙' },
  { value: 'parsed', label: 'URL 解析', detail: '同一オリジン確認' },
];

const VALIDATIONS_EN: { value: RedirectValidation; label: string; detail: string }[] = [
  { value: 'none', label: 'No validation', detail: 'Straight into Location' },
  { value: 'startsWith-slash', label: 'Leading / only', detail: 'A common wrong fix' },
  { value: 'allowlist', label: 'Fixed allowlist', detail: 'Enumerate the paths' },
  { value: 'parsed', label: 'Parse the URL', detail: 'Check the origin' },
];

const DEMO_JA = {
  frameTitle: '遷移先の検証方法を比べる',
  frameIntro:
    'ログイン後の戻り先を指定する場面を例に、検証の強さで外部サイトへ飛ばされるかが変わります。',
  footnote: '実際のリダイレクトは行いません。遷移先は文字列として表示するだけです。',
  targetLabel: '戻り先（next パラメータ）',
  targetHint: '`//` や `@`、`javascript:` を含めて試せます。',
  targetAria: '戻り先',
  examplesAria: '入力例',
  validationLabel: '検証の方法',
  blocked: 'リダイレクトしない',
  stays: 'アプリ内の画面に留まります。',
  moves: 'ブラウザは Location ヘッダーの指す先へ遷移します。',
  input: '入力',
  destination: '遷移先',
  rejected: '拒否',
  yes: 'する',
  no: 'しない',
  okTitle: '外部への遷移を拒否しました',
  badTitle: '外部サイトへ遷移します',
};

const DEMO_EN: typeof DEMO_JA = {
  frameTitle: 'Compare ways to validate the destination',
  frameIntro:
    'Using a post-login return URL as an example, the strength of validation decides whether users are sent to another site.',
  footnote: 'No real redirect happens. The destination is only displayed as a string.',
  targetLabel: 'Return URL (next parameter)',
  targetHint: 'Try values containing `//`, `@` or `javascript:`.',
  targetAria: 'Return URL',
  examplesAria: 'Example inputs',
  validationLabel: 'Validation method',
  blocked: 'No redirect',
  stays: 'The user stays on an in-app screen.',
  moves: 'The browser navigates to whatever the Location header points at.',
  input: 'Input',
  destination: 'Destination',
  rejected: 'Rejected',
  yes: 'Yes',
  no: 'No',
  okTitle: 'The external redirect was rejected',
  badTitle: 'The user is sent to another site',
};

function OpenRedirectDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? DEMO_EN : DEMO_JA;
  const validations = lang === 'en' ? VALIDATIONS_EN : VALIDATIONS_JA;
  const [validation, setValidation] = useState<RedirectValidation>('none');
  const [target, setTarget] = useState('//evil.example/phish');
  const result = evaluateRedirect(target, validation, lang);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <Field id="redirect-target" label={t.targetLabel} hint={t.targetHint}>
          <input
            className="mono"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            aria-label={t.targetAria}
          />
        </Field>
        <div className="chips" aria-label={t.examplesAria}>
          {REDIRECT_EXAMPLES.map((example) => (
            <button
              key={example.value}
              type="button"
              className={`chip${target === example.value ? ' is-active' : ''}`}
              onClick={() => setTarget(example.value)}
            >
              {lang === 'en' ? example.labelEn : example.label}
            </button>
          ))}
        </div>
        <Segmented
          label={t.validationLabel}
          value={validation}
          options={validations}
          onChange={(value) => setValidation(value as RedirectValidation)}
        />
        <div className="browser">
          <div className="browser__bar">
            <span className="browser__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="browser__url">{result.blocked ? t.blocked : result.destination}</span>
          </div>
          <div className="browser__page">
            <p className="muted">{result.blocked ? t.stays : t.moves}</p>
          </div>
        </div>
        <div className="result-box">
          <KeyValue
            rows={[
              [t.input, <code key="target">{result.target}</code>],
              [t.destination, <code key="dest">{result.destination}</code>],
              [t.rejected, result.blocked ? t.yes : t.no],
            ]}
          />
        </div>
        <Verdict tone={result.blocked ? 'ok' : 'bad'} title={result.blocked ? t.okTitle : t.badTitle}>
          <p>{result.explanation}</p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'open-redirect',
  title: 'オープンリダイレクト — 戻り先が外部サイトになる',
  category: 'appsec',
  summary:
    'ログイン後の戻り先をリクエストから受け取ると、`//evil.example` などで外部サイトへ飛ばされます。',
  tags: ['リダイレクト', 'URL 検証', 'フィッシング', 'CWE-601'],
  overview: [
    'オープンリダイレクトは、アプリが遷移先を外部から指定できる状態です。ログイン後の戻り先、言語切替、外部リンクのリダイレクトなどで発生します。',
    '一見すると「飛ばされるだけ」ですが、正規ドメインの URL から始まるため、フィッシングの信頼を借ります。OAuth のリダイレクト URI と組み合わせると、認可コードを外部へ渡す経路にもなります。',
    '対策は、遷移先を「アプリ内の固定パス」に限定することです。文字列の先頭確認だけでは、`//host` や `/\\host` で回避されます。',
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
    { title: 'Unvalidated Redirects and Forwards', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'CWE-601: URL Redirection to Untrusted Site', url: 'https://cwe.mitre.org/data/definitions/601.html', source: 'その他' },
    { title: 'Open Redirect', url: 'https://portswigger.net/kb/issues/00500100_open-redirection-reflected', source: 'その他' },
  ],
  related: ['oauth-pkce', 'xss'],
  issue: 20,
  minutes: 10,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'Open redirect — when the return URL points at another site',
  summary:
    'If the post-login return URL comes from the request, a value such as `//evil.example` sends users to another site.',
  tags: ['Redirects', 'URL validation', 'Phishing', 'CWE-601'],
  overview: [
    'An open redirect exists when the app lets the request choose the destination. It shows up in post-login return URLs, language switching and external link redirects.',
    'At first glance it only "sends users elsewhere", but the URL starts with the legitimate domain, so it borrows the trust of phishing. Combined with an OAuth redirect URI, it can also pass authorization codes to an attacker.',
    'The fix is to limit the destination to fixed in-app paths. Checking only the first character is bypassed by `//host` and `/\\host`.',
  ],
  conditions: [
    'A URL taken from the query string or form is passed straight to the `Location` header or `window.location`.',
    'Only "starts with `/`" is checked (`//evil.example` starts with `/`).',
    'There is no allowlist, so any host is accepted.',
    'URL parsing is hand-written string work that ignores user information (`user@host`) and backslashes.',
    'External domains are accepted dynamically as OAuth or SSO return URLs.',
  ],
  impact: [
    'Users are sent from the legitimate domain to a fake site that asks for credentials.',
    'OAuth authorization codes are delivered to the attacker server, and the account is taken over.',
    'The link spreads through email and chat, abusing trust inside the organization.',
    'Combined with short URLs or QR codes, the destination becomes harder to check.',
  ],
  mechanism: {
    caption: 'How the next parameter becomes a redirect to another site',
    steps: [
      { from: 'attacker', to: 'user', label: 'Send a link on the real domain', detail: 'A URL such as `https://app.example/login?next=//evil.example`.' },
      { from: 'user', to: 'client', label: 'Open the link', detail: 'The domain is legitimate, so it looks less suspicious.' },
      { from: 'user', to: 'server', label: 'Log in', detail: 'Authentication happens on the real screen.' },
      { from: 'server', to: 'client', label: 'next straight into Location', detail: '`//evil.example` is a protocol-relative URL pointing outside.', tone: 'bad' },
      { from: 'client', to: 'attacker', label: 'Land on the fake site', detail: 'It claims the session expired and asks for credentials again.', tone: 'bad' },
      { from: 'attacker', to: 'user', label: 'Steal the credentials', detail: 'The user types them into a screen hard to tell from the real one.', tone: 'bad' },
    ],
  },
  demo: {
    Component: OpenRedirectDemo,
    title: 'Compare whether each validation lets the redirect leave the site',
    intro: 'Switch between no validation, a leading `/` check, a fixed list and URL parsing.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Setting next straight into Location',
    code: `app.get('/login', (req, res) => {
  const next = req.query.next; // e.g. "//evil.example/phish"
  res.redirect(next); // also redirects to other sites
});`,
    note: '`//host` is a protocol-relative URL pointing at another host. Starting with `/` does not make it safe.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Allow only fixed in-app paths',
    code: `const ALLOWED = new Set(['/settings', '/dashboard', '/help']);

app.get('/login', (req, res) => {
  const next = String(req.query.next ?? '/dashboard');
  const destination = ALLOWED.has(next) ? next : '/dashboard';
  res.redirect(destination);
});`,
    note: 'Compare the value itself against the allowlist. When parsing as a URL, still require the same origin, https and no user information.',
  },
  limits: [
    'Legitimate destinations not in the allowlist (such as bookmarks) are lost. Balance this with UX.',
    'Do not allow `javascript:` or `data:` either. Restrict the destination scheme.',
    'OAuth redirect URIs must match exactly against pre-registered URLs (avoid partial matches).',
    'This lesson simulates the redirect; it never navigates to another site.',
  ],
};

export default ja;
