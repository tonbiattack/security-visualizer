import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

type AttackId = 'xss' | 'sqli' | 'traversal' | 'command';

const ATTACKS: {
  id: AttackId;
  label: string;
  labelEn: string;
  input: string;
  fixedByApp: string;
  fixedByAppEn: string;
  wafSignature: string;
  wafSignatureEn: string;
}[] = [
  {
    id: 'xss',
    label: 'XSS',
    labelEn: 'XSS',
    input: '<img src=x onerror=alert(1)>',
    fixedByApp: '出力時のエスケープ',
    fixedByAppEn: 'escaping at output time',
    wafSignature: '`<script` や `onerror=` のパターン',
    wafSignatureEn: 'patterns such as `<script` or `onerror=`',
  },
  {
    id: 'sqli',
    label: 'SQLi',
    labelEn: 'SQLi',
    input: "' OR 1=1 --",
    fixedByApp: 'プレースホルダ',
    fixedByAppEn: 'placeholders',
    wafSignature: '`UNION SELECT` や `OR 1=1` のパターン',
    wafSignatureEn: 'patterns such as `UNION SELECT` or `OR 1=1`',
  },
  {
    id: 'traversal',
    label: 'トラバーサル',
    labelEn: 'Traversal',
    input: '../../../etc/passwd',
    fixedByApp: '解決後のパス確認',
    fixedByAppEn: 'checking the resolved path',
    wafSignature: '`../` の繰り返し',
    wafSignatureEn: 'repeated `../`',
  },
  {
    id: 'command',
    label: 'コマンド注入',
    labelEn: 'Command injection',
    input: 'photo.png; id',
    fixedByApp: '引数配列 + 許可リスト',
    fixedByAppEn: 'argument arrays plus an allowlist',
    wafSignature: '`;` `|` `$(` のパターン',
    wafSignatureEn: 'patterns such as `;`, `|`, `$(`',
  },
];

const TEXT_JA = {
  frameTitle: 'WAF とアプリ修正の効き方を分けて見る',
  frameIntro:
    '同じ攻撃でも、止める層が違います。WAF を有効にしたままアプリを直す場合と、WAF だけに頼る場合を比べます。',
  footnote:
    'WAF の判定はシグネチャ一致の模擬です。実際の WAF 製品の挙動や回避可能性を再現するものではありません。',
  attackLabel: '攻撃の種類',
  inputLabel: '送信される入力',
  fixLabel: 'アプリ側の根本対策を入れる',
  fixHint: (example: string) => `例: ${example}。入力の意味を正しく扱う修正。`,
  wafLabel: 'WAF を有効にする',
  wafHint: (example: string) => `例: ${example} に一致したら遮断。`,
  layersAria: '通過する層',
  browser: 'ブラウザ',
  waf: 'WAF / API Gateway',
  bff: 'BFF',
  app: 'アプリ',
  db: 'DB',
  exploitedTitle: 'WAF を通過し、アプリでも止まらず成立しました',
  bothTitle: 'WAF とアプリの両方で止まりました',
  wafOnlyTitle: 'WAF のシグネチャで止まりました（アプリは未修正）',
  appOnlyTitle: 'アプリ側の根本対策で止まりました（WAF なし）',
  wafRow: 'WAF の判定',
  wafBlocked: '遮断（シグネチャ一致）',
  wafPassed: '通過',
  appRow: 'アプリの判定',
  appSafe: '安全に処理',
  appRaw: 'そのまま解釈',
  resultRow: '最終結果',
  exploited: '攻撃が成立',
  notExploited: '攻撃は成立しない',
  wafNote:
    'WAF は「知っているパターン」を止めるだけで、未知の変種やエンコードの工夫は通過し得ます。根本対策が入るまで、優先度は下がりません。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Separate what the WAF stops from what the app fix stops',
  frameIntro:
    'The same attack can be stopped at different layers. Compare fixing the app with the WAF still on against relying on the WAF alone.',
  footnote:
    'The WAF verdict is a simulation of signature matching. It does not reproduce a real product’s behavior or bypassability.',
  attackLabel: 'Attack type',
  inputLabel: 'Input sent',
  fixLabel: 'Apply the root-cause fix in the app',
  fixHint: (example: string) => `For example: ${example}. A fix that treats the input’s meaning correctly.`,
  wafLabel: 'Enable the WAF',
  wafHint: (example: string) => `For example: block when it matches ${example}.`,
  layersAria: 'Layers the request passes',
  browser: 'Browser',
  waf: 'WAF / API gateway',
  bff: 'BFF',
  app: 'App',
  db: 'DB',
  exploitedTitle: 'It passed the WAF and the app did not stop it',
  bothTitle: 'Both the WAF and the app stopped it',
  wafOnlyTitle: 'The WAF signature stopped it (the app is unfixed)',
  appOnlyTitle: 'The app-side root fix stopped it (no WAF)',
  wafRow: 'WAF verdict',
  wafBlocked: 'Blocked (signature match)',
  wafPassed: 'Passed',
  appRow: 'App verdict',
  appSafe: 'Handled safely',
  appRaw: 'Interpreted as-is',
  resultRow: 'Final result',
  exploited: 'The attack succeeds',
  notExploited: 'The attack does not succeed',
  wafNote:
    'A WAF only stops patterns it knows; unknown variants and encoding tricks can pass. Until the root fix lands, the priority does not drop.',
};

function WafDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const [attackId, setAttackId] = useState<AttackId>('sqli');
  const [appFixed, setAppFixed] = useState(false);
  const [wafOn, setWafOn] = useState(true);
  const attack = ATTACKS.find((item) => item.id === attackId) ?? ATTACKS[0];
  const label = (item: (typeof ATTACKS)[number]) => (lang === 'en' ? item.labelEn : item.label);
  const fixedByApp = lang === 'en' ? attack.fixedByAppEn : attack.fixedByApp;
  const wafSignature = lang === 'en' ? attack.wafSignatureEn : attack.wafSignature;

  const wafBlocked = wafOn;
  const appBlocked = appFixed;
  const exploited = !wafBlocked && !appBlocked;

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <Segmented
          label={t.attackLabel}
          value={attackId}
          options={ATTACKS.map((item) => ({ value: item.id, label: label(item) }))}
          onChange={(value) => setAttackId(value as AttackId)}
        />
        <div className="result-box">
          <p className="result-box__label">{t.inputLabel}</p>
          <pre className="mono">{attack.input}</pre>
        </div>
        <div className="panel">
          <Switch
            label={t.fixLabel}
            hint={t.fixHint(fixedByApp)}
            checked={appFixed}
            onChange={setAppFixed}
          />
          <Switch
            label={t.wafLabel}
            hint={t.wafHint(wafSignature)}
            checked={wafOn}
            onChange={setWafOn}
          />
        </div>
        <div className="steps-inline" aria-label={t.layersAria}>
          <span className="tag">{t.browser}</span>
          <span aria-hidden="true">→</span>
          <span className={`tag${wafBlocked ? ' tag--bad' : ''}`}>{t.waf}</span>
          <span aria-hidden="true">→</span>
          <span className="tag">{t.bff}</span>
          <span aria-hidden="true">→</span>
          <span className={`tag${appBlocked ? '' : ' tag--bad'}`}>{t.app}</span>
          <span aria-hidden="true">→</span>
          <span className="tag">{t.db}</span>
        </div>
        <Verdict
          tone={exploited ? 'bad' : 'ok'}
          title={
            exploited
              ? t.exploitedTitle
              : wafBlocked && appBlocked
                ? t.bothTitle
                : wafBlocked
                  ? t.wafOnlyTitle
                  : t.appOnlyTitle
          }
        >
          <KeyValue
            rows={[
              [t.wafRow, wafBlocked ? t.wafBlocked : t.wafPassed],
              [t.appRow, appBlocked ? t.appSafe : t.appRaw],
              [t.resultRow, exploited ? t.exploited : t.notExploited],
            ]}
          />
          {!appBlocked ? <p className="muted">{t.wafNote}</p> : null}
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
    { title: 'WAF を導入してもウェブアプリケーションの脆弱性はなくなりません', titleEn: 'A WAF does not remove web application vulnerabilities', url: 'https://www.ipa.go.jp/security/vuln/waf.html', source: 'その他' },
    { title: 'Defense in Depth', url: 'https://csrc.nist.gov/glossary/term/defense_in_depth', source: 'その他' },
  ],
  related: ['sql-injection', 'same-origin-cors'],
  issue: 12,
  minutes: 11,
};

export const lessonEn: Lesson = {
  ...lesson,
  title: 'WAF and defense in depth — separating the layers',
  summary:
    'A WAF stops known patterns as an extra layer. Place the app-side root fix and the WAF with distinct roles.',
  tags: ['WAF', 'Defense in depth', 'API gateway', 'Design'],
  overview: [
    'A WAF (Web Application Firewall) blocks requests that match known attack patterns. Deploying one feels like protection, but attacks still get through.',
    'Blocking `OR 1=1` for SQL injection still lets through different syntax or input embedded in app-specific parameters. A WAF depends on signatures and tuning, and does not know the app’s design.',
    'App-side fixes (placeholders, escaping, path checks, argument arrays) treat the input’s meaning correctly and remove the cause. The two are not replacements; they are layers.',
  ],
  conditions: [
    'Deploying a WAF pushes app-side vulnerability work down the priority list.',
    'WAF logs are ignored, so the pattern of blocks and passes is unknown.',
    'It is undecided what is validated at the API gateway, the BFF and the app.',
    'WAF rules are excluded broadly "to avoid business impact", making it effectively pass-through.',
    'Internal traffic (BFF to app) bypasses the WAF and is fully trusted.',
  ],
  impact: [
    'Inputs that bypass the WAF exploit the app-side vulnerability directly.',
    'WAF exclusions add parameters an attacker can use.',
    'Fuzzy layer responsibilities leave inputs validated nowhere.',
    'WAF false positives stop legitimate work, leading to it being switched off.',
  ],
  mechanism: {
    caption: 'Where a request can be stopped as it passes through the layers',
    steps: [
      { from: 'user', to: 'client', label: 'Send input', detail: 'A form or an API call.' },
      { from: 'client', to: 'network', label: 'WAF / API gateway', detail: 'Decides by signature and rate. Some requests pass.', tone: 'info' },
      { from: 'network', to: 'server', label: 'BFF shapes it', detail: 'Authentication and input shape checks. Meaning checks stay limited.' },
      { from: 'server', to: 'server', label: 'The app interprets it', detail: 'Treats it as SQL, a path or a shell. This is the root cause.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'WAF logs', detail: 'Records of blocks and passes, the material for tuning.' },
      { from: 'server', to: 'server', label: 'The root fix neutralizes it', detail: 'With placeholders, input never becomes syntax.', tone: 'ok' },
    ],
  },
  demo: {
    Component: WafDemo,
    title: 'Compare which layer stops the attack',
    intro: 'For four attack types, toggle the WAF block and the app-side root fix independently.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Leaving it to the WAF while the app still concatenates',
    code: `// The API behind the WAF (the WAF is assumed to block known patterns)
app.get('/search', (req, res) => {
  const q = req.query.q;
  // Input that passed the WAF becomes SQL syntax as-is
  db.query(\`SELECT * FROM items WHERE name LIKE '%\${q}%'\`);
});`,
    note: 'Syntax the WAF rules miss, or encoding tricks, pass through. The app-side cause remains.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Remove the cause in the app and keep the WAF as detection',
    code: `app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '');
  // Pass the input as a value, never as SQL syntax
  db.query('SELECT * FROM items WHERE name LIKE $1', [\`%\${q}%\`]);
});`,
    note: 'Keep the WAF for logs and blocking as a backup. The root fix lets you survive WAF bypasses and false positives.',
  },
  limits: [
    'WAF products and rules differ widely. The "block" here simulates signature matching; verify against the real product separately.',
    'A WAF can only inspect encrypted traffic where it terminates. The termination point defines its coverage.',
    'Trusting internal traffic ignores insider threats and compromised hosts.',
    'This lesson sends no requests; it simulates the verdict at each layer.',
  ],
};

export default lesson;
