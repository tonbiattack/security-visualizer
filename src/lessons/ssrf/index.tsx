import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { TARGETS, evaluateFetch } from '../../lib/ssrf'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

const DEMO_JA = {
  title: '画像 URL を取得する機能を悪用する',
  intro:
    '利用者が指定した URL から画像を取得する機能を想定します。取得先を選ぶか URL を自由に入力し、防御を切り替えて、サーバーがどこまで到達するかを確認します。',
  footnote: '実際のネットワークへは接続しません。到達可否は教材用のモデルで判定しています。',
  urlLabel: '利用者が指定する URL',
  freeHint:
    '自由に入力できます。169.254.169.254 や 10.x / 127.x などは内部として扱います。',
  allowlistLabel: '接続先を許可リストで制限する',
  allowlistHint: '公開ホストとして登録したものだけに接続を許す',
  isolationLabel: 'サーバーを内部ネットワークから分離する',
  isolationHint: '名前解決ができても、経路が無ければ到達できない',
  badTitle: '内部ホストに到達してしまう',
  blockedTitle: '接続の手前で止まった',
  okTitle: '公開ホストへ接続した',
  rowHost: 'ホスト名',
  rowIp: '解決された IP',
  rowInternal: '内部ネットワーク',
  rowBlocked: '拒否された理由',
  hostUnknown: '（解釈できません）',
  internalYes: '該当する',
  internalNo: '該当しない',
  blockedAllowlist: '許可リストに無い',
  blockedIsolation: '内部ネットワークへ経路が無い',
  blockedScheme: 'http / https 以外',
  none: '—',
  notesLabel: 'SSRF で狙われる場所',
  notes: [
    'クラウドのメタデータサービス（169.254.169.254）に置かれた一時認証情報。',
    'インターネットから直接は届かない社内 API・管理画面・データベースの管理ポート。',
    '同じサーバー上の localhost で待ち受ける管理用エンドポイント。',
    'URL の検証をすり抜ける表現（10 進表記の IP、リダイレクト、DNS リバインディングなど）。',
  ],
}

const DEMO_EN: typeof DEMO_JA = {
  title: 'Abusing an image-fetch feature',
  intro:
    'Imagine a feature that fetches an image from a URL the user supplies. Pick a target or type any URL, toggle the defenses and see how far the server can reach.',
  footnote: 'No real network connection is made. Reachability is judged by a model built for the lesson.',
  urlLabel: 'URL supplied by the user',
  freeHint: 'Any value is accepted. 169.254.169.254, 10.x and 127.x are treated as internal.',
  allowlistLabel: 'Restrict destinations with an allowlist',
  allowlistHint: 'Allow connections only to hosts registered as public',
  isolationLabel: 'Isolate the server from the internal network',
  isolationHint: 'Even if the name resolves, there is no route to reach it',
  badTitle: 'The internal host is reachable',
  blockedTitle: 'Stopped before connecting',
  okTitle: 'Connected to a public host',
  rowHost: 'Host name',
  rowIp: 'Resolved IP',
  rowInternal: 'Internal network',
  rowBlocked: 'Reason for rejection',
  hostUnknown: '(cannot be parsed)',
  internalYes: 'Yes',
  internalNo: 'No',
  blockedAllowlist: 'Not on the allowlist',
  blockedIsolation: 'No route to the internal network',
  blockedScheme: 'Not http / https',
  none: '—',
  notesLabel: 'What SSRF is used to reach',
  notes: [
    'Temporary credentials kept in the cloud metadata service (169.254.169.254).',
    'Internal APIs, admin screens and database admin ports not reachable from the internet.',
    'Admin endpoints listening on localhost on the same server.',
    'Representations that slip past URL checks (decimal IPs, redirects, DNS rebinding and similar).',
  ],
}

function SsrfDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? DEMO_EN : DEMO_JA
  const [url, setUrl] = useState(TARGETS[0].url)
  const [targetId, setTargetId] = useState(TARGETS[0].id)
  const [allowlist, setAllowlist] = useState(false)
  const [networkIsolation, setNetworkIsolation] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const target = TARGETS.find((item) => item.url === url)
  const outcome = evaluateFetch(url, { allowlist, networkIsolation }, lang)

  const selectTarget = (id: string) => {
    const next = TARGETS.find((item) => item.id === id) ?? TARGETS[0]
    setTargetId(next.id)
    setUrl(next.url)
  }

  const reset = () => {
    setTargetId(TARGETS[0].id)
    setUrl(TARGETS[0].url)
    setAllowlist(false)
    setNetworkIsolation(false)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'ssrf-metadata',
          question: 'There is no allowlist and no network isolation. The app fetches http://169.254.169.254/latest/meta-data/. What happens?',
          options: [
            { id: 'reachable', label: 'The internal metadata endpoint is reached' },
            { id: 'blocked', label: 'The scheme is rejected' },
            { id: 'allowlist', label: 'The allowlist blocks it' },
            { id: 'public', label: 'It returns the public page as usual' },
          ],
          correctId: 'reachable',
          explanation: 'The metadata endpoint is an internal address and nothing blocks it, so the app fetches it and exposes credentials.',
          apply: () => {
            selectTarget('metadata')
            setAllowlist(false)
            setNetworkIsolation(false)
          },
        },
        {
          id: 'ssrf-allowlist',
          question: 'An allowlist of public hosts is on. Does it block http://internal.example.local?',
          options: [
            { id: 'blocked', label: 'Yes, the allowlist blocks it' },
            { id: 'reachable', label: 'No, it still reaches the internal host' },
            { id: 'scheme', label: 'The scheme check blocks it' },
            { id: 'isolation', label: 'Only network isolation blocks it' },
          ],
          correctId: 'blocked',
          explanation: 'The host is not on the allowlist, so the request is blocked before it is sent. The order of checks matters when URLs are changed later.',
          apply: () => {
            selectTarget('internal-api')
            setAllowlist(true)
            setNetworkIsolation(false)
          },
        },
        {
          id: 'ssrf-file-scheme',
          question: 'The URL is file:///etc/passwd and no network isolation is on. What happens?',
          options: [
            { id: 'blocked', label: 'The scheme is rejected' },
            { id: 'reachable', label: 'The file is read' },
            { id: 'allowlist', label: 'The allowlist blocks it' },
            { id: 'public', label: 'It is treated as a public host' },
          ],
          correctId: 'blocked',
          explanation: 'Only http and https are accepted; other schemes such as file: are rejected before any fetch.',
          apply: () => {
            setTargetId('')
            setUrl('file:///etc/passwd')
            setAllowlist(false)
            setNetworkIsolation(false)
          },
        },
      ]
    : [
        {
          id: 'ssrf-metadata',
          question: '許可リストもネットワーク分離も無しで、http://169.254.169.254/latest/meta-data/ を取得します。何が起きますか？',
          options: [
            { id: 'reachable', label: '内部のメタデータエンドポイントに到達する' },
            { id: 'blocked', label: 'スキームが拒否される' },
            { id: 'allowlist', label: '許可リストが遮断する' },
            { id: 'public', label: '通常の公開ページが返る' },
          ],
          correctId: 'reachable',
          explanation: 'メタデータエンドポイントは内部アドレスで、遮断する仕組みが無いため取得され、認証情報が露出します。',
          apply: () => {
            selectTarget('metadata')
            setAllowlist(false)
            setNetworkIsolation(false)
          },
        },
        {
          id: 'ssrf-allowlist',
          question: '公開ホストの許可リストを有効にしました。http://internal.example.local は遮断されますか？',
          options: [
            { id: 'blocked', label: '遮断される：許可リストに無い' },
            { id: 'reachable', label: '遮断されない：内部ホストに届く' },
            { id: 'scheme', label: 'スキーム検査で遮断される' },
            { id: 'isolation', label: 'ネットワーク分離だけが遮断できる' },
          ],
          correctId: 'blocked',
          explanation: 'ホストが許可リストに無いため、送信前に遮断されます。URL が後から書き換わる場合の確認順序が重要です。',
          apply: () => {
            selectTarget('internal-api')
            setAllowlist(true)
            setNetworkIsolation(false)
          },
        },
        {
          id: 'ssrf-file-scheme',
          question: 'URL が file:///etc/passwd で、ネットワーク分離は無しです。何が起きますか？',
          options: [
            { id: 'blocked', label: 'スキームが拒否される' },
            { id: 'reachable', label: 'ファイルが読まれる' },
            { id: 'allowlist', label: '許可リストが遮断する' },
            { id: 'public', label: '公開ホストとして扱われる' },
          ],
          correctId: 'blocked',
          explanation: 'http と https だけを受け付け、file: などのスキームは取得の前に拒否されます。',
          apply: () => {
            setTargetId('')
            setUrl('file:///etc/passwd')
            setAllowlist(false)
            setNetworkIsolation(false)
          },
        },
      ]

  const tone = outcome.verdict === 'bad' ? 'bad' : outcome.verdict === 'blocked' ? 'warn' : 'ok'
  const title =
    outcome.verdict === 'bad'
      ? t.badTitle
      : outcome.verdict === 'blocked'
        ? t.blockedTitle
        : t.okTitle

  return (
    <DemoFrame title={t.title} intro={t.intro} footnote={t.footnote}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="field">
        <label className="field__label" htmlFor="ssrf-target">
          {t.urlLabel}
        </label>
        <select
          id="ssrf-target"
          value={targetId}
          onChange={(event) => {
            const next = TARGETS.find((item) => item.id === event.target.value) ?? TARGETS[0]
            setTargetId(next.id)
            setUrl(next.url)
          }}
        >
          {TARGETS.map((item) => (
            <option key={item.id} value={item.id}>
              {lang === 'en' ? item.labelEn : item.label} — {item.url}
            </option>
          ))}
        </select>
        <input
          id="ssrf-url"
          type="text"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
        <p className="field__hint">
          {target ? (lang === 'en' ? target.noteEn : target.note) : t.freeHint}
        </p>
      </div>

      <div className="demo-grid">
        <Switch
          label={t.allowlistLabel}
          hint={t.allowlistHint}
          checked={allowlist}
          onChange={setAllowlist}
        />
        <Switch
          label={t.isolationLabel}
          hint={t.isolationHint}
          checked={networkIsolation}
          onChange={setNetworkIsolation}
        />
      </div>

      <Verdict tone={tone} title={title}>
        <p>{outcome.explanation}</p>
      </Verdict>

      <KeyValue
        rows={[
          { key: t.rowHost, value: outcome.host || t.hostUnknown },
          { key: t.rowIp, value: outcome.ip ?? '—' },
          { key: t.rowInternal, value: outcome.internal ? t.internalYes : t.internalNo },
          {
            key: t.rowBlocked,
            value:
              outcome.blockedBy === 'allowlist'
                ? t.blockedAllowlist
                : outcome.blockedBy === 'network-isolation'
                  ? t.blockedIsolation
                  : outcome.blockedBy === 'scheme'
                    ? t.blockedScheme
                    : t.none,
          },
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

const lesson: Lesson = {
  slug: 'ssrf',
  title: 'SSRF — サーバーを内部ネットワークへの踏み台にする',
  category: 'appsec',
  summary: '利用者が指定した URL をサーバーに取得させる機能で、公開ホストと内部ホストの到達可否がどう変わるかを比べ、許可リストとネットワーク分離の効果を確認します。',
  tags: ['SSRF', '許可リスト', 'メタデータ', 'ネットワーク分離', 'URL検証'],
  overview: [
    'SSRF（Server-Side Request Forgery）は、サーバーに用意された「外部の URL を取得する機能」を悪用し、攻撃者からは直接届かない内部のサービスへリクエストを送らせる攻撃です。画像の取得、URL のプレビュー、Webhook の送信、ファイルの取り込みなど、サーバーが代理で通信する機能が入口になります。',
    '代表的な標的は、クラウドのメタデータサービス（169.254.169.254）です。一時的な認証情報が取得できれば、その権限でクラウド資源を操作されます。社内 API、管理画面、データベースの管理ポートも標的になります。',
    '対策は、URL の文字列だけを見て判断しないことです。接続先を許可リストで限定し、リダイレクトの追跡を制限し、名前解決後の IP を確認し、サーバー自体を内部ネットワークから分離します。多層の防御が必要です。',
  ],
  conditions: [
    '利用者が指定した URL を、サーバーがそのまま取得している。',
    'URL の検証が「http で始まるか」「localhost を含まないか」といった文字列の検査だけになっている。',
    'リダイレクトを自動で追跡し、転送先の検証をしていない。',
    '取得した内容を、そのまま利用者へ返している（内部情報の読み出し）。',
    'サーバーが内部ネットワークに接続でき、メタデータサービスにも到達できる。',
  ],
  impact: [
    'クラウドの一時認証情報が盗まれ、アカウント内の資源を操作される。',
    '社内 API や管理画面の情報が読み出され、認証を迂回される。',
    '内部ポートの探索により、ネットワーク構成が推測される。',
    '取得した内容が利用者に返る場合、内部の文書や設定がそのまま露出する。',
  ],
  mechanism: {
    caption: '利用者が渡した URL をサーバーが取得することで、外部から届かない内部ホストへ到達する。',
    steps: [
      { from: 'attacker', to: 'attacker', label: '内部 URL を用意', detail: 'メタデータや社内 API の URL を、画像 URL の欄に指定する。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: '正規の機能に入力', detail: '画像の取り込みなど、サーバーが取得する機能を利用する。' },
      { from: 'client', to: 'server', label: 'サーバーへ依頼', detail: '利用者のリクエストとして、URL がサーバーに渡る。' },
      { from: 'server', to: 'server', label: 'サーバーが取得', detail: 'サーバーの権限と経路で、内部ホストへリクエストが送られる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '内部の応答を受け取る', detail: '認証情報や内部の文書が、サーバーの応答に含まれる。', tone: 'bad' },
      { from: 'server', to: 'attacker', label: '内容を返す', detail: '取得結果が画像として、またはエラーとして利用者に返る。', tone: 'bad' },
    ],
  },
  demo: {
    title: '取得先と防御を切り替える',
    intro: '公開ホストと内部ホストを選び、許可リストとネットワーク分離の有無で到達可否がどう変わるかを確認します。',
    Component: SsrfDemo,
  },
  badCode: {
    title: '利用者が指定した URL をそのまま取得する',
    lang: 'javascript',
    code: `app.post('/avatar', async (req, res) => {
  const { imageUrl } = req.body

  // 文字列の検査だけでは、内部アドレスへの到達を防げない
  if (!imageUrl.startsWith('http')) {
    return res.status(400).json({ error: 'invalid url' })
  }

  const response = await fetch(imageUrl)             // リダイレクトも自動で追跡する
  const buffer = Buffer.from(await response.arrayBuffer())
  res.type(response.headers.get('content-type') ?? 'image/png').send(buffer)
})`,
    note: 'imageUrl に「http://169.254.169.254/latest/meta-data/...」を渡すと、サーバーが内部のメタデータを取得し、その内容が返ります。',
  },
  goodCode: {
    title: '許可リストと分離で接続先を限定する',
    lang: 'javascript',
    code: `const ALLOWED_HOSTS = new Set(['api.example.com', 'cdn.example.net'])

app.post('/avatar', async (req, res) => {
  const url = new URL(req.body.imageUrl)
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return res.status(400).json({ error: 'host not allowed' })
  }

  // リダイレクトは追跡しない。取得した内容もそのまま返さない
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(3000) })
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    return res.status(502).json({ error: 'fetch failed' })
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  res.type('image/png').send(buffer)
})`,
    note: '許可リストはホスト名だけでなく、名前解決後の IP も確認します。サーバーを内部ネットワークから分離し、メタデータサービスへの到達を塞ぎます。',
  },
  limits: [
    'この教材は固定の到達可否モデルで説明しており、実際のネットワーク通信は行いません。',
    '文字列の検査（localhost や 169.254 を含むか）は、10 進表記・IPv6・リダイレクト・DNS リバインディングで回避されます。',
    '許可リストは、名前解決後の IP を確認しないと、DNS の応答を差し替えられて突破されます。',
    '取得した内容をそのまま返す設計は、内部情報の露出につながります。内容の種類を検証し、必要なら別ホストに保存します。',
    'クラウド側の設定（インスタンスメタデータのバージョン、IAM の最小権限）も併せて見直します。',
  ],
  references: [
    { title: 'Server-Side Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'SSRF', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html', source: 'MDN' },
    { title: 'OWASP Top 10: SSRF (A10:2021)', url: 'https://owasp.org/Top10/A10_2021-Server-Side_Request_Forgery_%28SSRF%29/', source: 'OWASP' },
    { title: 'RFC 6890: Special-Purpose IP Address Registries', url: 'https://www.rfc-editor.org/rfc/rfc6890', source: 'RFC' },
  ],
  related: ['csp-clickjacking', 'sql-injection'],
  issue: 5,
  minutes: 8,
}

export const lessonEn: Lesson = {
  ...lesson,
  title: 'SSRF — turning the server into a stepping stone into the internal network',
  summary:
    'A feature that fetches a user-supplied URL shows how reachability differs for public and internal hosts, and how an allowlist and network isolation change the result.',
  tags: ['SSRF', 'Allowlists', 'Metadata', 'Network isolation', 'URL validation'],
  overview: [
    'SSRF (Server-Side Request Forgery) abuses a feature that fetches external URLs on the server to send requests to internal services the attacker cannot reach directly. Image fetching, URL previews, webhooks and file imports are all entry points where the server communicates on the user’s behalf.',
    'The classic target is the cloud metadata service (169.254.169.254). If temporary credentials can be read, the attacker can act on cloud resources with that role. Internal APIs, admin screens and database admin ports are targets too.',
    'Do not judge by the URL string alone. Restrict destinations with an allowlist, limit redirect following, check the resolved IP, and isolate the server from the internal network. Layered defenses are required.',
  ],
  conditions: [
    'The server fetches a URL supplied by the user as-is.',
    'Validation only inspects the string, such as "starts with http" or "does not contain localhost".',
    'Redirects are followed automatically without validating the destination.',
    'The fetched content is returned to the user as-is (reading internal data).',
    'The server can reach the internal network and the metadata service.',
  ],
  impact: [
    'Cloud temporary credentials are stolen and resources in the account are operated.',
    'Internal APIs and admin screens are read, bypassing authentication.',
    'Internal port scanning reveals the network layout.',
    'When fetched content returns to the user, internal documents and configuration are exposed as-is.',
  ],
  mechanism: {
    caption: 'The server fetching a user-supplied URL reaches internal hosts that are unreachable from outside.',
    steps: [
      { from: 'attacker', to: 'attacker', label: 'Prepare an internal URL', detail: 'Put a metadata or internal API URL into the image URL field.', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'Use the legitimate feature', detail: 'Use a feature where the server fetches, such as an image import.' },
      { from: 'client', to: 'server', label: 'Ask the server', detail: 'The URL reaches the server as part of the user request.' },
      { from: 'server', to: 'server', label: 'The server fetches', detail: 'With its privileges and routes, it sends a request to the internal host.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'Receive the internal response', detail: 'Credentials or internal documents end up in the server response.', tone: 'bad' },
      { from: 'server', to: 'attacker', label: 'Return the content', detail: 'The result comes back as an image or as an error.', tone: 'bad' },
    ],
  },
  demo: {
    Component: SsrfDemo,
    title: 'Switch the destination and the defenses',
    intro: 'Pick a public or internal host and compare reachability with and without the allowlist and network isolation.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Fetching the user-supplied URL as-is',
    code: `app.post('/avatar', async (req, res) => {
  const { imageUrl } = req.body

  // A string check alone cannot prevent reaching internal addresses
  if (!imageUrl.startsWith('http')) {
    return res.status(400).json({ error: 'invalid url' })
  }

  const response = await fetch(imageUrl)             // also follows redirects automatically
  const buffer = Buffer.from(await response.arrayBuffer())
  res.type(response.headers.get('content-type') ?? 'image/png').send(buffer)
})`,
    note: 'Passing "http://169.254.169.254/latest/meta-data/..." makes the server fetch internal metadata and return it.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Limit destinations with an allowlist and isolation',
    code: `const ALLOWED_HOSTS = new Set(['api.example.com', 'cdn.example.net'])

app.post('/avatar', async (req, res) => {
  const url = new URL(req.body.imageUrl)
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return res.status(400).json({ error: 'host not allowed' })
  }

  // Do not follow redirects. Do not return fetched content as-is either
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(3000) })
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    return res.status(502).json({ error: 'fetch failed' })
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  res.type('image/png').send(buffer)
})`,
    note: 'Check the resolved IP, not just the host name. Isolate the server from the internal network so the metadata service is unreachable.',
  },
  limits: [
    'This lesson explains a fixed reachability model and makes no real network calls.',
    'String checks (does it contain localhost or 169.254) are bypassed by decimal notation, IPv6, redirects and DNS rebinding.',
    'An allowlist that does not check the resolved IP is bypassed by swapping the DNS response.',
    'Returning fetched content as-is leaks internal data. Validate the content type and store it elsewhere if needed.',
    'Review cloud-side settings too: the instance metadata version and least-privilege IAM.',
  ],
}

export default lesson
