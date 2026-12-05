import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import type { Lesson } from '../../types';

type AttackId = 'xss' | 'sqli' | 'traversal' | 'command';

const ATTACKS: { id: AttackId; label: string; input: string; fixedByApp: string; wafSignature: string }[] = [
  {
    id: 'xss',
    label: 'XSS',
    input: '<img src=x onerror=alert(1)>',
    fixedByApp: '出力時のエスケープ',
    wafSignature: '`<script` や `onerror=` のパターン',
  },
  {
    id: 'sqli',
    label: 'SQLi',
    input: "' OR 1=1 --",
    fixedByApp: 'プレースホルダ',
    wafSignature: '`UNION SELECT` や `OR 1=1` のパターン',
  },
  {
    id: 'traversal',
    label: 'トラバーサル',
    input: '../../../etc/passwd',
    fixedByApp: '解決後のパス確認',
    wafSignature: '`../` の繰り返し',
  },
  {
    id: 'command',
    label: 'コマンド注入',
    input: 'photo.png; id',
    fixedByApp: '引数配列 + 許可リスト',
    wafSignature: '`;` `|` `$(` のパターン',
  },
];

function WafDemo() {
  const [attackId, setAttackId] = useState<AttackId>('sqli');
  const [appFixed, setAppFixed] = useState(false);
  const [wafOn, setWafOn] = useState(true);
  const attack = ATTACKS.find((item) => item.id === attackId) ?? ATTACKS[0];

  const wafBlocked = wafOn;
  const appBlocked = appFixed;
  const exploited = !wafBlocked && !appBlocked;

  return (
    <DemoFrame
      title="WAF とアプリ修正の効き方を分けて見る"
      intro="同じ攻撃でも、止める層が違います。WAF を有効にしたままアプリを直す場合と、WAF だけに頼る場合を比べます。"
      footnote="WAF の判定はシグネチャ一致の模擬です。実際の WAF 製品の挙動や回避可能性を再現するものではありません。"
    >
      <div className="demo-grid">
        <Segmented
          label="攻撃の種類"
          value={attackId}
          options={ATTACKS.map((item) => ({ value: item.id, label: item.label }))}
          onChange={(value) => setAttackId(value as AttackId)}
        />
        <div className="result-box">
          <p className="result-box__label">送信される入力</p>
          <pre className="mono">{attack.input}</pre>
        </div>
        <div className="panel">
          <Switch
            label="アプリ側の根本対策を入れる"
            hint={`例: ${attack.fixedByApp}。入力の意味を正しく扱う修正。`}
            checked={appFixed}
            onChange={setAppFixed}
          />
          <Switch
            label="WAF を有効にする"
            hint={`例: ${attack.wafSignature} に一致したら遮断。`}
            checked={wafOn}
            onChange={setWafOn}
          />
        </div>
        <div className="steps-inline" aria-label="通過する層">
          <span className="tag">ブラウザ</span>
          <span aria-hidden="true">→</span>
          <span className={`tag${wafBlocked ? ' tag--bad' : ''}`}>WAF / API Gateway</span>
          <span aria-hidden="true">→</span>
          <span className="tag">BFF</span>
          <span aria-hidden="true">→</span>
          <span className={`tag${appBlocked ? '' : ' tag--bad'}`}>アプリ</span>
          <span aria-hidden="true">→</span>
          <span className="tag">DB</span>
        </div>
        <Verdict
          tone={exploited ? 'bad' : 'ok'}
          title={
            exploited
              ? 'WAF を通過し、アプリでも止まらず成立しました'
              : wafBlocked && appBlocked
                ? 'WAF とアプリの両方で止まりました'
                : wafBlocked
                  ? 'WAF のシグネチャで止まりました（アプリは未修正）'
                  : 'アプリ側の根本対策で止まりました（WAF なし）'
          }
        >
          <KeyValue
            rows={[
              ['WAF の判定', wafBlocked ? '遮断（シグネチャ一致）' : '通過'],
              ['アプリの判定', appBlocked ? '安全に処理' : 'そのまま解釈'],
              ['最終結果', exploited ? '攻撃が成立' : '攻撃は成立しない'],
            ]}
          />
          {!appBlocked ? (
            <p className="muted">
              WAF は「知っているパターン」を止めるだけで、未知の変種やエンコードの工夫は通過し得ます。
              根本対策が入るまで、優先度は下がりません。
            </p>
          ) : null}
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'defense-in-depth',
  title: 'WAF と多層防御 — 止める層を分けて考える',
  category: 'appsec',
  summary:
    'WAF は既知のパターンを止める補助層です。根本原因を直すアプリ側の対策と、役割を分けて配置します。',
  tags: ['WAF', '多層防御', 'API Gateway', '設計'],
  overview: [
    'WAF（Web Application Firewall）は、既知の攻撃パターンに一致するリクエストを遮断する製品です。導入すると「守られている」と感じますが、通過する攻撃は残ります。',
    'たとえば SQL インジェクションの `OR 1=1` を遮断しても、構文を変えた入力や、アプリ固有のパラメータに埋め込んだ入力は通過し得ます。WAF はシグネチャとチューニングに依存し、アプリの仕様を知りません。',
    '一方、アプリ側の修正（プレースホルダ、エスケープ、パス確認、引数配列）は、入力の意味を正しく扱うことで原因を断ちます。両者は置き換えではなく、層として組み合わせます。',
  ],
  conditions: [
    'WAF を導入したことで、アプリ側の脆弱性対応を後回しにしている。',
    'WAF のログを見ておらず、遮断と通過の傾向を把握していない。',
    'API Gateway・BFF・アプリのどこで何を検証するかが決まっていない。',
    'WAF のルールを「業務に影響しないよう」広く除外し、実質的に素通りになっている。',
    '内部通信（BFF→アプリ）は WAF を通らず、信頼し切っている。',
  ],
  impact: [
    'WAF を回避する入力で、アプリ側の脆弱性がそのまま悪用されます。',
    'WAF の除外設定が、攻撃に使えるパラメータを増やします。',
    '層ごとの責務が曖昧だと、どの層でも検証されない入力が生まれます。',
    'WAF の誤検知で正規の業務が止まり、無効化される運用に陥ります。',
  ],
  mechanism: {
    caption: 'リクエストが層を通過するとき、どこで止まるか',
    steps: [
      { from: 'user', to: 'client', label: '入力を送る', detail: 'フォームや API 呼び出し。' },
      { from: 'client', to: 'network', label: 'WAF / API Gateway', detail: 'シグネチャとレートで判定する。通過することもある。', tone: 'info' },
      { from: 'network', to: 'server', label: 'BFF で整形', detail: '認証・入力の形の検証。ここでも意味の検証は限定的。' },
      { from: 'server', to: 'server', label: 'アプリが解釈', detail: 'SQL・パス・シェルとして扱う。ここが根本原因。', tone: 'bad' },
      { from: 'server', to: 'network', label: 'WAF のログ', detail: '遮断・通過の記録。チューニングの材料になる。' },
      { from: 'server', to: 'server', label: '根本対策で無害化', detail: 'プレースホルダ等で、入力が構文にならない。', tone: 'ok' },
    ],
  },
  demo: {
    title: 'WAF とアプリ修正の ON/OFF で、止まる層を比べる',
    intro: '4種類の攻撃について、WAF の遮断とアプリの根本対策を別々に切り替えます。',
    Component: WafDemo,
  },
  badCode: {
    title: 'WAF だけに任せ、アプリは文字列連結のまま',
    lang: 'javascript',
    code: `// WAF の背後にある API（WAF は既知のパターンを遮断する想定）
app.get('/search', (req, res) => {
  const q = req.query.q;
  // WAF を通過した入力は、そのまま SQL の構文になる
  db.query(\`SELECT * FROM items WHERE name LIKE '%\${q}%'\`);
});`,
    note: 'WAF のルールに無い構文や、エンコードの工夫で通過します。アプリ側の原因は残ったままです。',
  },
  goodCode: {
    title: 'アプリで原因を断ち、WAF は検知の層として残す',
    lang: 'javascript',
    code: `app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '');
  // 入力は値として渡し、SQL の構文にしない
  db.query('SELECT * FROM items WHERE name LIKE $1', [\`%\${q}%\`]);
});`,
    note: 'WAF はログと遮断の補助として残します。根本対策があることで、WAF の回避や誤検知にも耐えられます。',
  },
  limits: [
    'WAF の製品差・ルール差が大きく、この教材の「遮断」はシグネチャ一致の模擬です。実製品の検証は別途必要です。',
    'WAF は暗号化された通信の内容を、終端した地点でしか検査できません。終端の位置が守備範囲を決めます。',
    '内部通信を「信頼する」設計は、内部脅威や侵害済み端末からの到達を考慮していません。',
    'この教材はリクエストを送信せず、層ごとの判定を模擬表示します。',
  ],
  references: [
    { title: 'Web Application Firewall', url: 'https://owasp.org/www-community/Web_Application_Firewall', source: 'OWASP' },
    { title: 'WAF を導入してもウェブアプリケーションの脆弱性はなくなりません', url: 'https://www.ipa.go.jp/security/vuln/waf.html', source: 'その他' },
    { title: 'Defense in Depth', url: 'https://csrc.nist.gov/glossary/term/defense_in_depth', source: 'その他' },
  ],
  related: ['sql-injection', 'same-origin-cors'],
  issue: 12,
  minutes: 11,
};

export default lesson;
