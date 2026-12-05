import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, NoteList, Switch, Verdict } from '../../components/controls';
import { evaluateSessionFixation } from '../../lib/sessionFixation';
import type { Lesson } from '../../types';

function SessionFixationDemo() {
  const [settings, setSettings] = useState({
    regenerateOnLogin: false,
    invalidateOld: false,
    rotateOnPrivilege: false,
    cookieHttpOnly: true,
  });
  const result = evaluateSessionFixation(settings);

  function update(key: keyof typeof settings, value: boolean) {
    setSettings((previous) => ({ ...previous, [key]: value }));
  }

  return (
    <DemoFrame
      title="ログイン前後のセッション ID を追う"
      intro="攻撃者が事前に配布した ID が、ログイン後も使えてしまうかを確認します。ID は架空の値です。"
      footnote="Cookie の設定やセッションストアの操作は模擬です。実際のブラウザの Cookie は変更しません。"
    >
      <div className="demo-grid">
        <div className="panel">
          <Switch
            label="ログイン時に ID を再生成する"
            hint="認証が成功した時点で、新しいセッション ID を発行する。"
            checked={settings.regenerateOnLogin}
            onChange={(value) => update('regenerateOnLogin', value)}
          />
          <Switch
            label="旧 ID をサーバー側で失効させる"
            hint="再生成だけでは、旧 ID が同じセッションを参照し続ける実装があります。"
            checked={settings.invalidateOld}
            onChange={(value) => update('invalidateOld', value)}
          />
          <Switch
            label="権限昇格時にも再生成する"
            hint="一般ユーザーから管理者へ切り替わる場面。"
            checked={settings.rotateOnPrivilege}
            onChange={(value) => update('rotateOnPrivilege', value)}
          />
          <Switch
            label="Cookie に HttpOnly を付ける"
            hint="XSS 経由の読み取りを防ぐ。固定攻撃とは別の守備範囲。"
            checked={settings.cookieHttpOnly}
            onChange={(value) => update('cookieHttpOnly', value)}
          />
        </div>
        <div className="result-box">
          <p className="result-box__label">セッション ID の変化</p>
          <KeyValue
            rows={[
              ['ログイン前', <code key="before">{result.before}</code>],
              ['ログイン後', <code key="after">{result.after}</code>],
              ['再生成', result.rotated ? 'あり' : 'なし'],
              ['旧 ID の失効', result.oldRejected ? 'あり' : 'なし'],
              ['攻撃者の旧 ID が使えるか', result.attackerCanHijack ? '使える' : '使えない'],
            ]}
          />
        </div>
        <Verdict
          tone={result.verdict === 'ok' ? 'ok' : result.verdict === 'warn' ? 'warn' : 'bad'}
          title={result.summary}
        >
          <NoteList label="確認点" items={result.notes} />
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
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

export default lesson;
