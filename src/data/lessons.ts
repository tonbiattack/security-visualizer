import type { Lesson } from '../types'

/**
 * 教材モジュールをまとめて読み込む。各教材は `default`（日本語）と、
 * 翻訳が済んでいれば `lessonEn`（英語）をエクスポートする。
 * 新しい教材を足すときは、ディレクトリを作って下の ORDER に slug を足すだけでよい。
 */
const modules = import.meta.glob<{ default: Lesson; lessonEn?: Lesson }>('../lessons/*/index.tsx', {
  eager: true,
})

const BY_PATH_SLUG = new Map<string, { ja: Lesson; en?: Lesson }>()
for (const [path, module] of Object.entries(modules)) {
  const slug = path.split('/')[2]
  if (!slug) continue
  BY_PATH_SLUG.set(slug, { ja: module.default, en: module.lessonEn })
}

/**
 * 教材の並び順。ここが一覧・前後ナビの正本になる。
 */
const ORDER = [
  'http-tls',
  'crypto-encryption',
  'crypto-signature-hash',
  'cookie-attributes',
  'same-origin-cors',
  'csp-clickjacking',
  'xss',
  'csrf',
  'sql-injection',
  'ssrf',
  'session-idor',
  'jwt',
  'oauth-pkce',
  'defense-in-depth',
  'reverse-proxy-tls',
  'dependency-risk',
  'directory-traversal',
  'command-injection',
  'error-information-leak',
  'session-fixation',
  'open-redirect',
  'secrets-management',
  'api-rate-limiting',
  'prompt-injection',
  'ai-data-handling',
  'ai-agency',
  'mcp-tool-security',
  'agent-sandbox',
  'rag-security',
  'cloud-iam',
  'container-kubernetes-security',
  'software-supply-chain',
  'zero-trust',
  'mfa-passkeys',
  'dns-security',
  'email-security',
  'phishing-human',
  'physical-security',
  'logging-monitoring',
  'devsecops-ci',
  'ransomware-backup',
  'toctou-race',
  'unsafe-deserialization',
]

export const LESSONS: Lesson[] = ORDER.map((slug) => {
  const entry = BY_PATH_SLUG.get(slug)
  if (!entry) throw new Error(`教材モジュールが見つかりません: ${slug}`)
  return entry.ja
})

const BY_SLUG = new Map(LESSONS.map((lesson) => [lesson.slug, lesson]))

/** 英語版の本文。未翻訳の教材は日本語にフォールバックする。 */
const BY_SLUG_EN = new Map<string, Lesson>()
for (const [slug, entry] of BY_PATH_SLUG) {
  if (entry.en) BY_SLUG_EN.set(slug, entry.en)
}

export function getLessonEn(slug: string | undefined): Lesson | undefined {
  if (!slug) return undefined
  return BY_SLUG_EN.get(slug)
}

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
