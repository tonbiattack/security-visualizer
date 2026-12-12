import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

type Topology = 'terminate' | 'reencrypt' | 'passthrough';

const TOPOLOGIES: { value: Topology; label: string; labelEn: string; detail: string; detailEn: string }[] = [
  { value: 'terminate', label: 'LB で終端', labelEn: 'Terminate at the LB', detail: 'LB→アプリは HTTP', detailEn: 'LB to app over HTTP' },
  { value: 'reencrypt', label: '再暗号化', labelEn: 'Re-encrypt', detail: 'LB→アプリも HTTPS', detailEn: 'LB to app over HTTPS too' },
  { value: 'passthrough', label: 'エンドツーエンド', labelEn: 'End to end', detail: 'TLS を通過させる', detailEn: 'Pass TLS through' },
];

interface Hop {
  path: string;
  pathEn: string;
  encrypted: boolean;
  note: string;
  noteEn: string;
}

function hopsFor(topology: Topology): Hop[] {
  if (topology === 'terminate') {
    return [
      { path: 'ブラウザ → LB', pathEn: 'Browser → LB', encrypted: true, note: 'TLS 1.3 で終端。証明書は LB が持つ。', noteEn: 'Terminated with TLS 1.3. The LB holds the certificate.' },
      { path: 'LB → BFF / アプリ', pathEn: 'LB → BFF / app', encrypted: false, note: 'HTTP。閉域網でも平文で流れる。', noteEn: 'HTTP. Plaintext even on a private network.' },
      { path: 'アプリ → DB', pathEn: 'App → DB', encrypted: false, note: '多くは平文。DB 側の TLS 設定による。', noteEn: 'Often plaintext, depending on the DB TLS settings.' },
    ];
  }
  if (topology === 'reencrypt') {
    return [
      { path: 'ブラウザ → LB', pathEn: 'Browser → LB', encrypted: true, note: 'TLS 終端。', noteEn: 'TLS terminated.' },
      { path: 'LB → アプリ', pathEn: 'LB → app', encrypted: true, note: 'LB から先も TLS で再暗号化。', noteEn: 'Re-encrypted with TLS beyond the LB.' },
      { path: 'アプリ → DB', pathEn: 'App → DB', encrypted: true, note: 'DB 接続も TLS。証明書の検証が必要。', noteEn: 'The DB connection uses TLS too. Certificate verification is required.' },
    ];
  }
  return [
    { path: 'ブラウザ → アプリ', pathEn: 'Browser → app', encrypted: true, note: 'LB は TCP を中継するだけで、TLS を終端しない。', noteEn: 'The LB only relays TCP and does not terminate TLS.' },
    { path: 'アプリ → DB', pathEn: 'App → DB', encrypted: true, note: 'アプリが証明書を持つ。', noteEn: 'The app holds the certificate.' },
  ];
}

const TEXT_JA = {
  frameTitle: '区間ごとに、どこまで暗号化されているか',
  frameIntro: 'TLS を終端する位置を変えて、内部ネットワークで平文が流れる区間を確認します。',
  footnote: '構成は模式図です。実際のネットワーク設定や証明書の検証は行いません。',
  topologyLabel: 'TLS の終端位置',
  routeAria: '通信経路',
  tls: 'TLS',
  http: 'HTTP（平文）',
  trustLabel: '内部ネットワークを信頼する',
  trustHint: '「社内だから盗聴されない」と仮定するかどうか。',
  riskTitle: '内部区間に平文があり、その前提を信頼しています',
  plainTitle: '内部区間は平文ですが、信頼を前提にしていません',
  secureTitle: '全区間が TLS で保護されています',
  plainBody:
    'TLS 終端より内側は、侵害された端末・内部不正・サイドカーから観測できます。平文区間があるなら、認証情報や個人情報を流さない設計が必要です。',
  secureBody:
    '終端位置に関わらず、証明書の検証（ホスト名・有効期限・信頼チェーン）がなければ中間者攻撃は防げません。',
  proxyNote:
    'アプリが HTTPS を認識できないと、Secure Cookie が付かなかったり、HTTP へリダイレクトし続けたりします。`X-Forwarded-Proto` の扱いも確認します。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'How far each hop is encrypted',
  frameIntro: 'Move where TLS terminates and see which hops inside the network run in plaintext.',
  footnote: 'The topology is a sketch. No real network configuration or certificate verification is performed.',
  topologyLabel: 'Where TLS terminates',
  routeAria: 'Request path',
  tls: 'TLS',
  http: 'HTTP (plaintext)',
  trustLabel: 'Trust the internal network',
  trustHint: 'Whether to assume "it is internal, so nobody can eavesdrop".',
  riskTitle: 'A plaintext internal hop exists and you are trusting that assumption',
  plainTitle: 'Internal hops are plaintext, but you are not assuming trust',
  secureTitle: 'Every hop is protected with TLS',
  plainBody:
    'Inside the TLS termination point, compromised hosts, insiders and sidecars can observe traffic. With a plaintext hop, do not send credentials or personal data across it.',
  secureBody:
    'Whatever the termination point, without certificate verification (host name, expiration, chain) man-in-the-middle attacks are not prevented.',
  proxyNote:
    'If the app cannot tell it is on HTTPS, Secure cookies are not set or it keeps redirecting to HTTP. Check how `X-Forwarded-Proto` is handled too.',
};

function ReverseProxyDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const [topology, setTopology] = useState<Topology>('terminate');
  const [trustInternal, setTrustInternal] = useState(true);
  const hops = hopsFor(topology);
  const plainHops = hops.filter((hop) => !hop.encrypted);
  const risk = plainHops.length > 0 && trustInternal;

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <Segmented
          label={t.topologyLabel}
          value={topology}
          options={TOPOLOGIES.map((item) => ({
            value: item.value,
            label: lang === 'en' ? item.labelEn : item.label,
            detail: lang === 'en' ? item.detailEn : item.detail,
          }))}
          onChange={(value) => setTopology(value as Topology)}
        />
        <div className="steps-inline" aria-label={t.routeAria}>
          {hops.map((hop, index) => (
            <span key={hop.path} className={`tag${hop.encrypted ? '' : ' tag--bad'}`}>
              {index + 1}. {lang === 'en' ? hop.pathEn : hop.path}
            </span>
          ))}
        </div>
        <div className="result-box">
          <KeyValue
            rows={hops.map((hop) => [
              lang === 'en' ? hop.pathEn : hop.path,
              <span key={hop.path} className={hop.encrypted ? 'mono' : 'mono verdict__tag'}>
                {hop.encrypted ? t.tls : t.http} — {lang === 'en' ? hop.noteEn : hop.note}
              </span>,
            ])}
          />
        </div>
        <Switch
          label={t.trustLabel}
          hint={t.trustHint}
          checked={trustInternal}
          onChange={setTrustInternal}
        />
        <Verdict
          tone={risk ? 'warn' : 'ok'}
          title={risk ? t.riskTitle : plainHops.length > 0 ? t.plainTitle : t.secureTitle}
        >
          <p>{plainHops.length > 0 ? t.plainBody : t.secureBody}</p>
          <p className="muted">{t.proxyNote}</p>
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
    { title: 'TLS の終端と再暗号化（AWS ドキュメント）', titleEn: 'TLS termination and re-encryption (AWS docs)', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html', source: 'その他' },
    { title: 'Express の trust proxy', titleEn: 'Express trust proxy', url: 'https://expressjs.com/en/guide/behind-proxies.html', source: 'その他' },
  ],
  related: ['http-tls', 'cookie-attributes'],
  issue: 14,
  minutes: 11,
};

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Reverse proxy and TLS termination — where encryption ends',
  summary:
    'When the LB terminates TLS, everything inside it is plaintext. Check "HTTPS means safe" hop by hop.',
  tags: ['TLS', 'Reverse proxy', 'Defense in depth', 'X-Forwarded-Proto'],
  overview: [
    'In real deployments an LB, API gateway or BFF sits between the browser and the app. Where TLS terminates changes how the data inside is protected.',
    'Most common is termination at the LB. The browser-to-LB hop is TLS, but the hop beyond the LB may be HTTP. Even on a private network, compromised hosts, sidecars and insiders can observe it.',
    'Before assuming "we use HTTPS so cookies are safe", check whether the app knows it is on HTTPS and what is plaintext on each hop.',
  ],
  conditions: [
    'TLS terminates at the LB or API gateway and the backend is reached over HTTP.',
    'The app does not read `X-Forwarded-Proto`, mistakes the request for HTTP and omits Secure cookies.',
    'Internal traffic is considered "trusted", so credentials and personal data flow in plaintext.',
    'DB TLS is enabled but the certificate is not verified.',
    'There are several proxies and which headers are trusted is not sorted out.',
  ],
  impact: [
    'Plaintext on internal hops is read from compromised hosts or network observation.',
    'Secure cookies are not set, so the session can leak over plaintext paths.',
    'Redirect loops and HTTP-based URL generation cause unintended plaintext transitions.',
    'Without certificate verification, man-in-the-middle attacks work even internally.',
  ],
  mechanism: {
    caption: 'Where TLS terminates and which hops stay plaintext',
    steps: [
      { from: 'user', to: 'client', label: 'Access over HTTPS', detail: 'The browser verifies the certificate.' },
      { from: 'client', to: 'network', label: 'TLS up to the LB', detail: 'Encrypted up to here.' },
      { from: 'network', to: 'server', label: 'The LB decrypts and forwards', detail: 'Many setups send HTTP to the backend.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'The app receives it', detail: 'Without `X-Forwarded-Proto` it mistakes it for HTTP.' },
      { from: 'server', to: 'server', label: 'No Secure cookie', detail: 'It is HTTPS but the cookie lacks Secure.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Observe the internal hop', detail: 'A compromised host or sidecar reads the plaintext cookie.', tone: 'bad' },
    ],
  },
  demo: {
    Component: ReverseProxyDemo,
    title: 'Move the termination point and check the plaintext hops',
    intro: 'Compare per-hop protection across LB termination, re-encryption and end-to-end TLS.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Mistaking the inside of the proxy for HTTP',
    code: `// TLS terminates at the LB and HTTP is forwarded to the app
app.use((req, res, next) => {
  // req.protocol is "http" (X-Forwarded-Proto is not read)
  if (req.protocol === 'https') {
    res.cookie('sid', token, { secure: true, httpOnly: true });
  }
  next();
});`,
    note: 'The app cannot tell it is on HTTPS, so Secure is not set. The `trust proxy` setting is needed too.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Name the trusted proxies and recognize HTTPS correctly',
    code: `// Adopt X-Forwarded-* only from trusted proxies
app.set('trust proxy', 1); // number of LB hops (match your environment)

app.use((req, res, next) => {
  // With trust proxy, req.protocol is "https"
  res.cookie('sid', token, { secure: true, httpOnly: true, sameSite: 'lax' });
  next();
});`,
    note: 'Too wide a `trust proxy` lets outsiders forge headers. Limit it by hop count or CIDR.',
  },
  limits: [
    '`X-Forwarded-Proto` is a de facto convention; the standard is `Forwarded` in RFC 7239. Some environments accept both, and trusting the wrong proxy range allows spoofing.',
    'Re-encryption does not prevent man-in-the-middle attacks unless the app verifies the certificate.',
    'This lesson is a topology sketch; it does not cover real TLS handshakes or certificates.',
    'mTLS and service meshes strengthen authentication and encryption but do not replace app authorization.',
  ],
};

export default lesson;
