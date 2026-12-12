import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, NoteList, Switch, Verdict } from '../../components/controls';
import { evaluateSessionFixation } from '../../lib/sessionFixation';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

const DEMO_JA = {
  frameTitle: 'ログイン前後のセッション ID を追う',
  frameIntro: '攻撃者が事前に配布した ID が、ログイン後も使えてしまうかを確認します。ID は架空の値です。',
  footnote: 'Cookie の設定やセッションストアの操作は模擬です。実際のブラウザの Cookie は変更しません。',
  regenerate: 'ログイン時に ID を再生成する',
  regenerateHint: '認証が成功した時点で、新しいセッション ID を発行する。',
  invalidate: '旧 ID をサーバー側で失効させる',
  invalidateHint: '再生成だけでは、旧 ID が同じセッションを参照し続ける実装があります。',
  rotatePrivilege: '権限昇格時にも再生成する',
  rotatePrivilegeHint: '一般ユーザーから管理者へ切り替わる場面。',
  httpOnly: 'Cookie に HttpOnly を付ける',
  httpOnlyHint: 'XSS 経由の読み取りを防ぐ。固定攻撃とは別の守備範囲。',
  resultLabel: 'セッション ID の変化',
  before: 'ログイン前',
  after: 'ログイン後',
  rotated: '再生成',
  oldRejected: '旧 ID の失効',
  hijack: '攻撃者の旧 ID が使えるか',
  yes: 'あり',
  no: 'なし',
  canHijack: '使える',
  cannotHijack: '使えない',
  notesLabel: '確認点',
};

const DEMO_EN: typeof DEMO_JA = {
  frameTitle: 'Follow the session ID before and after login',
  frameIntro:
    'Check whether an ID the attacker planted beforehand still works after login. All IDs are fictional.',
  footnote: 'Cookie settings and session-store operations are simulated. Real browser cookies are never changed.',
  regenerate: 'Regenerate the ID at login',
  regenerateHint: 'Issue a new session ID once authentication succeeds.',
  invalidate: 'Invalidate the old ID on the server',
  invalidateHint: 'Some implementations regenerate the ID but leave the old one pointing at the same session.',
  rotatePrivilege: 'Regenerate when privileges change',
  rotatePrivilegeHint: 'For example, when a regular user becomes an administrator.',
  httpOnly: 'Set HttpOnly on the cookie',
  httpOnlyHint: 'Blocks reading through XSS. A different concern from fixation.',
  resultLabel: 'Session ID changes',
  before: 'Before login',
  after: 'After login',
  rotated: 'Regenerated',
  oldRejected: 'Old ID rejected',
  hijack: 'Can the attacker use the old ID',
  yes: 'Yes',
  no: 'No',
  canHijack: 'Yes',
  cannotHijack: 'No',
  notesLabel: 'What to check',
};

function SessionFixationDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? DEMO_EN : DEMO_JA;
  const [settings, setSettings] = useState({
    regenerateOnLogin: false,
    invalidateOld: false,
    rotateOnPrivilege: false,
    cookieHttpOnly: true,
  });
  const result = evaluateSessionFixation(settings, lang);

  function update(key: keyof typeof settings, value: boolean) {
    setSettings((previous) => ({ ...previous, [key]: value }));
  }

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <div className="panel">
          <Switch
            label={t.regenerate}
            hint={t.regenerateHint}
            checked={settings.regenerateOnLogin}
            onChange={(value) => update('regenerateOnLogin', value)}
          />
          <Switch
            label={t.invalidate}
            hint={t.invalidateHint}
            checked={settings.invalidateOld}
            onChange={(value) => update('invalidateOld', value)}
          />
          <Switch
            label={t.rotatePrivilege}
            hint={t.rotatePrivilegeHint}
            checked={settings.rotateOnPrivilege}
            onChange={(value) => update('rotateOnPrivilege', value)}
          />
          <Switch
            label={t.httpOnly}
            hint={t.httpOnlyHint}
            checked={settings.cookieHttpOnly}
            onChange={(value) => update('cookieHttpOnly', value)}
          />
        </div>
        <div className="result-box">
          <p className="result-box__label">{t.resultLabel}</p>
          <KeyValue
            rows={[
              [t.before, <code key="before">{result.before}</code>],
              [t.after, <code key="after">{result.after}</code>],
              [t.rotated, result.rotated ? t.yes : t.no],
              [t.oldRejected, result.oldRejected ? t.yes : t.no],
              [t.hijack, result.attackerCanHijack ? t.canHijack : t.cannotHijack],
            ]}
          />
        </div>
        <Verdict
          tone={result.verdict === 'ok' ? 'ok' : result.verdict === 'warn' ? 'warn' : 'bad'}
          title={result.summary}
        >
          <NoteList label={t.notesLabel} items={result.notes} />
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'session-fixation',
  title: 'セッション固定 — 配られた ID のままログインされる',
  category: 'auth',
  summary:
    'ログイン前後でセッション ID を変えないと、攻撃者が事前に配布した ID をそのまま乗っ取られます。',
  tags: ['セッション管理', 'Cookie', '認証', 'CWE-384'],
  overview: [
    'セッション固定は、攻撃者が自分の知っているセッション ID を利用者に使わせ、その利用者がログインした後に同じ ID でなりすます攻撃です。',
    '攻撃者はまず、自分のセッションで得た ID を利用者に踏ませます（URL パラメータ、Cookie の上書き、サブドメインからの発行など）。利用者がそのままログインすると、サーバー上では「攻撃者の知る ID」が認証済みになります。',
    '対策の中心は、認証が成功した時点で新しいセッション ID を発行し、旧 ID を失効させることです。',
  ],
  conditions: [
    'ログイン前後でセッション ID が変わらない、または再生成しても旧 ID が有効なまま。',
    'セッション ID を URL パラメータやリクエストボディから受け入れている。',
    'サブドメインなど、別の経路から Cookie を設定できる（Cookie の Domain が広い）。',
    'ログイン後に権限が変わる場面（一般→管理者）で ID を再生成していない。',
    'セッション ID が推測可能、または固定された値を使い回している。',
  ],
  impact: [
    '攻撃者は正規のパスワードを知らなくても、利用者として操作できます。',
    '権限の高い利用者を狙えば、管理操作やデータの閲覧につながります。',
    '利用者は「ログインしただけ」の認識で、侵害に気付きにくい。',
    'セッションの失効漏れがあると、ログアウト後も同じ ID が使えることがあります。',
  ],
  mechanism: {
    caption: '攻撃者が配布した ID が、ログインを経て認証済みになる流れ',
    steps: [
      { from: 'attacker', to: 'server', label: '自分のセッションを作る', detail: 'ID を受け取り、まだ認証はしていない。' },
      { from: 'attacker', to: 'user', label: 'ID を利用者に踏ませる', detail: 'リンクや埋め込みページ経由で、同じ ID を使わせる。', tone: 'bad' },
      { from: 'user', to: 'client', label: 'その ID でアプリを開く', detail: '利用者は ID がすり替わっていることに気付かない。' },
      { from: 'client', to: 'server', label: 'ID を保持したままログイン', detail: 'サーバーは ID を再生成しない。', tone: 'bad' },
      { from: 'server', to: 'server', label: '同じ ID が認証済みになる', detail: '攻撃者の知る ID に、利用者の権限が結び付く。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '同じ ID でアクセス', detail: 'パスワードなしで利用者として操作できる。', tone: 'bad' },
    ],
  },
  demo: {
    title: '再生成・失効・権限昇格時の扱いを切り替える',
    intro: '4つの設定を変えて、攻撃者の旧 ID が使えるかどうかを確認します。',
    Component: SessionFixationDemo,
  },
  badCode: {
    title: 'ログインしても ID を変えていない',
    lang: 'javascript',
    code: `app.post('/login', async (req, res) => {
  const user = await verify(req.body.email, req.body.password);
  if (!user) return res.status(401).end();

  // 既存のセッション ID をそのまま使い続ける
  req.session.userId = user.id;
  res.redirect('/dashboard');
});`,
    note: 'ログイン前に攻撃者が知り得た ID が、そのまま認証済みの ID になります。',
  },
  goodCode: {
    title: '認証成功時に ID を再生成し、旧 ID を失効させる',
    lang: 'javascript',
    code: `app.post('/login', async (req, res) => {
  const user = await verify(req.body.email, req.body.password);
  if (!user) return res.status(401).end();

  req.session.regenerate((error) => {
    if (error) return res.status(500).end();
    req.session.userId = user.id;
    req.session.save(() => res.redirect('/dashboard'));
  });
});`,
    note: '`regenerate` は新しい ID を発行し、旧セッションを破棄します。権限昇格時にも同じ処理を行います。',
  },
  limits: [
    'セッション ID の再生成は、サーバー側のストアが旧 ID を破棄して初めて意味を持ちます。再生成だけの実装は不十分です。',
    'Cookie の Domain が広いと、サブドメインから ID を上書きできます。`__Host-` プレフィックスの利用も検討します。',
    'XSS が成立すると、HttpOnly でもリクエスト送信は可能です。セッション管理だけで XSS は防げません。',
    'この教材は ID の変化を模擬表示するもので、実際の Cookie やセッションストアは操作しません。',
  ],
  references: [
    { title: 'Session Fixation', url: 'https://owasp.org/www-community/attacks/Session_fixation', source: 'OWASP' },
    { title: 'CWE-384: Session Fixation', url: 'https://cwe.mitre.org/data/definitions/384.html', source: 'その他' },
    { title: 'Session Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['cookie-attributes', 'session-idor'],
  issue: 19,
  minutes: 10,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'Session fixation — logging in with an ID someone else handed you',
  summary:
    'If the session ID does not change at login, an ID an attacker planted beforehand is taken over as it is.',
  tags: ['Session management', 'Cookies', 'Authentication', 'CWE-384'],
  overview: [
    'In session fixation, an attacker makes the user use a session ID the attacker already knows, and after the user logs in, the attacker impersonates them with that same ID.',
    'The attacker first gets the user to pick up an ID from the attacker session (through a URL parameter, a cookie overwrite, a cookie issued from a subdomain, and so on). If the user logs in with it, the server now has "an authenticated ID the attacker knows".',
    'The core fix is to issue a new session ID when authentication succeeds and invalidate the old one.',
  ],
  conditions: [
    'The session ID does not change at login, or the old ID remains valid even after regeneration.',
    'The session ID is accepted from a URL parameter or the request body.',
    'A cookie can be set through another path such as a subdomain (the cookie Domain is broad).',
    'The ID is not regenerated when privileges change after login (user to administrator).',
    'Session IDs are predictable, or a fixed value is reused.',
  ],
  impact: [
    'The attacker can act as the user without knowing the real password.',
    'Targeting a privileged user can lead to administrative actions and data access.',
    'The user believes they only logged in, so compromise is hard to notice.',
    'If sessions are not invalidated, the same ID can still be used after logout.',
  ],
  mechanism: {
    caption: 'How an ID the attacker planted becomes authenticated',
    steps: [
      { from: 'attacker', to: 'server', label: 'Create a session', detail: 'Receive an ID; not authenticated yet.' },
      { from: 'attacker', to: 'user', label: 'Make the user use the ID', detail: 'Through a link or embedded page, force the same ID.', tone: 'bad' },
      { from: 'user', to: 'client', label: 'Open the app with that ID', detail: 'The user does not notice the ID was swapped.' },
      { from: 'client', to: 'server', label: 'Log in keeping the ID', detail: 'The server does not regenerate the ID.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'The same ID becomes authenticated', detail: 'The user authority is bound to the ID the attacker knows.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Access with the same ID', detail: 'Act as the user without the password.', tone: 'bad' },
    ],
  },
  demo: {
    Component: SessionFixationDemo,
    title: 'Switch regeneration, invalidation and privilege handling',
    intro: 'Change the four settings and see whether the attacker old ID still works.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Logging in without changing the ID',
    code: `app.post('/login', async (req, res) => {
  const user = await verify(req.body.email, req.body.password);
  if (!user) return res.status(401).end();

  // keep using the existing session ID
  req.session.userId = user.id;
  res.redirect('/dashboard');
});`,
    note: 'An ID the attacker could learn before login becomes the authenticated ID as it is.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Regenerate the ID on success and invalidate the old one',
    code: `app.post('/login', async (req, res) => {
  const user = await verify(req.body.email, req.body.password);
  if (!user) return res.status(401).end();

  req.session.regenerate((error) => {
    if (error) return res.status(500).end();
    req.session.userId = user.id;
    req.session.save(() => res.redirect('/dashboard'));
  });
});`,
    note: '`regenerate` issues a new ID and destroys the old session. Do the same when privileges change.',
  },
  limits: [
    'Regenerating the ID only helps if the server-side store discards the old ID. Regeneration alone is not enough.',
    'A broad cookie Domain lets subdomains overwrite the ID. Consider the `__Host-` prefix.',
    'If XSS succeeds, requests can still be sent even with HttpOnly. Session management alone does not stop XSS.',
    'This lesson simulates ID changes; it never touches real cookies or session stores.',
  ],
};

export default ja;
