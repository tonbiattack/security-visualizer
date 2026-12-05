import { getSubtle, randomBytes, toBase64, utf8 } from './webcrypto'

function base64UrlFromBytes(bytes: Uint8Array<ArrayBuffer>): string {
  return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** PKCE の code_verifier。英数字と -._~ のみを使う（43〜128 文字）。 */
export function newVerifier(length = 64): string {
  const bytes = randomBytes(length)
  return base64UrlFromBytes(bytes).slice(0, length)
}

/** S256: code_verifier の SHA-256 を Base64URL にしたもの。 */
export async function challengeFor(verifier: string): Promise<string> {
  const digest = await getSubtle().digest('SHA-256', utf8(verifier))
  return base64UrlFromBytes(new Uint8Array(digest))
}

export interface OAuthInput {
  /** PKCE（code_challenge / code_verifier）を使うか。 */
  usePkce: boolean
  /** state パラメータを発行し、戻りで照合するか。 */
  useStateParam: boolean
  /** redirect_uri を事前登録した値と完全一致で検証するか。 */
  strictRedirect: boolean
  /** 攻撃者が認可コードを横取りできたか。 */
  attackerHasCode: boolean
  /** 攻撃者が code_verifier も知っているか（PKCE の突破）。 */
  attackerHasVerifier: boolean
  /** 攻撃者が自分の認可コードを被害者のセッションに差し込むか（ログイン CSRF）。 */
  attackerInjectsCode: boolean
}

export interface OAuthOutcome {
  codeDeliveredTo: 'client' | 'attacker'
  codeIntercepted: boolean
  tokenIssuedTo: 'client' | 'attacker' | 'none'
  pkceVerified: boolean
  stateVerified: boolean
  loginCsrf: boolean
  verdict: 'ok' | 'warn' | 'bad'
  summary: string
  notes: string[]
}

/**
 * 認可コードフローの教材用モデル。
 * トークン交換の可否だけを扱い、実際の通信は行わない。
 */
export function evaluateOAuth(input: OAuthInput): OAuthOutcome {
  const notes: string[] = []
  const codeIntercepted = input.attackerHasCode
  const pkceVerified = input.usePkce && !(codeIntercepted && input.attackerHasVerifier)
  const stateVerified = input.useStateParam
  const loginCsrf = input.attackerInjectsCode && !stateVerified

  if (!input.strictRedirect) {
    notes.push(
      'redirect_uri を完全一致で検証していないと、認可コードが攻撃者の用意した転送先へ渡ります。',
    )
  }
  if (!input.useStateParam) {
    notes.push('state を照合しないと、攻撃者の認可コードを被害者のセッションに結び付けられます（ログイン CSRF）。')
  }
  if (input.usePkce && codeIntercepted && input.attackerHasVerifier) {
    notes.push('code_verifier まで漏れていると、PKCE は認可コードの横取りを防げません。')
  }

  let tokenIssuedTo: OAuthOutcome['tokenIssuedTo'] = 'client'

  if (codeIntercepted) {
    if (!input.usePkce) {
      tokenIssuedTo = 'attacker'
      notes.push('PKCE が無いため、横取りした認可コードをそのままトークンに交換できました。')
    } else if (input.attackerHasVerifier) {
      tokenIssuedTo = 'attacker'
    } else {
      tokenIssuedTo = 'client'
      notes.push('トークン交換には code_verifier が必要です。横取りしただけでは交換できません。')
    }
  }

  let verdict: OAuthOutcome['verdict'] = 'ok'
  let summary = '認可コードは正規のクライアントだけがトークンに交換できました。'

  if (loginCsrf) {
    verdict = 'bad'
    summary = '攻撃者の認可コードが被害者のセッションに結び付き、被害者は攻撃者のアカウントで操作してしまいます。'
  } else if (tokenIssuedTo === 'attacker') {
    verdict = 'bad'
    summary = '攻撃者が認可コードをトークンに交換し、被害者の資源へアクセスできます。'
  } else if (!input.strictRedirect) {
    verdict = 'warn'
    summary = 'トークンは守られていますが、転送先の検証が緩く、認可コードが漏れやすい状態です。'
  }

  return {
    codeDeliveredTo: codeIntercepted ? 'attacker' : 'client',
    codeIntercepted,
    tokenIssuedTo,
    pkceVerified,
    stateVerified,
    loginCsrf,
    verdict,
    summary,
    notes,
  }
}
