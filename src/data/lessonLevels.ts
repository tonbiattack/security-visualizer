import type { Difficulty, Lesson } from '../types';

/**
 * 教材の難易度。初学者がどこから読むかを決める唯一の対応表。
 *
 * 入門: 前提知識なしで読める。用語は本文と用語集で説明する。
 * 標準: Web の基本（HTTP・Cookie・オリジン）を知っている前提。
 * 上級: 暗号・認証・クラウドなど、別教材の知識を前提にする。
 */
export const LESSON_LEVELS: Record<string, Difficulty> = {
  'http-tls': 'standard',
  'crypto-encryption': 'advanced',
  'crypto-signature-hash': 'advanced',
  'cookie-attributes': 'intro',
  'same-origin-cors': 'standard',
  'csp-clickjacking': 'standard',
  'xss': 'intro',
  'csrf': 'intro',
  'sql-injection': 'intro',
  'ssrf': 'standard',
  'session-idor': 'standard',
  'jwt': 'standard',
  'oauth-pkce': 'advanced',
  'defense-in-depth': 'standard',
  'reverse-proxy-tls': 'advanced',
  'dependency-risk': 'advanced',
  'directory-traversal': 'intro',
  'command-injection': 'standard',
  'error-information-leak': 'intro',
  'session-fixation': 'standard',
  'open-redirect': 'intro',
  'secrets-management': 'intro',
  'api-rate-limiting': 'standard',
  'prompt-injection': 'standard',
  'ai-data-handling': 'standard',
  'ai-agency': 'advanced',
  'mcp-tool-security': 'advanced',
  'agent-sandbox': 'advanced',
  'rag-security': 'standard',
  'cloud-iam': 'standard',
  'container-kubernetes-security': 'advanced',
  'software-supply-chain': 'standard',
  'zero-trust': 'standard',
  'mfa-passkeys': 'standard',
  'dns-security': 'standard',
  'email-security': 'standard',
  'phishing-human': 'intro',
  'devsecops-ci': 'standard',
  'ransomware-backup': 'standard',
  'toctou-race': 'standard',
  'unsafe-deserialization': 'standard',
  'logging-monitoring': 'standard',
  'physical-security': 'intro',
};

export const DIFFICULTY_ORDER: Difficulty[] = ['intro', 'standard', 'advanced'];

export const DIFFICULTY_LABEL: Record<Difficulty, { ja: string; en: string }> = {
  intro: { ja: '入門', en: 'Intro' },
  standard: { ja: '標準', en: 'Standard' },
  advanced: { ja: '上級', en: 'Advanced' },
};

export function lessonDifficulty(lesson: Lesson): Difficulty {
  return lesson.difficulty ?? LESSON_LEVELS[lesson.slug] ?? 'standard';
}

