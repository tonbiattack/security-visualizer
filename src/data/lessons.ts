import type { Lesson } from '../types'

import httpTls from '../lessons/http-tls'
import cryptoEncryption from '../lessons/crypto-encryption'
import cryptoSignatureHash from '../lessons/crypto-signature-hash'
import cookieAttributes from '../lessons/cookie-attributes'
import sameOriginCors from '../lessons/same-origin-cors'
import cspClickjacking from '../lessons/csp-clickjacking'
import xss from '../lessons/xss'
import csrf from '../lessons/csrf'
import sqlInjection from '../lessons/sql-injection'
import ssrf from '../lessons/ssrf'
import sessionIdor from '../lessons/session-idor'
import jwt from '../lessons/jwt'
import oauthPkce from '../lessons/oauth-pkce'
import defenseInDepth from '../lessons/defense-in-depth'
import reverseProxyTls from '../lessons/reverse-proxy-tls'
import dependencyRisk from '../lessons/dependency-risk'
import directoryTraversal from '../lessons/directory-traversal'
import commandInjection from '../lessons/command-injection'
import errorInformationLeak from '../lessons/error-information-leak'
import sessionFixation from '../lessons/session-fixation'
import openRedirect from '../lessons/open-redirect'

/**
 * 教材の並び順。ここが一覧・前後ナビの正本になる。
 * 新しい教材を追加するときは、レッスンファイルを作ってこの配列に足すだけでよい。
 */
export const LESSONS: Lesson[] = [
  httpTls,
  cryptoEncryption,
  cryptoSignatureHash,
  cookieAttributes,
  sameOriginCors,
  cspClickjacking,
  xss,
  csrf,
  sqlInjection,
  ssrf,
  sessionIdor,
  jwt,
  oauthPkce,
  defenseInDepth,
  reverseProxyTls,
  dependencyRisk,
  directoryTraversal,
  commandInjection,
  errorInformationLeak,
  sessionFixation,
  openRedirect,
]

const BY_SLUG = new Map(LESSONS.map((lesson) => [lesson.slug, lesson]))

export function getLesson(slug: string | undefined): Lesson | undefined {
  if (!slug) return undefined
  return BY_SLUG.get(slug)
}

export function lessonPosition(slug: string): {
  index: number
  prev?: Lesson
  next?: Lesson
} {
  const index = LESSONS.findIndex((lesson) => lesson.slug === slug)
  if (index < 0) return { index: -1 }
  return {
    index,
    prev: index > 0 ? LESSONS[index - 1] : undefined,
    next: index < LESSONS.length - 1 ? LESSONS[index + 1] : undefined,
  }
}
