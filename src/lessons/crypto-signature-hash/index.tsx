import { useRef, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { Segmented, Switch, Verdict } from '../../components/controls'
import { ecSign, ecSignKeyPair, ecVerify, pbkdf2Hex, sha256Hex } from '../../lib/crypto'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

type Tab = 'signature' | 'hash'

const SALT_A = 'a8f3c1e29b7d4a60'
const SALT_B = '5d2e9c47f1b83a06'

const TEXT_JA = {
  frameTitle: '署名とハッシュを確かめる',
  frameIntro:
    'ECDSA P-256 の署名で改ざん検知を、SHA-256 と PBKDF2 でパスワード保存の考え方を確認します。',
  footnote: '署名鍵はこのページのメモリ上で生成します。入力内容も保存・送信しません。',
  tabLabel: '確かめること',
  signatureTab: '電子署名と改ざん検知',
  signatureDetail: '秘密鍵で署名し、公開鍵で検証する',
  hashTab: 'ハッシュとソルト',
  hashDetail: '同じパスワードが同じ値になるかを比べる',
  documentLabel: '文書（送金指示）',
  tamperLabel: '送信後に文書を改ざんされた状態にする',
  tamperHint: '受信者は「元の文書」と「届いた文書」を比べられないため、署名の検証に頼る',
  signing: '署名中…',
  sign: '秘密鍵で署名する',
  verify: '公開鍵で検証する',
  signatureLabel: '署名（Base64）',
  signatureEmpty: '—（署名すると表示されます）',
  validTitle: '検証に成功 — 改ざんされていない',
  validBody: '届いた文書と署名が一致しました。文書は署名後に変更されていません。',
  invalidTitle: '検証に失敗 — 改ざんを検知した',
  invalidBody: '届いた文書が署名時の内容と一致しません。受信者はこの文書を信用してはいけません。',
  diffLabel: '署名と暗号化の違い',
  diff: [
    '暗号化は「読めなくする」。署名は「変更されていないこと」と「誰が作ったか」を示す。',
    '署名は秘密鍵で作り、公開鍵で検証する。公開鍵は配ってよい。',
    'ハッシュだけでは、攻撃者が本文とハッシュの両方を差し替えられると検知できない。',
  ],
  passwordLabel: 'パスワード（例）',
  passwordHint: '実際のサービスでは、この値をそのまま保存することはありません。',
  saltNote: 'ソルトはユーザーごとにランダムに生成し、ハッシュと一緒に保存します。',
  computing: '計算中…',
  compute: 'ハッシュを計算する',
  method: '方法',
  result: '結果',
  meaning: '意味',
  shaPlain: 'SHA-256（そのまま）',
  shaPlainHint: 'ソルト無し。同じパスワードは常に同じ値になる',
  shaSaltA: 'SHA-256（ソルト A）',
  shaSaltAHint: 'ソルト A を前置してハッシュ化',
  shaSaltB: 'SHA-256（ソルト B）',
  shaSaltBHint: '同じパスワードでも、ソルトが違えば別の値になる',
  pbkdf2: 'PBKDF2（ソルト A / 600,000 回）',
  pbkdf2Hint: (ms: number) =>
    `計算に約 ${ms} ms。OWASP の現行推奨（PBKDF2-HMAC-SHA256 で 600,000 回）に合わせ、反復回数で総当たりのコストを上げる`,
  emptyResult: '「ハッシュを計算する」を押すと結果が表示されます。',
  warnTitle: '速いハッシュはパスワード保存に向かない',
  warnBody:
    'SHA-256 は高速であることが長所ですが、パスワード保存では弱点になります。総当たりが速く進むため、ソルトを付けても 1 回のハッシュでは足りません。argon2id や scrypt のように、計算コストを意図的に上げる方式を使います。',
}

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Check signatures and hashes',
  frameIntro:
    'Use ECDSA P-256 signatures for tamper detection, and SHA-256 and PBKDF2 to see how password storage should work.',
  footnote: 'The signing keys are generated in this page’s memory. Your input is neither stored nor sent.',
  tabLabel: 'What to check',
  signatureTab: 'Digital signatures and tamper detection',
  signatureDetail: 'Sign with the private key, verify with the public key',
  hashTab: 'Hashes and salts',
  hashDetail: 'Compare whether the same password gives the same value',
  documentLabel: 'Document (a transfer instruction)',
  tamperLabel: 'Make the document tampered after sending',
  tamperHint: 'The receiver cannot compare the original with what arrived, so it relies on the signature',
  signing: 'Signing…',
  sign: 'Sign with the private key',
  verify: 'Verify with the public key',
  signatureLabel: 'Signature (Base64)',
  signatureEmpty: '— (shown once you sign)',
  validTitle: 'Verification passed — not tampered with',
  validBody: 'The received document matches the signature. It was not changed after signing.',
  invalidTitle: 'Verification failed — tampering detected',
  invalidBody: 'The received document does not match what was signed. The receiver must not trust it.',
  diffLabel: 'Signatures versus encryption',
  diff: [
    'Encryption makes data unreadable. A signature shows it was not changed and who made it.',
    'Sign with the private key and verify with the public key. The public key can be shared.',
    'A hash alone fails when an attacker replaces both the body and the hash.',
  ],
  passwordLabel: 'Password (example)',
  passwordHint: 'Real services never store this value as-is.',
  saltNote: 'A salt is generated randomly per user and stored with the hash.',
  computing: 'Computing…',
  compute: 'Compute the hashes',
  method: 'Method',
  result: 'Result',
  meaning: 'Meaning',
  shaPlain: 'SHA-256 (plain)',
  shaPlainHint: 'No salt. The same password always gives the same value',
  shaSaltA: 'SHA-256 (salt A)',
  shaSaltAHint: 'Hash with salt A prepended',
  shaSaltB: 'SHA-256 (salt B)',
  shaSaltBHint: 'The same password gives a different value with a different salt',
  pbkdf2: 'PBKDF2 (salt A / 600,000 iterations)',
  pbkdf2Hint: (ms: number) =>
    `Took about ${ms} ms. Following the current OWASP recommendation (600,000 PBKDF2-HMAC-SHA256 iterations), iterations raise the cost of brute force`,
  emptyResult: 'Press "Compute the hashes" to see the results.',
  warnTitle: 'Fast hashes are unsuitable for password storage',
  warnBody:
    'SHA-256 is fast, which is a strength in general and a weakness for passwords. Brute force proceeds quickly, so even with a salt a single hash is not enough. Use a deliberately costly scheme such as argon2id or scrypt.',
}

function SignatureHashDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? TEXT_EN : TEXT_JA
  const [tab, setTab] = useState<Tab>('signature')

  const [message, setMessage] = useState(
    lang === 'en'
      ? 'Transfer 12,000 yen approved by the accounting department'
      : '経理部の承認により 12,000 円を送金する',
  )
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
    const submitted = tampered
      ? lang === 'en'
        ? `${signedMessage} (but the transfer goes to the attacker’s account)`
        : `${signedMessage}（ただし送金先は攻撃者の口座）`
      : signedMessage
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
        { label: t.shaPlain, value: plain, hint: t.shaPlainHint },
        { label: t.shaSaltA, value: saltA, hint: t.shaSaltAHint },
        { label: t.shaSaltB, value: saltB, hint: t.shaSaltBHint },
        { label: t.pbkdf2, value: slow, hint: t.pbkdf2Hint(elapsed) },
      ])
    } finally {
      setHashing(false)
    }
  }

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <Segmented<Tab>
        label={t.tabLabel}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'signature', label: t.signatureTab, detail: t.signatureDetail },
          { value: 'hash', label: t.hashTab, detail: t.hashDetail },
        ]}
      />

      {tab === 'signature' ? (
        <>
          <div className="field">
            <label className="field__label" htmlFor="sign-message">
              {t.documentLabel}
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
              label={t.tamperLabel}
              hint={t.tamperHint}
              checked={tampered}
              onChange={setTampered}
              disabled={!signature}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={signMessage}
                disabled={signBusy || message.trim() === ''}
              >
                {signBusy ? t.signing : t.sign}
              </button>
              <button type="button" className="btn" onClick={verifyMessage} disabled={!signature}>
                {t.verify}
              </button>
            </div>
          </div>

          <div className="result-box" aria-live="polite">
            <span className="result-box__label">{t.signatureLabel}</span>
            {signature || t.signatureEmpty}
          </div>

          {verifyResult === null ? null : verifyResult ? (
            <Verdict tone="ok" title={t.validTitle}>
              <p>{t.validBody}</p>
            </Verdict>
          ) : (
            <Verdict tone="bad" title={t.invalidTitle}>
              <p>{t.invalidBody}</p>
            </Verdict>
          )}

          <div className="notes">
            <p className="notes__label">{t.diffLabel}</p>
            <ul>
              {t.diff.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          <div className="field">
            <label className="field__label" htmlFor="hash-password">
              {t.passwordLabel}
            </label>
            <input
              id="hash-password"
              type="text"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <p className="field__hint">{t.passwordHint}</p>
          </div>

          <div className="demo-row">
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              {t.saltNote}
            </span>
            <button
              type="button"
              className="btn btn--primary"
              onClick={runHash}
              disabled={hashing || password === ''}
            >
              {hashing ? t.computing : t.compute}
            </button>
          </div>

          {hashRows.length > 0 ? (
            <div className="table-wrap">
              <table className="matrix">
                <thead>
                  <tr>
                    <th scope="col">{t.method}</th>
                    <th scope="col">{t.result}</th>
                    <th scope="col">{t.meaning}</th>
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
            <div className="result-box">{t.emptyResult}</div>
          )}

          <Verdict tone="warn" title={t.warnTitle}>
            <p>{t.warnBody}</p>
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

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Hashes and signatures — detecting tampering',
  summary:
    'Run one-way hashing and public-key signatures to see how tampering is detected and how password storage should be designed.',
  tags: ['SHA-256', 'ECDSA', 'Digital signatures', 'Salts', 'PBKDF2'],
  overview: [
    'A hash function turns data of any length into a fixed-length digest. The same input always gives the same value, and recovering the data from the value is practically impossible. Hashes are used to check data identity and to store passwords.',
    'A hash alone cannot tell who made the data. If an attacker rewrites the body and replaces its hash too, the receiver sees a match. That is where digital signatures come in: the sender signs with a private key and the receiver verifies with the public key. Without the private key, no one can make a valid signature.',
    'Storing passwords with a bare hash is weak against rainbow tables and brute force. Add a random per-user salt and derive with a costly scheme such as scrypt or argon2id. This lesson verifies a signature and compares hashes with and without a salt.',
  ],
  conditions: [
    'Signature verification is skipped, or processing continues even when it fails.',
    'A broken hash such as MD5 or SHA-1 is used for signatures or integrity checks.',
    'A password is stored with a single fast hash such as unsalted SHA-256.',
    'The signing key (private key) lives on the client or in the repository.',
    '"The hashes match, so it is safe" without checking where the hash came from.',
  ],
  impact: [
    'Tampered documents, configuration or updates are accepted as genuine.',
    'Leaked passwords are recovered quickly and reused on other services.',
    'A leaked signing key lets attackers forge packages that look genuine.',
    'Without integrity checks, tampering in transit goes unnoticed.',
  ],
  mechanism: {
    caption: 'How a digital signature works. The receiver checks the document and signature with the public key.',
    steps: [
      { from: 'user', to: 'client', label: 'Create the document', detail: 'The sender prepares a document such as a transfer instruction.', tone: 'info' },
      { from: 'client', to: 'client', label: 'Compute the hash', detail: 'Sign the fixed-length digest, not the whole document.', tone: 'info' },
      { from: 'client', to: 'client', label: 'Sign with the private key', detail: 'Only the holder of the private key can produce a valid signature.', tone: 'ok' },
      { from: 'client', to: 'network', label: 'Send document and signature', detail: 'They travel together. Eavesdropping does not allow forging the signature.', tone: 'ok' },
      { from: 'attacker', to: 'network', label: 'Rewrite only the document', detail: 'The signature still matches the original, so a mismatch appears.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'Verify with the public key', detail: 'Hash the received document and verify. Reject on mismatch.', tone: 'ok' },
    ],
  },
  demo: {
    Component: SignatureHashDemo,
    title: 'Run signing, verification and hashing',
    intro: 'Sign a document, tamper with it and see verification fail. You can also compare password hashes with and without a salt.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Storing passwords with unsalted SHA-256',
    code: `import crypto from 'node:crypto'

// 1. No salt: the same password hashes identically for every user
// 2. A single fast hash: brute force runs at full speed
export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex')
}

// 3. Comparison uses ===, leaking timing differences
export function verifyPassword(password, stored) {
  return hashPassword(password) === stored
}`,
    note: 'A rainbow table can recover these almost instantly. Passwords need a salted, deliberately costly scheme.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Salted scrypt with a constant-time comparison',
    code: `import crypto from 'node:crypto'

export function hashPassword(password) {
  // 1. Generate and store a random per-user salt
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
  // 2. Constant-time comparison so the number of matching characters does not leak
  return crypto.timingSafeEqual(actual, expected)
}`,
    note: 'Newer designs may choose argon2id. Tune parameters to server capacity and record the scheme in the stored format.',
  },
  limits: [
    'The demo keys are lost on reload. Real key management (HSM, KMS, revocation) is not covered.',
    'A salt makes identical passwords different values; it does not stop brute force. Pair it with a costly scheme.',
    'Hash collision resistance is revisited over time. Choose schemes per the recommendation current at adoption.',
    'A signature shows who signed, but whether the key holder is who they claim depends on a separate trust chain such as certificates.',
  ],
}

export default lesson
