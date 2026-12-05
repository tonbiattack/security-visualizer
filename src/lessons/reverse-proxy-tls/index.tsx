import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import type { Lesson } from '../../types';

type Topology = 'terminate' | 'reencrypt' | 'passthrough';

const TOPOLOGIES: { value: Topology; label: string; detail: string }[] = [
  { value: 'terminate', label: 'LB で終端', detail: 'LB→アプリは HTTP' },
  { value: 'reencrypt', label: '再暗号化', detail: 'LB→アプリも HTTPS' },
  { value: 'passthrough', label: 'エンドツーエンド', detail: 'TLS を通過させる' },
];

interface Hop {
  path: string;
  encrypted: boolean;
  note: string;
}

function hopsFor(topology: Topology): Hop[] {
  if (topology === 'terminate') {
    return [
      { path: 'ブラウザ → LB', encrypted: true, note: 'TLS 1.3 で終端。証明書は LB が持つ。' },
      { path: 'LB → BFF / アプリ', encrypted: false, note: 'HTTP。閉域網でも平文で流れる。' },
      { path: 'アプリ → DB', encrypted: false, note: '多くは平文。DB 側の TLS 設定による。' },
    ];
  }
  if (topology === 'reencrypt') {
    return [
      { path: 'ブラウザ → LB', encrypted: true, note: 'TLS 終端。' },
      { path: 'LB → アプリ', encrypted: true, note: 'LB から先も TLS で再暗号化。' },
      { path: 'アプリ → DB', encrypted: true, note: 'DB 接続も TLS。証明書の検証が必要。' },
    ];
  }
  return [
    { path: 'ブラウザ → アプリ', encrypted: true, note: 'LB は TCP を中継するだけで、TLS を終端しない。' },
    { path: 'アプリ → DB', encrypted: true, note: 'アプリが証明書を持つ。' },
  ];
}

function ReverseProxyDemo() {
  const [topology, setTopology] = useState<Topology>('terminate');
  const [trustInternal, setTrustInternal] = useState(true);
  const hops = hopsFor(topology);
  const plainHops = hops.filter((hop) => !hop.encrypted);
  const risk = plainHops.length > 0 && trustInternal;

  return (
    <DemoFrame
      title="区間ごとに、どこまで暗号化されているか"
      intro="TLS を終端する位置を変えて、内部ネットワークで平文が流れる区間を確認します。"
      footnote="構成は模式図です。実際のネットワーク設定や証明書の検証は行いません。"
    >
      <div className="demo-grid">
        <Segmented
          label="TLS の終端位置"
          value={topology}
          options={TOPOLOGIES}
          onChange={(value) => setTopology(value as Topology)}
        />
        <div className="steps-inline" aria-label="通信経路">
          {hops.map((hop, index) => (
            <span key={hop.path} className={`tag${hop.encrypted ? '' : ' tag--bad'}`}>
              {index + 1}. {hop.path}
            </span>
          ))}
        </div>
        <div className="result-box">
          <KeyValue
            rows={hops.map((hop) => [
              hop.path,
              <span key={hop.path} className={hop.encrypted ? 'mono' : 'mono verdict__tag'}>
                {hop.encrypted ? 'TLS' : 'HTTP（平文）'} — {hop.note}
              </span>,
            ])}
          />
        </div>
        <Switch
          label="内部ネットワークを信頼する"
          hint="「社内だから盗聴されない」と仮定するかどうか。"
          checked={trustInternal}
          onChange={setTrustInternal}
        />
        <Verdict
          tone={risk ? 'warn' : 'ok'}
          title={
            risk
              ? '内部区間に平文があり、その前提を信頼しています'
              : plainHops.length > 0
                ? '内部区間は平文ですが、信頼を前提にしていません'
                : '全区間が TLS で保護されています'
          }
        >
          <p>
            {plainHops.length > 0
              ? 'TLS 終端より内側は、侵害された端末・内部不正・サイドカーから観測できます。平文区間があるなら、認証情報や個人情報を流さない設計が必要です。'
              : '終端位置に関わらず、証明書の検証（ホスト名・有効期限・信頼チェーン）がなければ中間者攻撃は防げません。'}
          </p>
          <p className="muted">
            アプリが HTTPS を認識できないと、Secure Cookie が付かなかったり、HTTP へリダイレクトし続けたりします。`X-Forwarded-Proto` の扱いも確認します。
          </p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'reverse-proxy-tls',
  title: 'リバースプロキシと TLS 終端 — どこまで暗号化されるか',
  category: 'network',
  summary:
    'LB で TLS を終端すると、その内側は平文です。「HTTPS だから安全」は区間ごとに確かめます。',
  tags: ['TLS', 'リバースプロキシ', '多層防御', 'X-Forwarded-Proto'],
  overview: [
    '実際の構成では、ブラウザとアプリの間に LB・API Gateway・BFF などが入ります。TLS をどこで終端するかによって、内部を流れるデータの保護が変わります。',
    'もっとも多いのは LB での終端です。ブラウザから LB までは TLS ですが、LB から先は HTTP のことがあります。閉域網であっても、侵害された端末やサイドカー、内部不正からは観測できます。',
    '「HTTPS にしているから Cookie も安全」と考える前に、アプリが HTTPS を認識しているか、区間ごとに何が平文かを確認します。',
  ],
  conditions: [
    'LB や API Gateway で TLS を終端し、バックエンドへは HTTP で転送している。',
    'アプリが `X-Forwarded-Proto` を見ておらず、HTTP と誤認して Secure Cookie を付けない。',
    '内部通信を「信頼できる」とみなし、認証情報や個人情報を平文で流している。',
    'DB 接続の TLS を有効にしているが、証明書を検証していない。',
    '複数のプロキシがあり、どのヘッダーを信頼するかが整理されていない。',
  ],
  impact: [
    '内部区間の平文が、侵害端末やネットワーク観測から読まれます。',
    'Secure Cookie が付かず、平文経路でセッションが漏れる可能性があります。',
    'リダイレクトループや、HTTP 前提の URL 生成によって、意図しない平文遷移が生まれます。',
    '証明書検証の欠如により、内部でも中間者攻撃が成立します。',
  ],
  mechanism: {
    caption: 'TLS の終端位置と、平文が残る区間',
    steps: [
      { from: 'user', to: 'client', label: 'HTTPS でアクセス', detail: 'ブラウザは証明書を検証する。' },
      { from: 'client', to: 'network', label: 'LB まで TLS', detail: 'ここまでは暗号化されている。' },
      { from: 'network', to: 'server', label: 'LB が復号して転送', detail: 'バックエンドへ HTTP で送る構成が多い。', tone: 'bad' },
      { from: 'server', to: 'server', label: 'アプリがリクエストを受ける', detail: '`X-Forwarded-Proto` が無いと HTTP と誤認する。' },
      { from: 'server', to: 'server', label: 'Secure Cookie が付かない', detail: 'HTTPS なのに Secure なし、という状態になる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '内部区間を観測', detail: '侵害端末やサイドカーから、平文の Cookie が読める。', tone: 'bad' },
    ],
  },
  demo: {
    title: '終端位置を変えて、平文区間を確認する',
    intro: 'LB 終端・再暗号化・エンドツーエンドの3通りで、区間ごとの保護を比べます。',
    Component: ReverseProxyDemo,
  },
  badCode: {
    title: 'プロキシの内側を HTTP と誤認している',
    lang: 'javascript',
    code: `// LB で TLS を終端し、アプリへは HTTP で転送している
app.use((req, res, next) => {
  // req.protocol は "http" になる（X-Forwarded-Proto を見ていない）
  if (req.protocol === 'https') {
    res.cookie('sid', token, { secure: true, httpOnly: true });
  }
  next();
});`,
    note: 'アプリは HTTPS だと認識できず、Secure が付きません。`trust proxy` の設定も必要です。',
  },
  goodCode: {
    title: '信頼するプロキシを明示し、HTTPS を正しく認識する',
    lang: 'javascript',
    code: `// 信頼するプロキシの範囲だけ X-Forwarded-* を採用する
app.set('trust proxy', 1); // LB のホップ数（環境に合わせる）

app.use((req, res, next) => {
  // trust proxy により req.protocol は "https" になる
  res.cookie('sid', token, { secure: true, httpOnly: true, sameSite: 'lax' });
  next();
});`,
    note: '`trust proxy` を広げすぎると、外部からヘッダーを偽装できます。ホップ数や CIDR で限定します。',
  },
  limits: [
    '`X-Forwarded-Proto` は事実上の慣習で、標準は RFC 7239 の `Forwarded` です。両方を受け付ける環境もあり、信頼するプロキシの範囲を誤ると偽装されます。',
    '再暗号化しても、アプリ側で証明書を検証していなければ中間者攻撃は防げません。',
    'この教材は構成の模式図で、実際の TLS ハンドシェイクや証明書は扱いません。',
    'mTLS やサービスメッシュは、認証と暗号化を強化しますが、アプリの認可を置き換えません。',
  ],
  references: [
    { title: 'Transport Layer Security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security', source: 'MDN' },
    { title: 'TLS の終端と再暗号化（AWS ドキュメント）', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html', source: 'その他' },
    { title: 'Express の trust proxy', url: 'https://expressjs.com/en/guide/behind-proxies.html', source: 'その他' },
  ],
  related: ['http-tls', 'cookie-attributes'],
  issue: 14,
  minutes: 11,
};

export default lesson;
