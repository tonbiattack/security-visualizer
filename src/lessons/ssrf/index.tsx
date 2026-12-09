import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { TARGETS, evaluateFetch } from '../../lib/ssrf'
import type { Lesson } from '../../types'

function SsrfDemo() {
  const [url, setUrl] = useState(TARGETS[0].url)
  const [targetId, setTargetId] = useState(TARGETS[0].id)
  const [allowlist, setAllowlist] = useState(false)
  const [networkIsolation, setNetworkIsolation] = useState(false)

  const target = TARGETS.find((item) => item.url === url)
  const outcome = evaluateFetch(url, { allowlist, networkIsolation })

  const tone = outcome.verdict === 'bad' ? 'bad' : outcome.verdict === 'blocked' ? 'warn' : 'ok'
  const title =
    outcome.verdict === 'bad'
      ? '内部ホストに到達してしまう'
      : outcome.verdict === 'blocked'
        ? '接続の手前で止まった'
        : '公開ホストへ接続した'

  return (
    <DemoFrame
      title="画像 URL を取得する機能を悪用する"
      intro="利用者が指定した URL から画像を取得する機能を想定します。取得先を選ぶか URL を自由に入力し、防御を切り替えて、サーバーがどこまで到達するかを確認します。"
      footnote="実際のネットワークへは接続しません。到達可否は教材用のモデルで判定しています。"
    >
      <div className="field">
        <label className="field__label" htmlFor="ssrf-target">
          利用者が指定する URL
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
              {item.label} — {item.url}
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
          {target?.note ?? '自由に入力できます。169.254.169.254 や 10.x / 127.x などは内部として扱います。'}
        </p>
      </div>

      <div className="demo-grid">
        <Switch
          label="接続先を許可リストで制限する"
          hint="公開ホストとして登録したものだけに接続を許す"
          checked={allowlist}
          onChange={setAllowlist}
        />
        <Switch
          label="サーバーを内部ネットワークから分離する"
          hint="名前解決ができても、経路が無ければ到達できない"
          checked={networkIsolation}
          onChange={setNetworkIsolation}
        />
      </div>

      <Verdict tone={tone} title={title}>
        <p>{outcome.explanation}</p>
      </Verdict>

      <KeyValue
        rows={[
          { key: 'ホスト名', value: outcome.host || '（解釈できません）' },
          { key: '解決された IP', value: outcome.ip ?? '—' },
          { key: '内部ネットワーク', value: outcome.internal ? '該当する' : '該当しない' },
          {
            key: '拒否された理由',
            value:
              outcome.blockedBy === 'allowlist'
                ? '許可リストに無い'
                : outcome.blockedBy === 'network-isolation'
                  ? '内部ネットワークへ経路が無い'
                  : outcome.blockedBy === 'scheme'
                    ? 'http / https 以外'
                    : '—',
          },
        ]}
      />

      <div className="notes">
        <p className="notes__label">SSRF で狙われる場所</p>
        <ul>
          <li>クラウドのメタデータサービス（169.254.169.254）に置かれた一時認証情報。</li>
          <li>インターネットから直接は届かない社内 API・管理画面・データベースの管理ポート。</li>
          <li>同じサーバー上の localhost で待ち受ける管理用エンドポイント。</li>
          <li>URL の検証をすり抜ける表現（10 進表記の IP、リダイレクト、DNS リバインディングなど）。</li>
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
    { title: 'SSRF', url: 'https://developer.mozilla.org/en-US/docs/Glossary/SSRF', source: 'MDN' },
    { title: 'OWASP Top 10: SSRF (A10:2021)', url: 'https://owasp.org/Top10/A10_2021-Server-Side_Request_Forgery_%28SSRF%29/', source: 'OWASP' },
    { title: 'RFC 6890: Special-Purpose IP Address Registries', url: 'https://www.rfc-editor.org/rfc/rfc6890', source: 'RFC' },
  ],
  related: ['csp-clickjacking', 'sql-injection'],
  issue: 5,
  minutes: 8,
}

export default lesson
