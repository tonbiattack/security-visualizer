import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { DNS_DEFAULTS, RESOLUTION_STEPS_EN, RESOLUTION_STEPS_JA, resolveName, type DnsSettings } from '../../lib/dns';

function DnsDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<DnsSettings>(DNS_DEFAULTS);
  const result = useMemo(() => resolveName(settings), [settings]);
  const labels: [keyof DnsSettings, string, string][] = [
    ['dnssec', 'DNSSEC で応答を検証', 'Validate answers with DNSSEC'],
    ['encryptedTransport', 'DoH / DoT で通信を保護', 'Protect transport with DoH / DoT'],
    ['cachePoisoned', 'キャッシュを汚染された状態にする', 'Simulate a poisoned cache'],
    ['registrarMfa', 'ドメイン管理に MFA を付ける', 'Add MFA to the registrar account'],
  ];
  return (
    <DemoFrame
      title={en ? 'Which answers can you trust?' : 'どの応答を信頼できるか'}
      intro={
        en
          ? 'The domain and addresses are fictional and fixed. Toggle DNSSEC, encrypted transport, cache poisoning and registrar MFA.'
          : 'ドメインとアドレスは架空の固定データです。DNSSEC・暗号化・キャッシュ汚染・登録業者の MFA を切り替えます。'
      }
    >
      <div className="demo-grid">
        <div className="field-grid">
          {labels.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={settings[key]} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
        </div>
        <Verdict
          tone={result.level === 'ok' ? 'ok' : result.tampered ? 'bad' : 'warn'}
          tag={en ? 'Resolution' : '名前解決'}
          title={`example.test → ${result.answer}`}
        >
          {result.tampered ? (
            <p>{en ? 'A forged address was returned. TLS would then fail or reach the wrong host.' : '偽のアドレスが返りました。TLS は失敗するか、別のホストへ接続します。'}</p>
          ) : (
            <p>{en ? 'The answer is the real address, but integrity and confidentiality are separate questions.' : '本物のアドレスが返りました。ただし完全性と秘匿性は別の問いです。'}</p>
          )}
          <ul className="stack">
            {result.findings.map((f) => (
              <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>{en ? f.en : f.ja}</li>
            ))}
          </ul>
        </Verdict>
      </div>
      <ol className="stack">
        {(en ? RESOLUTION_STEPS_EN : RESOLUTION_STEPS_JA).map((step) => <li key={step}>{step}</li>)}
      </ol>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'dns-security',
  title: 'DNS セキュリティ — 名前解決をどこまで信頼できるか',
  category: 'network',
  summary:
    '名前解決の流れ、キャッシュ、DNSSEC による応答の検証、DoH/DoT による通信保護、ドメイン管理と TLS の関係を、架空の解決フローで確認します。',
  tags: ['DNS', 'DNSSEC', 'DoH', 'DoT', 'キャッシュ', 'ドメイン'],
  overview: [
    'ブラウザが接続する前に、ドメイン名は IP アドレスに解決されます。ここが改ざんされると、TLS の前に別のホストへ導かれます。',
    'DNSSEC は応答の完全性を検証しますが、通信の秘匿性は提供しません。DoH/DoT は経路上の傍受と改ざんを減らしますが、応答の正当性は別の仕組みで確かめます。',
    'ドメインの管理（レジストラ、委任、証明書）が乗っ取られると、DNS の設定ごと書き換えられます。',
  ],
  conditions: [
    'DNSSEC が無く、応答が本物かを検証していない。',
    '平文の DNS を使い、経路上の傍受・改ざんを許す。',
    '再帰リゾルバやキャッシュが汚染され、偽の IP が返る。',
    'ドメイン管理アカウントが多要素認証で保護されていない。',
    'TTL が長く、誤った応答が長く残る。',
  ],
  impact: [
    '正規のドメイン名で偽のサイトへ誘導されます（TLS の警告が出る場合と出ない場合があります）。',
    'メールの配送先や SPF/DKIM の設定が書き換えられます。',
    '証明書の発行や委任の変更を通じて、正規のドメインが乗っ取られます。',
    'キャッシュ汚染が広範囲の利用者に影響します。',
  ],
  mechanism: {
    caption: 'スタブリゾルバ → 再帰リゾルバ → 権威サーバー → キャッシュ → TLS',
    steps: [
      { from: 'user', to: 'client', label: '問い合わせ', detail: 'アプリが名前解決を要求する。' },
      { from: 'client', to: 'server', label: '再帰解決', detail: '再帰リゾルバが権威サーバーを辿る。' },
      { from: 'server', to: 'attacker', label: '改ざん', detail: '経路上・キャッシュで偽の応答に差し替えられる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '偽ホスト', detail: '偽の IP へ接続し、認証情報を渡してしまう。', tone: 'bad' },
      { from: 'network', to: 'user', label: '検証', detail: 'DNSSEC で応答を検証し、TLS で接続先を確認する。', tone: 'ok' },
    ],
  },
  demo: {
    title: 'どの応答を信頼できるか',
    intro: 'DNSSEC・暗号化・キャッシュ汚染・登録業者の MFA を切り替えて、返るアドレスと残るリスクを見ます。',
    Component: DnsDemo,
  },
  badCode: {
    title: '平文 DNS をそのまま信頼する',
    lang: 'text',
    code: `; /etc/resolv.conf\nnameserver 192.0.2.53   # 平文・検証なし\n\n# アプリは返ってきた IP にそのまま接続する`,
    note: '経路上で応答を差し替えられても、アプリ側では気づけません。',
  },
  goodCode: {
    title: 'DNSSEC の検証と暗号化された転送を使う',
    lang: 'text',
    code: `# 検証するリゾルバ（例: 1.1.1.1 は DNSSEC 検証を行う）\n# 端末側は DoH/DoT で転送を保護する\nhttps://dns.example/dns-query\n\n# アプリは TLS で接続先を確認する（証明書とホスト名）`,
    note: '応答の完全性（DNSSEC）と通信の秘匿性（DoH/DoT）を別々に確保します。',
  },
  limits: [
    'DNSSEC は応答が改ざんされていないことを示しますが、内容の秘匿性は提供しません。',
    'DoH/DoT は経路上の傍受を減らしますが、解決先そのものが悪意ある場合は防げません。',
    'ドメインの乗っ取りは DNS の外（レジストラ、メール、委任）で起きるため、DNS の設定だけでは防げません。',
  ],
  references: [
    { title: 'RFC 4033 — DNS Security Introduction and Requirements', url: 'https://www.rfc-editor.org/rfc/rfc4033', source: 'RFC' },
    { title: 'RFC 8484 — DNS Queries over HTTPS (DoH)', url: 'https://www.rfc-editor.org/rfc/rfc8484', source: 'RFC' },
    { title: 'RFC 7858 — Specification for DNS over TLS', url: 'https://www.rfc-editor.org/rfc/rfc7858', source: 'RFC' },
    { title: 'ICANN — DNSSEC', url: 'https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en', source: 'その他' },
  ],
  related: ['reverse-proxy-tls', 'http-tls', 'zero-trust'],
  issue: 75,
  minutes: 14,
};

const en: Lesson = {
  slug: 'dns-security',
  title: 'DNS security — how far can you trust name resolution?',
  category: 'network',
  summary:
    'Follow name resolution, caching, DNSSEC validation, DoH/DoT transport protection and the link between domain management and TLS using a fictional resolution flow.',
  tags: ['DNS', 'DNSSEC', 'DoH', 'DoT', 'caching', 'domains'],
  overview: [
    'Before a browser connects, the domain name is resolved to an IP address. If that step is tampered with, traffic is steered elsewhere before TLS.',
    'DNSSEC validates the integrity of answers but provides no confidentiality. DoH/DoT reduce interception and modification on the path, but answer authenticity is a separate check.',
    'If domain management (registrar, delegation, certificates) is taken over, DNS settings are rewritten with it.',
  ],
  conditions: [
    'No DNSSEC, so answers are not validated.',
    'Plain DNS, allowing interception and modification on the path.',
    'A recursive resolver or cache is poisoned and returns a forged IP.',
    'The domain management account lacks MFA.',
    'Long TTLs keep wrong answers around.',
  ],
  impact: [
    'Users are steered to a fake site under the real name (TLS may or may not warn).',
    'Mail routing and SPF/DKIM settings are rewritten.',
    'Certificate issuance or delegation changes take over the real domain.',
    'Cache poisoning affects many users at once.',
  ],
  mechanism: {
    caption: 'Stub resolver → recursive resolver → authoritative server → cache → TLS',
    steps: [
      { from: 'user', to: 'client', label: 'Query', detail: 'The app requests name resolution.' },
      { from: 'client', to: 'server', label: 'Recursion', detail: 'The recursive resolver walks the authoritative servers.' },
      { from: 'server', to: 'attacker', label: 'Tampering', detail: 'The answer is swapped on the path or in the cache.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Fake host', detail: 'The client connects to a forged IP and hands over credentials.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Verification', detail: 'DNSSEC validates the answer and TLS checks the host.', tone: 'ok' },
    ],
  },
  demo: {
    title: 'Which answers can you trust?',
    intro: 'Toggle DNSSEC, encrypted transport, cache poisoning and registrar MFA to see the answer and remaining risk.',
    Component: DnsDemo,
  },
  badCode: {
    title: 'Trust plain DNS as-is',
    lang: 'text',
    code: `; /etc/resolv.conf\nnameserver 192.0.2.53   # plain, no validation\n\n# the app connects to whatever IP comes back`,
    note: 'A swapped answer on the path goes unnoticed by the app.',
  },
  goodCode: {
    title: 'Validate with DNSSEC and protect transport',
    lang: 'text',
    code: `# use a validating resolver (e.g. 1.1.1.1 validates DNSSEC)\n# protect transport from the device with DoH/DoT\nhttps://dns.example/dns-query\n\n# the app verifies the host over TLS (certificate and hostname)`,
    note: 'Integrity (DNSSEC) and confidentiality (DoH/DoT) are secured separately.',
  },
  limits: [
    'DNSSEC shows the answer was not modified; it does not hide it.',
    'DoH/DoT reduce interception, but a malicious resolver is still out of scope.',
    'Domain takeover happens outside DNS (registrar, email, delegation), so DNS settings alone cannot prevent it.',
  ],
  references: [
    { title: 'RFC 4033 — DNS Security Introduction and Requirements', url: 'https://www.rfc-editor.org/rfc/rfc4033', source: 'RFC' },
    { title: 'RFC 8484 — DNS Queries over HTTPS (DoH)', url: 'https://www.rfc-editor.org/rfc/rfc8484', source: 'RFC' },
    { title: 'RFC 7858 — Specification for DNS over TLS', url: 'https://www.rfc-editor.org/rfc/rfc7858', source: 'RFC' },
    { title: 'ICANN — DNSSEC', url: 'https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en', source: 'その他' },
  ],
  related: ['reverse-proxy-tls', 'http-tls', 'zero-trust'],
  issue: 75,
  minutes: 14,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
