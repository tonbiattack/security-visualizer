import { useRef, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { Segmented, Switch, Verdict } from '../../components/controls'
import { ecSign, ecSignKeyPair, ecVerify, pbkdf2Hex, sha256Hex } from '../../lib/crypto'
import type { Lesson } from '../../types'

type Tab = 'signature' | 'hash'

const SALT_A = 'a8f3c1e29b7d4a60'
const SALT_B = '5d2e9c47f1b83a06'

function SignatureHashDemo() {
  const [tab, setTab] = useState<Tab>('signature')

  const [message, setMessage] = useState('経理部の承認により 12,000 円を送金する')
  const [signature, setSignature] = useState('')
  const [signedMessage, setSignedMessage] = useState('')
  const [tampered, setTampered] = useState(false)
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null)
  const [signBusy, setSignBusy] = useState(false)
  const keys = useRef<CryptoKeyPair | null>(null)

  const [password, setPassword] = useState('correct horse battery staple')
  const [hashRows, setHashRows] = useState<{ label: string; value: string; hint: string }[]>([])
  const [hashing, setHashing] = useState(false)

  async function getKeys(): Promise<CryptoKeyPair> {
    if (!keys.current) keys.current = await ecSignKeyPair()
    return keys.current
  }

  async function signMessage() {
    setSignBusy(true)
    setVerifyResult(null)
    try {
      const pair = await getKeys()
      const value = await ecSign(pair.privateKey, message)
      setSignature(value)
      setSignedMessage(message)
    } finally {
      setSignBusy(false)
    }
  }

  async function verifyMessage() {
    if (!keys.current || !signature) return
    const submitted = tampered ? `${signedMessage}（ただし送金先は攻撃者の口座）` : signedMessage
    const valid = await ecVerify(keys.current.publicKey, submitted, signature)
    setVerifyResult(valid)
  }

  async function runHash() {
    setHashing(true)
    try {
      const started = performance.now()
      const [plain, saltA, saltB, slow] = await Promise.all([
        sha256Hex(password),
        sha256Hex(`${SALT_A}:${password}`),
        sha256Hex(`${SALT_B}:${password}`),
        pbkdf2Hex(password, SALT_A, 600000),
      ])
      const elapsed = Math.round(performance.now() - started)
      setHashRows([
        { label: 'SHA-256（そのまま）', value: plain, hint: 'ソルト無し。同じパスワードは常に同じ値になる' },
        { label: `SHA-256（ソルト A）`, value: saltA, hint: 'ソルト A を前置してハッシュ化' },
        { label: `SHA-256（ソルト B）`, value: saltB, hint: '同じパスワードでも、ソルトが違えば別の値になる' },
        {
          label: `PBKDF2（ソルト A / 600,000 回）`,
          value: slow,
          hint: `計算に約 ${elapsed} ms。OWASP の現行推奨（PBKDF2-HMAC-SHA256 で 600,000 回）に合わせ、反復回数で総当たりのコストを上げる`,
        },
      ])
    } finally {
      setHashing(false)
    }
  }

  return (
    <DemoFrame
      title="署名とハッシュを確かめる"
      intro="ECDSA P-256 の署名で改ざん検知を、SHA-256 と PBKDF2 でパスワード保存の考え方を確認します。"
      footnote="署名鍵はこのページのメモリ上で生成します。入力内容も保存・送信しません。"
    >
      <Segmented<Tab>
        label="確かめること"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'signature', label: '電子署名と改ざん検知', detail: '秘密鍵で署名し、公開鍵で検証する' },
          { value: 'hash', label: 'ハッシュとソルト', detail: '同じパスワードが同じ値になるかを比べる' },
        ]}
      />

      {tab === 'signature' ? (
        <>
          <div className="field">
            <label className="field__label" htmlFor="sign-message">
              文書（送金指示）
            </label>
            <textarea
              id="sign-message"
              rows={2}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                setSignature('')
                setVerifyResult(null)
              }}
            />
          </div>

          <div className="demo-row">
            <Switch
              label="送信後に文書を改ざんされた状態にする"
              hint="受信者は「元の文書」と「届いた文書」を比べられないため、署名の検証に頼る"
              checked={tampered}
              onChange={setTampered}
              disabled={!signature}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--primary" onClick={signMessage} disabled={signBusy || message.trim() === ''}>
                {signBusy ? '署名中…' : '秘密鍵で署名する'}
              </button>
              <button type="button" className="btn" onClick={verifyMessage} disabled={!signature}>
                公開鍵で検証する
              </button>
            </div>
          </div>

          <div className="result-box" aria-live="polite">
            <span className="result-box__label">署名（Base64）</span>
            {signature || '—（署名すると表示されます）'}
          </div>

          {verifyResult === null ? null : verifyResult ? (
            <Verdict tone="ok" title="検証に成功 — 改ざんされていない">
              <p>届いた文書と署名が一致しました。文書は署名後に変更されていません。</p>
            </Verdict>
          ) : (
            <Verdict tone="bad" title="検証に失敗 — 改ざんを検知した">
              <p>届いた文書が署名時の内容と一致しません。受信者はこの文書を信用してはいけません。</p>
            </Verdict>
          )}

          <div className="notes">
            <p className="notes__label">署名と暗号化の違い</p>
            <ul>
              <li>暗号化は「読めなくする」。署名は「変更されていないこと」と「誰が作ったか」を示す。</li>
              <li>署名は秘密鍵で作り、公開鍵で検証する。公開鍵は配ってよい。</li>
              <li>ハッシュだけでは、攻撃者が本文とハッシュの両方を差し替えられると検知できない。</li>
            </ul>
          </div>
        </>
      ) : (
        <>
          <div className="field">
            <label className="field__label" htmlFor="hash-password">
              パスワード（例）
            </label>
            <input
              id="hash-password"
              type="text"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <p className="field__hint">実際のサービスでは、この値をそのまま保存することはありません。</p>
          </div>

          <div className="demo-row">
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              ソルトはユーザーごとにランダムに生成し、ハッシュと一緒に保存します。
            </span>
            <button type="button" className="btn btn--primary" onClick={runHash} disabled={hashing || password === ''}>
              {hashing ? '計算中…' : 'ハッシュを計算する'}
            </button>
          </div>

          {hashRows.length > 0 ? (
            <div className="table-wrap">
              <table className="matrix">
                <thead>
                  <tr>
                    <th scope="col">方法</th>
                    <th scope="col">結果</th>
                    <th scope="col">意味</th>
                  </tr>
                </thead>
                <tbody>
                  {hashRows.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td className="mono">{row.value}</td>
                      <td>{row.hint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="result-box">「ハッシュを計算する」を押すと結果が表示されます。</div>
          )}

          <Verdict tone="warn" title="速いハッシュはパスワード保存に向かない">
            <p>
              SHA-256 は高速であることが長所ですが、パスワード保存では弱点になります。総当たりが速く進むため、ソルトを付けても 1 回のハッシュでは足りません。argon2id や scrypt のように、計算コストを意図的に上げる方式を使います。
            </p>
          </Verdict>
        </>
      )}
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'crypto-signature-hash',
  title: 'ハッシュと電子署名 — 改ざんをどう見つけるか',
  category: 'crypto',
  summary: 'ハッシュの一方向性と、公開鍵暗号による電子署名を動かし、改ざん検知とパスワード保存の設計を確認します。',
  tags: ['SHA-256', 'ECDSA', '電子署名', 'ソルト', 'PBKDF2'],
  overview: [
    'ハッシュ関数は、任意の長さのデータを固定長の値（ダイジェスト）に変換します。同じ入力からは必ず同じ値になり、値から元のデータを復元することは現実的に不可能です。データの同一性チェックや、パスワードの保存に使われます。',
    'ハッシュだけでは「誰が作ったか」は分かりません。攻撃者が本文を書き換え、その本文のハッシュも一緒に差し替えれば、受け取った側は一致してしまうからです。ここで必要になるのが電子署名です。送信者は秘密鍵で署名し、受信者は公開鍵で検証します。秘密鍵を持たない人は、正しい署名を作れません。',
    'パスワードの保存では、ハッシュをそのまま使うとレインボーテーブルや総当たりに弱くなります。ユーザーごとのランダムなソルトを付け、scrypt や argon2id のような計算コストの高い方式で導出します。この教材では、署名の検証と、ソルトの有無によるハッシュの違いを実際に確かめます。',
  ],
  conditions: [
    '受け取ったデータの署名検証を省略している、または検証失敗時も処理を続けている。',
    'MD5・SHA-1 など衝突耐性が破られたハッシュを署名や整合性確認に使っている。',
    'パスワードをソルト無しの SHA-256 など、高速なハッシュ 1 回で保存している。',
    '署名鍵（秘密鍵）をクライアント側やリポジトリに置いている。',
    '「ハッシュ値が一致したから安全」と、ハッシュの出所を確認せずに判断している。',
  ],
  impact: [
    '改ざんされた文書・設定・アップデートが、正規のものとして受け入れられる。',
    'パスワードが漏洩時に短時間で復元され、他サービスへの使い回しまで被害が広がる。',
    '署名鍵が漏れると、正規の配布物を装った偽物を作られる。',
    '整合性確認の欠如により、通信経路上の改ざんに気づけない。',
  ],
  mechanism: {
    caption: '電子署名の流れ。受信者は、届いた文書と署名を公開鍵で照合する。',
    steps: [
      { from: 'user', to: 'client', label: '文書を作成', detail: '送金指示などの文書を送信者が用意する。', tone: 'info' },
      { from: 'client', to: 'client', label: 'ハッシュを計算', detail: '文書全体ではなく、固定長のダイジェストに対して署名する。', tone: 'info' },
      { from: 'client', to: 'client', label: '秘密鍵で署名', detail: 'ダイジェストを秘密鍵で署名する。秘密鍵を持つ人だけが正しい署名を作れる。', tone: 'ok' },
      { from: 'client', to: 'network', label: '文書と署名を送信', detail: '文書と署名をセットで送る。経路上で盗聴されても、署名の偽造はできない。', tone: 'ok' },
      { from: 'attacker', to: 'network', label: '文書だけを書き換える', detail: '本文を書き換えても、署名は元の文書に対応したまま。ここで不一致が生まれる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '公開鍵で検証', detail: '届いた文書からハッシュを計算し、署名を検証する。不一致なら改ざんとして拒否する。', tone: 'ok' },
    ],
  },
  demo: {
    title: '署名・検証とハッシュを動かす',
    intro: '文書を署名してから改ざんし、検証が失敗することを確認します。パスワードのハッシュとソルトも比べられます。',
    Component: SignatureHashDemo,
  },
  badCode: {
    title: 'ソルト無しの SHA-256 でパスワードを保存する',
    lang: 'javascript',
    code: `import crypto from 'node:crypto'

// 1. ソルトが無い: 同じパスワードは全ユーザーで同じハッシュになる
// 2. 高速なハッシュ 1 回: 総当たりがそのまま速い
export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex')
}

// 3. 比較が通常の === で、タイミング差が生まれる
export function verifyPassword(password, stored) {
  return hashPassword(password) === stored
}`,
    note: 'レインボーテーブルで即座に復元され得ます。パスワードには、ソルト付きで計算コストの高い方式が必要です。',
  },
  goodCode: {
    title: 'ソルト付き scrypt と定数時間比較',
    lang: 'javascript',
    code: `import crypto from 'node:crypto'

export function hashPassword(password) {
  // 1. ユーザーごとにランダムなソルトを生成して保存する
  const salt = crypto.randomBytes(16)
  const derived = crypto.scryptSync(password, salt, 32, { N: 2 ** 15, r: 8, p: 3 })
  return \`scrypt$\${salt.toString('base64')}$\${derived.toString('base64')}\`
}

export function verifyPassword(password, stored) {
  const [scheme, saltB64, hashB64] = stored.split('$')
  if (scheme !== 'scrypt') return false
  const salt = Buffer.from(saltB64, 'base64')
  const expected = Buffer.from(hashB64, 'base64')
  const actual = crypto.scryptSync(password, salt, 32, { N: 2 ** 15, r: 8, p: 3 })
  // 2. 定数時間比較で、一致する文字数から情報が漏れないようにする
  return crypto.timingSafeEqual(actual, expected)
}`,
    note: 'より新しい設計では argon2id も選択肢になります。パラメータはサーバーの性能に合わせて調整し、方式は保存形式に明記します。',
  },
  limits: [
    'デモの署名鍵はページを再読み込みすると失われます。実際の鍵管理（HSM・KMS・失効）は扱っていません。',
    'ソルトは「同じパスワードを別の値にする」ためのもので、総当たりを止めるものではありません。コストの高い方式と組み合わせます。',
    'ハッシュの衝突耐性は年々見直されます。方式の選定は、採用時点の推奨に従います。',
    '署名は「誰が署名したか」を示しますが、鍵の持ち主が本人かどうかは別の信頼の連鎖（証明書など）に依存します。',
  ],
  references: [
    { title: 'SubtleCrypto.sign()', url: 'https://developer.mozilla.org/ja/docs/Web/API/SubtleCrypto/sign', source: 'MDN' },
    { title: 'SubtleCrypto.digest()', url: 'https://developer.mozilla.org/ja/docs/Web/API/SubtleCrypto/digest', source: 'MDN' },
    { title: 'Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'RFC 5480: ECC Subject Public Key Information', url: 'https://www.rfc-editor.org/rfc/rfc5480', source: 'RFC' },
  ],
  related: ['crypto-encryption', 'http-tls'],
  issue: 2,
  minutes: 9,
}

export default lesson

