import { useRef, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { Segmented, Verdict } from '../../components/controls'
import { aesGcmDecrypt, aesGcmEncrypt, rsaDecrypt, rsaEncrypt, rsaKeyPair } from '../../lib/crypto'
import type { Lesson } from '../../types'

type Mode = 'symmetric' | 'public'

const DEMO_KEY = 'visualizer-demo-key'

function CryptoDemo() {
  const [mode, setMode] = useState<Mode>('symmetric')
  const [message, setMessage] = useState('会議は 15 時からです。資料は共有フォルダに置きました。')
  const [iv, setIv] = useState('')
  const [cipher, setCipher] = useState('')
  const [plain, setPlain] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const keyPair = useRef<CryptoKeyPair | null>(null)

  async function getKeyPair(): Promise<CryptoKeyPair> {
    const existing = keyPair.current
    if (existing) return existing
    const pair = await rsaKeyPair()
    keyPair.current = pair
    return pair
  }

  async function runSymmetric() {
    setState('busy')
    setError('')
    setNote('')
    try {
      const { iv: nextIv, ciphertext } = await aesGcmEncrypt(DEMO_KEY, message)
      setIv(nextIv)
      setCipher(ciphertext)
      const decrypted = await aesGcmDecrypt(DEMO_KEY, nextIv, ciphertext)
      setPlain(decrypted)
      setState('idle')
      setNote('同じ鍵で復号できました。ただし、この鍵を相手にどう安全に渡すかが別問題として残ります。')
    } catch {
      setState('error')
      setError('暗号化または復号に失敗しました。')
    }
  }

  async function runPublic() {
    setState('busy')
    setError('')
    setNote('')
    try {
      const pair = await getKeyPair()
      const ciphertext = await rsaEncrypt(pair.publicKey, message)
      setIv('')
      setCipher(ciphertext)
      const decrypted = await rsaDecrypt(pair.privateKey, ciphertext)
      setPlain(decrypted)
      setState('idle')
      setNote('公開鍵は「暗号化する鍵」、秘密鍵は「復号する鍵」です。公開鍵は配っても復号には使えません。')
    } catch {
      setState('error')
      setError('公開鍵暗号の処理に失敗しました。')
    }
  }

  async function tryDecryptWithPublicKey() {
    if (!keyPair.current || !cipher) return
    setError('')
    setNote('')
    try {
      // 型は同じ CryptoKey だが、公開鍵では復号できない（RSA-OAEP の用途が違うため）
      await rsaDecrypt(keyPair.current.publicKey, cipher)
      setState('error')
      setError('公開鍵で復号できてしまいました。これは想定外です。')
    } catch {
      setState('idle')
      setNote('公開鍵では復号できませんでした。復号できるのは秘密鍵だけです。')
    }
  }

  return (
    <DemoFrame
      title="暗号化して、復号する"
      intro="実際の Web Crypto API（AES-GCM と RSA-OAEP）を使います。鍵の受け渡しにどんな問題があるかに注目してください。"
      footnote="入力した文章と生成した鍵は、このページのメモリ上だけで扱います。保存も送信もしません。"
    >
      <Segmented<Mode>
        label="暗号方式"
        value={mode}
        onChange={(next) => {
          setMode(next)
          setIv('')
          setCipher('')
          setPlain('')
          setState('idle')
          setError('')
          setNote('')
        }}
        options={[
          { value: 'symmetric', label: '共通鍵暗号', detail: 'AES-GCM（1つの鍵で暗号化と復号）' },
          { value: 'public', label: '公開鍵暗号', detail: 'RSA-OAEP（公開鍵で暗号化、秘密鍵で復号）' },
        ]}
      />

      <div className="field">
        <label className="field__label" htmlFor="crypto-message">
          平文（ここに入力した文章を暗号化します）
        </label>
        <textarea
          id="crypto-message"
          rows={2}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={60}
        />
        <p className="field__hint">
          {message.length} / 60 文字。RSA-OAEP（2048 ビット）で暗号化できるのは約 190 バイトまでで、日本語は 1 文字 3 バイトです。
        </p>
      </div>

      <div className="demo-row">
        <div className="steps-inline">
          <span>平文</span>
          <span aria-hidden="true">→</span>
          <span>{mode === 'symmetric' ? '共有鍵で暗号化' : '公開鍵で暗号化'}</span>
          <span aria-hidden="true">→</span>
          <span>暗号文</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--primary" onClick={mode === 'symmetric' ? runSymmetric : runPublic} disabled={state === 'busy' || message.trim() === ''}>
            {state === 'busy' ? '処理中…' : '暗号化する'}
          </button>
          {mode === 'public' ? (
            <button type="button" className="btn" onClick={tryDecryptWithPublicKey} disabled={!cipher}>
              公開鍵で復号を試す
            </button>
          ) : null}
        </div>
      </div>

      <div className="result-box" aria-live="polite">
        <span className="result-box__label">
          暗号文（Base64）{mode === 'symmetric' && iv ? ` — IV: ${iv}` : ''}
        </span>
        {cipher || '—'}
      </div>
      <div className="result-box result-box--ok" aria-live="polite">
        <span className="result-box__label">復号した結果</span>
        {plain || '—'}
      </div>

      {error ? (
        <Verdict tone="bad" title="処理できませんでした">
          <p>{error}</p>
        </Verdict>
      ) : null}
      {note ? (
        <Verdict tone="info" title="何が起きているか">
          <p>{note}</p>
        </Verdict>
      ) : null}
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'crypto-encryption',
  title: '共通鍵暗号と公開鍵暗号 — 鍵の受け渡しという難所',
  category: 'crypto',
  summary: '同じ鍵で暗号化・復号する共通鍵暗号と、公開鍵で暗号化して秘密鍵で復号する公開鍵暗号を実際に動かし、鍵配送問題を確認します。',
  tags: ['AES-GCM', 'RSA-OAEP', '鍵配送', 'ハイブリッド暗号'],
  overview: [
    '暗号化は「読めない形に変える」操作ですが、方式によって鍵の持ち方が変わります。共通鍵暗号は、暗号化と復号に同じ鍵を使います。高速で、大量のデータに向きます。代表は AES で、現在は改ざん検知を兼ねる GCM などの認証付き暗号が推奨されます。',
    '公開鍵暗号は、暗号化に使う公開鍵と、復号に使う秘密鍵を分けます。公開鍵は誰に配ってもよく、秘密鍵だけを自分で守ればよい。これで「鍵をどう渡すか」という問題（鍵配送問題）の一部が解けます。ただし公開鍵暗号は遅く、扱えるデータ量も小さい。',
    '実際の TLS などは両者を組み合わせます（ハイブリッド）。公開鍵暗号でセッション鍵を安全に共有し、以降の通信は高速な共通鍵暗号で行う、という形です。この教材では、両方式を動かして「何が守れて、何が残るか」を確かめます。',
  ],
  conditions: [
    '暗号化したデータと鍵を同じ場所（同じ DB・同じ設定ファイル・同じクライアント）に置いている。',
    'パスワードをそのまま鍵にしている、または単純なハッシュ 1 回で鍵を導出している。',
    'ECB モードのように、同じ平文が同じ暗号文になる方式を使っている。',
    '初期化ベクトル（IV / nonce）を固定・再利用している。',
    'ブラウザに埋め込んだ鍵で「サーバーからの通信を暗号化」している（誰でも鍵を取り出せる）。',
  ],
  impact: [
    '復号鍵が漏れると、保存したデータがまとめて読まれる。',
    '同じ鍵の使い回しにより、1 か所の漏洩が他のシステムにも波及する。',
    '認証付き暗号でない場合、暗号文を書き換えられても気づかない（改ざん・ビット反転攻撃）。',
    'IV / nonce の再利用により、鍵ストリームが重複して平文の XOR が漏れ、GCM では認証鍵まで回復されて改ざん検知が破られる（同一性の比較にとどまらない）。',
  ],
  mechanism: {
    caption: '共通鍵暗号で通信する流れ。暗号化自体は強くても、鍵を渡す経路が弱点になる。',
    steps: [
      { from: 'user', to: 'client', label: '平文を入力', detail: '端末上で文章を作る。この時点では誰でも読める。', tone: 'info' },
      { from: 'client', to: 'client', label: '共有鍵で暗号化', detail: 'AES-GCM で暗号化し、IV と認証タグを付ける。同じ鍵が無いと復号できない。', tone: 'ok' },
      { from: 'client', to: 'network', label: '暗号文を送信', detail: '経路上を流れるのは暗号文。盗聴されても内容は読めない。', tone: 'ok' },
      { from: 'network', to: 'server', label: 'サーバーが受信', detail: '受け取った暗号文を、同じ共有鍵で復号する。', tone: 'ok' },
      { from: 'client', to: 'server', label: '共有鍵を渡す', detail: '復号のために鍵を送る必要がある。この経路を盗聴されると、暗号化の意味が失われる。', tone: 'bad' },
      { from: 'attacker', to: null, label: '鍵を入手して復号', detail: '共有鍵が漏れれば、以降の通信も保存済みの暗号文も復号できる。', tone: 'bad' },
    ],
  },
  demo: {
    title: '暗号化と復号を実行する',
    intro: '共通鍵（AES-GCM）と公開鍵（RSA-OAEP）を切り替え、暗号文と復号結果を確認します。',
    Component: CryptoDemo,
  },
  badCode: {
    title: 'パスワードをそのまま鍵にし、ECB で暗号化する',
    lang: 'javascript',
    code: `import crypto from 'node:crypto'

// 1. パスワードをそのまま鍵にしている（エントロピー不足・ソルト無し）
const key = Buffer.from('secret-password', 'utf8') // 16 バイトだが、推測可能な低エントロピー

export function encrypt(plaintext) {
  // 2. ECB は同じ平文ブロックが同じ暗号文になり、IV も持たない
  const cipher = crypto.createCipheriv('aes-128-ecb', key.subarray(0, 16), null)
  return Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]).toString('base64')
}

// 3. 認証タグが無いため、暗号文の改ざんを検知できない`,
    note: '鍵長は足りていても、推測しやすいパスワード由来の鍵は総当たりに弱い。ECB はパターンが漏れ、認証タグが無いため改ざんも検知できません。',
  },
  goodCode: {
    title: '鍵導出 + AES-256-GCM + ランダム IV',
    lang: 'javascript',
    code: `import crypto from 'node:crypto'

const ALGO = 'aes-256-gcm'

// 1. パスワードからは scrypt で鍵を導出する（ソルトは保存し、パスワードと分けて管理）
export function deriveKey(password, salt) {
  return crypto.scryptSync(password, salt, 32, { N: 2 ** 15, r: 8, p: 3 })
}

export function encrypt(plaintext, key) {
  // 2. 暗号化のたびに新しいランダム IV を作る
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(ALGO, key, iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  // 3. 認証タグも一緒に保存する（改ざん検知）
  const authTag = cipher.getAuthTag()
  return {
    iv: iv.toString('base64'),
    ciphertext: ciphertext.toString('base64'),
    authTag: authTag.toString('base64'),
  }
}

export function decrypt(payload, key) {
  const decipher = crypto.createDecipheriv(ALGO, key, Buffer.from(payload.iv, 'base64'))
  decipher.setAuthTag(Buffer.from(payload.authTag, 'base64'))
  return Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, 'base64')),
    decipher.final(), // 改ざんされていればここで例外になる
  ]).toString('utf8')
}`,
    note: '鍵は KMS やシークレットマネージャで管理し、コード・リポジトリ・クライアントには置きません。',
  },
  limits: [
    'この教材のデモは Web Crypto API を直接使っており、鍵管理（KMS・HSM・ローテーション）は扱っていません。',
    '公開鍵暗号は「暗号化」と「署名」で鍵の使い方が異なります。署名は crypto-signature-hash の教材で扱います。',
    '暗号化できても、復号した後の表示・ログ・バックアップで漏れることがあります。保存場所全体で考えます。',
    '方式の選択（AES-GCM か ChaCha20-Poly1305 か等）は環境依存です。自前実装は避け、監査されたライブラリを使います。',
  ],
  references: [
    { title: 'SubtleCrypto', url: 'https://developer.mozilla.org/ja/docs/Web/API/SubtleCrypto', source: 'MDN' },
    { title: 'AES-GCM', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams', source: 'MDN' },
    { title: 'Cryptographic Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['http-tls', 'crypto-signature-hash'],
  issue: 2,
  minutes: 10,
}

export default lesson

