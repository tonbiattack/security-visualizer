/**
 * CSRF 対策の判定モデル。
 * 「ブラウザが Cookie を自動で付ける」性質を、どこで断ち切るかを見る。
 */

export type Lang = 'ja' | 'en'

export type CsrfDefense = 'none' | 'token' | 'samesite' | 'both'

export interface CsrfInput {
  defense: CsrfDefense
  /** 攻撃者が CSRF トークンの値を知っているか（XSS との併用など）。 */
  attackerKnowsToken: boolean
  /** クロスサイトから送られるリクエストか。 */
  crossSite: boolean
  /** 表示言語。判定結果の文言だけを切り替える。 */
  lang?: Lang
}

export interface CsrfResult {
  cookieSent: boolean
  tokenChecked: boolean
  tokenValid: boolean
  executed: boolean
  verdict: 'ok' | 'bad' | 'warn'
  title: string
  detail: string
  notes: string[]
}

const TEXT = {
  ja: {
    noteToken: 'CSRF トークンは、正規のページに埋め込まれた値とリクエストの値を照合します。',
    noteSameSite: 'SameSite 属性により、クロスサイトのリクエストには Cookie が付きません。',
    noteTokenUnknown: 'CSRF トークンは攻撃者が読めない値です。リクエストに付いていても値が一致しないため、照合の段階で拒否されます。',
    noteTokenKnown:
      'トークンを攻撃者が知っている場合（XSS でページから読み取られた等）、トークンだけでは防げません。XSS 対策が前提です。',
    noteCookieDropped: 'Cookie が送信されないため、サーバーはリクエストを未認証として扱います。',
    badTitle: '攻撃が成立する',
    badDetail:
      'サーバーは、正規の利用者からのリクエストと区別できません。送金・削除・設定変更が実行されます。',
    okTitle: '攻撃は成立しない',
    okNoCookie: 'Cookie が送信されないため、操作は未認証として拒否されます。',
    okBadToken: 'CSRF トークンが一致しないため、操作は拒否されます。',
    warnTitle: 'トークンがあっても成立する',
    warnDetail: 'トークンは照合されていますが、攻撃者が値を知っているため一致してしまいます。',
  },
  en: {
    noteToken: 'The CSRF token compares a value embedded in the genuine page with the value in the request.',
    noteSameSite: 'With the SameSite attribute, the browser does not attach cookies to cross-site requests.',
    noteTokenUnknown:
      'The CSRF token is a value the attacker cannot read. Even when the request carries a token, the values do not match and the check rejects it.',
    noteTokenKnown:
      'If the attacker knows the token, for example by reading it through XSS, the token alone does not help. Preventing XSS is a prerequisite.',
    noteCookieDropped: 'No cookie is sent, so the server treats the request as unauthenticated.',
    badTitle: 'The attack succeeds',
    badDetail: 'The server cannot tell the request from one sent by the legitimate user. Transfers, deletions and setting changes run.',
    okTitle: 'The attack fails',
    okNoCookie: 'No cookie is sent, so the operation is rejected as unauthenticated.',
    okBadToken: 'The CSRF token does not match, so the operation is rejected.',
    warnTitle: 'The attack succeeds even with a token',
    warnDetail: 'The token is checked, but the attacker knows its value, so it matches.',
  },
} as const

export function evaluateCsrf({ defense, attackerKnowsToken, crossSite, lang = 'ja' }: CsrfInput): CsrfResult {
  const t = TEXT[lang]
  const notes: string[] = []
  const usesToken = defense === 'token' || defense === 'both'
  const usesSameSite = defense === 'samesite' || defense === 'both'

  // SameSite=Lax の Cookie は、クロスサイトの POST では送信されない
  const cookieSent = crossSite ? !usesSameSite : true
  const tokenChecked = usesToken
  // 攻撃者は正規ページのトークンを読めないため、知っている場合だけ一致してしまう
  const tokenValid = usesToken && attackerKnowsToken
  const executed = cookieSent && (!tokenChecked || tokenValid)

  if (usesToken) {
    notes.push(t.noteToken)
  }
  if (usesSameSite) {
    notes.push(t.noteSameSite)
  }
  if (usesToken && !attackerKnowsToken) {
    notes.push(t.noteTokenUnknown)
  }
  if (usesToken && attackerKnowsToken) {
    notes.push(t.noteTokenKnown)
  }
  if (!cookieSent) {
    notes.push(t.noteCookieDropped)
  }

  let verdict: CsrfResult['verdict'] = 'bad'
  let title: string = t.badTitle
  let detail: string = t.badDetail

  if (!executed) {
    verdict = 'ok'
    title = t.okTitle
    detail = !cookieSent ? t.okNoCookie : t.okBadToken
  } else if (crossSite && usesToken && attackerKnowsToken) {
    verdict = 'warn'
    title = t.warnTitle
    detail = t.warnDetail
  }

  return { cookieSent, tokenChecked, tokenValid, executed, verdict, title, detail, notes }
}
