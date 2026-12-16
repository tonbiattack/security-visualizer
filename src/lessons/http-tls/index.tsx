import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { evaluateTransport } from '../../lib/tls'
import type { Lang } from '../../lib/i18n'
import type { Lesson } from '../../types'

/**
 * 表示用の擬似暗号化。実際の暗号ではありません。
 * 「経路上の第三者が読めるか」だけを伝えるための記号的な変換です。
 */
function scramble(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i += 1) {
    out += text.charCodeAt(i).toString(16).padStart(2, '0')
  }
  return out.replace(/(.{4})/g, '$1 ').trim()
}

const TEXT = {
  ja: {
    demoTitle: '通信路の設定を切り替える',
    demoIntro:
      '平文の HTTP と、暗号化された HTTPS を並べます。右側は「同じネットワークを通過している攻撃者」から見た景色です。',
    switchHttps: 'HTTPS（TLS）を使う',
    switchHttpsHint: 'https:// で接続し、経路を暗号化する',
    switchVerify: '証明書を検証する',
    switchVerifyHint: '接続先が本物かを確認する。無効化は検証用の一時設定に限る',
    browserLabel: 'ブラウザの表示例',
    browserSecure: '鍵アイコン付き',
    browserInsecure: '保護されていない通信',
    encrypted: 'この通信は TLS で暗号化されています。',
    notEncrypted: 'この通信は暗号化されていません。内容が経路上で読めます。',
    visibleLabel: '経路上の攻撃者から見えるもの',
    keyHost: '宛先ホスト',
    keyPath: 'パス・クエリ',
    keyBody: 'ヘッダー・本文',
    keyTamper: '改ざん',
    notesLabel: 'この教材で分かること',
    notes: [
      'HTTPS は「経路上の盗聴と改ざん」を防ぐが、アプリの脆弱性は防がない。',
      '証明書の検証を切ると、暗号化されていても中間者に接続先をすり替えられる。',
      'ここでの表示は記号的な変換であり、実際の TLS の暗号方式ではない。',
    ],
    title: 'HTTP と HTTPS — 平文の通信路を暗号化する',
    summary:
      '平文の HTTP と TLS で保護された HTTPS を切り替え、経路上の攻撃者に何が見えるか、証明書の検証が何を担うかを確認します。',
    tags: ['TLS', 'HTTPS', '証明書', '中間者攻撃', 'HSTS'],
    overview: [
      'HTTP は、リクエストとレスポンスをそのままの文字列として流すプロトコルです。経路上にいる第三者は、宛先・パス・ヘッダー・Cookie・本文をそのまま読めます。改ざんも容易で、JavaScript を差し込んだり、リンク先をすり替えたりできます。',
      'HTTPS は HTTP を TLS の上に載せたものです。TLS は「盗聴されない・改ざんを検知する・接続先が本物であることを確認する」という 3 点を担います。現代のブラウザは、HTTPS 以外のページを「保護されていない通信」として明示します。',
      'ただし HTTPS は通信路の保護であり、アプリケーションの脆弱性（XSS・SQL インジェクションなど）を防ぐものではありません。HTTPS でも、サーバーが攻撃者の入力で壊れれば情報は漏れます。この教材では「通信路」と「アプリ」の守備範囲を分けて理解することを狙います。',
    ],
    conditions: [
      'サイトが http:// で配信され、ログイン情報や Cookie が平文で流れている。',
      '公衆 Wi-Fi など、経路上に第三者が介在できるネットワークを使っている。',
      'クライアントや検証ツールが証明書エラーを無視する設定になっている（rejectUnauthorized: false、curl -k など）。',
      'TLS 1.0/1.1 など古いプロトコルや、安全でない暗号スイートを許可している。',
      'HTTP から HTTPS へのリダイレクトや HSTS が無く、最初のリクエストが平文で出てしまう。',
    ],
    impact: [
      '認証情報・セッション Cookie・個人情報がそのまま読まれる。',
      'レスポンスが改ざんされ、偽のログイン画面や広告・マルウェア配布コードが挿入される。',
      '接続先が攻撃者のサーバーにすり替えられ、正規サイトと見分けがつかないまま入力させられる。',
      '通信内容の記録がそのまま残り、後からまとめて悪用される。',
    ],
    mechanismCaption: 'TLS 1.3 の接続確立と、その後の通信。鍵交換のあいだに証明書で相手を確認する。',
    steps: [
      {
        from: 'client',
        to: 'server',
        label: 'ClientHello',
        detail:
          '対応する TLS バージョン・暗号スイート・鍵交換用の一時公開鍵（ECDHE）を送る。接続先のホスト名（SNI）はここで平文で送られる。',
        tone: 'info',
      },
      {
        from: 'server',
        to: 'client',
        label: 'ServerHello + 証明書',
        detail:
          'サーバーも一時公開鍵を返す。続く EncryptedExtensions と Certificate で証明書チェーンを送る（TLS 1.3 ではハンドシェイク鍵で暗号化）。',
        tone: 'info',
      },
      {
        from: 'client',
        to: 'client',
        label: '証明書の検証',
        detail: '信頼された認証局の署名、有効期限、ホスト名の一致を確認する。ここで失敗すると警告が出る。',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: 'セッション鍵の確立',
        detail: 'ECDHE の共有秘密から、この接続だけのセッション鍵を導出する。過去の通信は後から解読できない（前方秘匿性）。',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: '暗号化された HTTP',
        detail: 'リクエストとレスポンスは AEAD（AES-GCM など）で暗号化され、改ざんは復号時に検知される。',
        tone: 'ok',
      },
      {
        from: 'attacker',
        to: null,
        label: '経路上での盗聴',
        detail:
          '攻撃者に見えるのは暗号文・IP アドレス・通信量・タイミングだけ。内容の読み取りと改ざんは成立しない。',
        tone: 'bad',
      },
    ],
    badTitle: '証明書の検証を切ったまま通信する',
    badNote:
      '暗号化はされていても、接続先が本物である保証が無くなります。攻撃者は正規の証明書を持たないまま接続を受けられます。',
    goodTitle: '検証を既定のまま使い、HTTP は HTTPS へ寄せる',
    goodNote:
      '加えて、サーバー側で HSTS（Strict-Transport-Security、max-age と includeSubDomains）を返し、HTTP アクセスを 301 で HTTPS に寄せ、Secure Cookie を使います。初回接続まで守るには preload 登録が要ります。',
    limits: [
      'HTTPS は通信路を守るだけで、XSS・SQL インジェクション・認可の不備などアプリ側の脆弱性は防げません。',
      'HSTS は、一度でも HTTPS で正しく応答した後の接続にしか効きません。最初のアクセスでは保護されず、preload の解除も容易ではありません。',
      '証明書の検証を無効化すると、暗号化されていても中間者攻撃が成立します。「暗号化＝安全」ではありません。',
      'TLS 1.3 でも、IP アドレス・通信量・タイミングは観測できます。接続先ホスト名（SNI）も平文で、秘匿できるのは ECH など未普及の拡張を使う場合に限られます。',
      'クライアント証明書や社内 CA など、検証の構成は環境ごとに異なります。無効化ではなく、信頼の追加で解決するのが原則です。',
    ],
  },
  en: {
    demoTitle: 'Switch how the connection is protected',
    demoIntro:
      'Plain HTTP and encrypted HTTPS side by side. The panel shows what an attacker on the same network sees during the request.',
    switchHttps: 'Use HTTPS (TLS)',
    switchHttpsHint: 'Connect over https:// and encrypt the path',
    switchVerify: 'Validate the certificate',
    switchVerifyHint: 'Confirm that the server is genuine. Disable only as a temporary setting for testing',
    browserLabel: 'Example browser display',
    browserSecure: 'Lock icon shown',
    browserInsecure: 'Not secure',
    encrypted: 'This connection is encrypted with TLS.',
    notEncrypted: 'This connection is not encrypted. Anyone on the path can read it.',
    visibleLabel: 'What an on-path attacker sees',
    keyHost: 'Destination host',
    keyPath: 'Path and query',
    keyBody: 'Headers and body',
    keyTamper: 'Tampering',
    notesLabel: 'What this lesson shows',
    notes: [
      'HTTPS prevents eavesdropping and tampering on the wire, not vulnerabilities in the application.',
      'With certificate validation disabled, an attacker can substitute the server even though the traffic is encrypted.',
      'The display here is a symbolic transformation, not the real TLS cipher.',
    ],
    title: 'HTTP and HTTPS — encrypting the wire',
    summary:
      'Switch between plain HTTP and TLS-protected HTTPS and see what an on-path attacker observes, plus what certificate validation actually guarantees.',
    tags: ['TLS', 'HTTPS', 'certificates', 'MITM', 'HSTS'],
    overview: [
      'HTTP sends requests and responses as plain strings. Anyone on the path can read the destination, path, headers, cookies and body, and can rewrite them, for example by injecting JavaScript or swapping links.',
      'HTTPS runs HTTP over TLS. TLS prevents eavesdropping, detects tampering and proves that the server is genuine. Modern browsers mark anything that is not HTTPS as not secure.',
      'HTTPS protects the transport, not the application. XSS, SQL injection and authorization flaws still leak data over HTTPS. This lesson separates the transport from the application.',
    ],
    conditions: [
      'The site is served over http:// and login data or cookies travel in plain text.',
      'The network allows an on-path attacker, such as public Wi-Fi.',
      'A client or test tool ignores certificate errors (rejectUnauthorized: false, curl -k, and similar).',
      'Old protocols such as TLS 1.0/1.1 or insecure cipher suites are allowed.',
      'There is no redirect from HTTP to HTTPS and no HSTS, so the first request leaves in plain text.',
    ],
    impact: [
      'Credentials, session cookies and personal data are read as they are.',
      'Responses are rewritten, injecting fake login forms, ads or malware delivery code.',
      'The destination is replaced by an attacker server, and users type into it without noticing.',
      'Traffic is recorded and reused later in bulk.',
    ],
    mechanismCaption: 'A TLS 1.3 handshake and the traffic that follows. The certificate identifies the peer during key exchange.',
    steps: [
      {
        from: 'client',
        to: 'server',
        label: 'ClientHello',
        detail:
          'Sends supported TLS versions, cipher suites and an ephemeral key share (ECDHE). The destination host name (SNI) is sent in plain text here.',
        tone: 'info',
      },
      {
        from: 'server',
        to: 'client',
        label: 'ServerHello + certificate',
        detail:
          'The server returns its own key share. EncryptedExtensions and Certificate follow with the certificate chain (encrypted with the handshake key in TLS 1.3).',
        tone: 'info',
      },
      {
        from: 'client',
        to: 'client',
        label: 'Certificate validation',
        detail: 'Checks the signature of a trusted CA, the validity period and the host name. A failure raises a warning.',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: 'Session key established',
        detail:
          'Derives a session key for this connection only from the ECDHE shared secret. Earlier traffic cannot be decrypted later (forward secrecy).',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: 'Encrypted HTTP',
        detail: 'Requests and responses are encrypted with AEAD (such as AES-GCM), and tampering is detected during decryption.',
        tone: 'ok',
      },
      {
        from: 'attacker',
        to: null,
        label: 'Eavesdropping on the path',
        detail:
          'The attacker sees only ciphertext, IP addresses, traffic volume and timing. Reading the content and tampering do not succeed.',
        tone: 'bad',
      },
    ],
    badTitle: 'Keeping certificate validation disabled',
    badNote:
      'The traffic is encrypted, but nothing proves that the server is genuine. An attacker can accept the connection without a valid certificate.',
    goodTitle: 'Keep validation at its default and move HTTP to HTTPS',
    goodNote:
      'Also return HSTS (Strict-Transport-Security with max-age and includeSubDomains) on the server, redirect HTTP to HTTPS with 301 and use Secure cookies. Protecting the very first request requires preload registration.',
    limits: [
      'HTTPS protects the transport only. XSS, SQL injection and authorization flaws are not prevented.',
      'HSTS applies only after the first correct HTTPS response. The first visit is unprotected, and removing a preload is not easy.',
      'Disabling certificate validation makes a man-in-the-middle attack possible even though the traffic is encrypted. Encrypted does not mean safe.',
      'Even on TLS 1.3, IP addresses, traffic volume and timing remain observable. The SNI host name is also plain text; hiding it requires extensions such as ECH that are not widely deployed.',
      'Client certificates and internal CAs change how validation is configured. Add trust instead of disabling validation.',
    ],
  },
} as const

const BAD_CODE = `// 検証用に書いたまま、本番のコードに残ってしまう典型例
import https from 'node:https'

export function fetchUser(id) {
  return new Promise((resolve, reject) => {
    https
      .get(
        \`https://api.example.test/users/\${id}\`,
        {
          // 証明書エラーを握りつぶす = 相手が誰でも接続する
          rejectUnauthorized: false,
        },
        (res) => {
          let body = ''
          res.on('data', (chunk) => (body += chunk))
          res.on('end', () => resolve(JSON.parse(body)))
        },
      )
      .on('error', reject)
  })
}`

const BAD_CODE_EN = `// A test-only setting that stayed in production
import https from 'node:https'

export function fetchUser(id) {
  return new Promise((resolve, reject) => {
    https
      .get(
        \`https://api.example.test/users/\${id}\`,
        {
          // Swallowing certificate errors means connecting to anyone
          rejectUnauthorized: false,
        },
        (res) => {
          let body = ''
          res.on('data', (chunk) => (body += chunk))
          res.on('end', () => resolve(JSON.parse(body)))
        },
      )
      .on('error', reject)
  })
}`

const GOOD_CODE = `import https from 'node:https'

// 1. 証明書の検証は既定（有効）のまま。検証できない環境は、例外として明示的に扱う
export function fetchUser(id, { timeout = 5000 } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      \`https://api.example.test/users/\${id}\`,
      { timeout },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => (body += chunk))
        res.on('end', () => resolve(JSON.parse(body)))
      },
    )
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}`

const GOOD_CODE_EN = `import https from 'node:https'

// 1. Leave certificate validation at its default (enabled). Handle unverifiable environments as an explicit exception
export function fetchUser(id, { timeout = 5000 } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      \`https://api.example.test/users/\${id}\`,
      { timeout },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => (body += chunk))
        res.on('end', () => resolve(JSON.parse(body)))
      },
    )
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}`

function HttpTlsDemo({ lang }: { lang: Lang }) {
  const t = TEXT[lang]
  const [https, setHttps] = useState(false)
  const [verifyCert, setVerifyCert] = useState(true)
  const [resetKey, setResetKey] = useState(0)

  const result = evaluateTransport({ https, verifyCert, lang })

  const reset = () => {
    setHttps(false)
    setVerifyCert(true)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'http-plain',
          question: 'The page is served over plain HTTP. What can a network attacker read on the path?',
          options: [
            { id: 'all', label: 'The URL, headers and body in the clear' },
            { id: 'body', label: 'Only the body' },
            { id: 'none', label: 'Nothing: HTTP is also encrypted' },
            { id: 'tamper-only', label: 'Nothing is readable, but tampering is detectable' },
          ],
          correctId: 'all',
          explanation: 'HTTP carries the request in cleartext. The path, headers and body are all readable and can be modified along the way.',
          apply: () => {
            setHttps(false)
            setVerifyCert(true)
          },
        },
        {
          id: 'https-no-verify',
          question: 'HTTPS is on but certificate verification is off. What is the risk?',
          options: [
            { id: 'safe', label: 'Still safe: the traffic is encrypted' },
            { id: 'mitm', label: 'Encrypted, but a man in the middle can impersonate the site' },
            { id: 'plain', label: 'The traffic becomes plaintext again' },
            { id: 'slow', label: 'Only performance gets worse' },
          ],
          correctId: 'mitm',
          explanation: 'Encryption alone does not tell you whom you are talking to. Without verification, an attacker with a forged certificate can stand in the middle.',
          apply: () => {
            setHttps(true)
            setVerifyCert(false)
          },
        },
      ]
    : [
        {
          id: 'http-plain',
          question: 'ページが HTTP のまま配信されています。経路上の攻撃者は何を読めますか？',
          options: [
            { id: 'all', label: 'URL・ヘッダー・本文がそのまま' },
            { id: 'body', label: '本文だけ' },
            { id: 'none', label: '何も読めない（HTTP も暗号化される）' },
            { id: 'tamper-only', label: '読めないが改ざんは検知できる' },
          ],
          correctId: 'all',
          explanation: 'HTTP は平文で運ばれるため、リクエストのパス・ヘッダー・本文がすべて読め、途中で書き換えることもできます。',
          apply: () => {
            setHttps(false)
            setVerifyCert(true)
          },
        },
        {
          id: 'https-no-verify',
          question: 'HTTPS に切り替えたが、証明書の検証を無効にしています。何が危険ですか？',
          options: [
            { id: 'safe', label: '暗号化されているので安全' },
            { id: 'mitm', label: '暗号化されても中間者がサイトになりすませる' },
            { id: 'plain', label: '再び平文に戻る' },
            { id: 'slow', label: '遅くなるだけで安全性は同じ' },
          ],
          correctId: 'mitm',
          explanation: '暗号化だけでは接続先が本物か確認できません。検証しないと、偽の証明書を持つ攻撃者が間に入り、サイトになりすませます。',
          apply: () => {
            setHttps(true)
            setVerifyCert(false)
          },
        },
      ]
  const requestLine = 'GET /login HTTP/1.1'
  const bodyLine = 'email=alice%40example.test&password=correct-horse'

  const visible = https && verifyCert ? scramble(`${requestLine}\n${bodyLine}`) : `${requestLine}\n${bodyLine}`

  return (
    <DemoFrame title={t.demoTitle} intro={t.demoIntro}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="demo-grid">
        <Switch label={t.switchHttps} hint={t.switchHttpsHint} checked={https} onChange={setHttps} />
        <Switch
          label={t.switchVerify}
          hint={t.switchVerifyHint}
          checked={verifyCert}
          onChange={setVerifyCert}
          disabled={!https}
        />
      </div>

      <div className="browser" aria-label={t.browserLabel}>
        <div className="browser__bar">
          <span className="browser__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="browser__url">
            {https ? 'https://shop.example.test/login' : 'http://shop.example.test/login'}
          </span>
        </div>
        <div className="browser__page">
          <strong>{https ? t.browserSecure : t.browserInsecure}</strong>
          <br />
          {https ? t.encrypted : t.notEncrypted}
        </div>
      </div>

      <div className="result-box" aria-live="polite">
        <span className="result-box__label">{t.visibleLabel}</span>
        {visible}
      </div>

      <Verdict tone={result.verdict} title={result.title}>
        <p>{result.detail}</p>
      </Verdict>

      <KeyValue
        rows={[
          [t.keyHost, result.attackerSees.host],
          [t.keyPath, result.attackerSees.path],
          [t.keyBody, result.attackerSees.body],
          [t.keyTamper, result.attackerSees.tamper],
        ]}
      />

      <div className="notes">
        <p className="notes__label">{t.notesLabel}</p>
        <ul>
          {t.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </DemoFrame>
  )
}

function buildHttpTls(lang: Lang): Lesson {
  const t = TEXT[lang]

  return {
    slug: 'http-tls',
    title: t.title,
    category: 'network',
    summary: t.summary,
    tags: [...t.tags],
    overview: [...t.overview],
    conditions: [...t.conditions],
    impact: [...t.impact],
    mechanism: {
      caption: t.mechanismCaption,
      steps: t.steps.map((step) => ({ ...step })),
    },
    demo: {
      title: t.demoTitle,
      intro: t.demoIntro,
      Component: () => <HttpTlsDemo lang={lang} />,
    },
    badCode: {
      title: t.badTitle,
      lang: 'javascript',
      code: lang === 'en' ? BAD_CODE_EN : BAD_CODE,
      note: t.badNote,
    },
    goodCode: {
      title: t.goodTitle,
      lang: 'javascript',
      code: lang === 'en' ? GOOD_CODE_EN : GOOD_CODE,
      note: t.goodNote,
    },
    limits: [...t.limits],
    references: [
      {
        title: 'Transport Layer Security (TLS)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
        source: 'MDN',
      },
      {
        title: 'Strict-Transport-Security',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
        source: 'MDN',
      },
      {
        title: 'Transport Layer Security Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3',
        url: 'https://www.rfc-editor.org/rfc/rfc8446',
        source: 'RFC',
      },
    ],
    related: ['crypto-encryption', 'same-origin-cors'],
    issue: 3,
    minutes: 9,
  }
}

export const lessonJa = buildHttpTls('ja')
export const lessonEn = buildHttpTls('en')
export default lessonJa
