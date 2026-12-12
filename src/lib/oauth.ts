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

export type Lang = 'ja' | 'en'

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
export function evaluateOAuth(input: OAuthInput, lang: Lang = 'ja'): OAuthOutcome {
  const en = lang === 'en'
  const notes: string[] = []
  const codeIntercepted = input.attackerHasCode
  const pkceVerified = input.usePkce && !(codeIntercepted && input.attackerHasVerifier)
  const stateVerified = input.useStateParam
  const loginCsrf = input.attackerInjectsCode && !stateVerified

  if (!input.strictRedirect) {
    notes.push(
      en
        ? 'Without an exact redirect_uri check, the authorization code is delivered to a destination the attacker controls.'
        : 'redirect_uri を完全一致で検証していないと、認可コードが攻撃者の用意した転送先へ渡ります。',
    )
  }
  if (!input.useStateParam) {
    notes.push(
      en
        ? 'Without state verification, the attacker’s authorization code can be bound to the victim’s session (login CSRF).'
        : 'state を照合しないと、攻撃者の認可コードを被害者のセッションに結び付けられます（ログイン CSRF）。',
    )
  }
  if (input.usePkce && codeIntercepted && input.attackerHasVerifier) {
    notes.push(
      en
        ? 'If the code_verifier leaks as well, PKCE cannot stop the intercepted authorization code.'
        : 'code_verifier まで漏れていると、PKCE は認可コードの横取りを防げません。',
    )
  }

  let tokenIssuedTo: OAuthOutcome['tokenIssuedTo'] = 'client'

  if (codeIntercepted) {
    if (!input.usePkce) {
      tokenIssuedTo = 'attacker'
      notes.push(
        en
          ? 'With no PKCE, the intercepted authorization code was exchanged for a token as-is.'
          : 'PKCE が無いため、横取りした認可コードをそのままトークンに交換できました。',
      )
    } else if (input.attackerHasVerifier) {
      tokenIssuedTo = 'attacker'
    } else {
      tokenIssuedTo = 'client'
      notes.push(
        en
          ? 'Exchanging the code requires the code_verifier. Interception alone is not enough.'
          : 'トークン交換には code_verifier が必要です。横取りしただけでは交換できません。',
      )
    }
  }

  let verdict: OAuthOutcome['verdict'] = 'ok'
  let summary = en
    ? 'Only the legitimate client could exchange the authorization code for a token.'
    : '認可コードは正規のクライアントだけがトークンに交換できました。'

  if (loginCsrf) {
    verdict = 'bad'
    summary = en
      ? 'The attacker’s authorization code is bound to the victim’s session, so the victim acts in the attacker’s account.'
      : '攻撃者の認可コードが被害者のセッションに結び付き、被害者は攻撃者のアカウントで操作してしまいます。'
  } else if (tokenIssuedTo === 'attacker') {
    verdict = 'bad'
    summary = en
      ? 'The attacker exchanged the authorization code for a token and can reach the victim’s resources.'
      : '攻撃者が認可コードをトークンに交換し、被害者の資源へアクセスできます。'
  } else if (!input.strictRedirect) {
    verdict = 'warn'
    summary = en
      ? 'The token is protected, but the destination check is loose, so the authorization code leaks easily.'
      : 'トークンは守られていますが、転送先の検証が緩く、認可コードが漏れやすい状態です。'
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
