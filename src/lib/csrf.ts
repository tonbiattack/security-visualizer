/**
 * CSRF 対策の判定モデル。
 * 「ブラウザが Cookie を自動で付ける」性質を、どこで断ち切るかを見る。
 */

export type CsrfDefense = 'none' | 'token' | 'samesite' | 'both'

export interface CsrfInput {
  defense: CsrfDefense
  /** 攻撃者が CSRF トークンの値を知っているか（XSS との併用など）。 */
  attackerKnowsToken: boolean
  /** クロスサイトから送られるリクエストか。 */
  crossSite: boolean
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

export function evaluateCsrf({ defense, attackerKnowsToken, crossSite }: CsrfInput): CsrfResult {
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
    notes.push('CSRF トークンは、正規のページに埋め込まれた値とリクエストの値を照合します。')
  }
  if (usesSameSite) {
    notes.push('SameSite 属性により、クロスサイトのリクエストには Cookie が付きません。')
  }
  if (usesToken && !attackerKnowsToken) {
    notes.push(
      'CSRF トークンは攻撃者が読めない値です。リクエストに付いていても値が一致しないため、照合の段階で拒否されます。',
    )
  }
  if (usesToken && attackerKnowsToken) {
    notes.push(
      'トークンを攻撃者が知っている場合（XSS でページから読み取られた等）、トークンだけでは防げません。XSS 対策が前提です。',
    )
  }
  if (!cookieSent) {
    notes.push('Cookie が送信されないため、サーバーはリクエストを未認証として扱います。')
  }

  let verdict: CsrfResult['verdict'] = 'bad'
  let title = '攻撃が成立する'
  let detail =
    'サーバーは、正規の利用者からのリクエストと区別できません。送金・削除・設定変更が実行されます。'

  if (!executed) {
    verdict = 'ok'
    title = '攻撃は成立しない'
    detail = !cookieSent
      ? 'Cookie が送信されないため、操作は未認証として拒否されます。'
      : 'CSRF トークンが一致しないため、操作は拒否されます。'
  } else if (crossSite && usesToken && attackerKnowsToken) {
    verdict = 'warn'
    title = 'トークンがあっても成立する'
    detail = 'トークンは照合されていますが、攻撃者が値を知っているため一致してしまいます。'
  }

  return { cookieSent, tokenChecked, tokenValid, executed, verdict, title, detail, notes }
}
