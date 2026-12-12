import type { Reference } from '../types';
import type { RiskTopicId } from './risk';

export interface FindingCwe {
  id: string;
  name: string;
}

export interface Finding {
  id: string;
  /** 日本語の代表名（診断レポートでよく使われる表記） */
  title: string;
  /** 英語の代表名 */
  english: string;
  /** 表記揺れ・別名・ツール固有の表現 */
  aliases: string[];
  /** 対応する CWE。確証のあるものだけを載せる（推測で紐づけない） */
  cwes: FindingCwe[];
  /** 遷移先の教材 slug */
  lessonSlug: string;
  /** 対応するリスク判定のテーマ（無い場合は未指定） */
  riskTopic?: RiskTopicId;
  summary: string;
  /** 検索用の関連語（日本語・英語・略語） */
  keywords: string[];
  references: Reference[];
}

/** NFKC で全角英数字・記号を畳み、空白と区切り記号を落として比較する。 */
export function normalize(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\-_/.,、。・:：'"“”()（）[\]{}]/g, '');
}

/** "CWE-79" / "cwe 79" / "ＣＷＥ－０７９" から "CWE-79" を取り出す。 */
export function extractCweIds(query: string): string[] {
  const found = new Set<string>();
  const pattern = /cwe[-\s_]?0*(\d{1,5})/gi;
  for (const match of query.normalize('NFKC').matchAll(pattern)) {
    found.add(`CWE-${String(Number(match[1]))}`);
  }
  return [...found];
}

export interface FindingEnText {
  title: string;
  summary: string;
  aliases: string[];
}

function scoreFinding(
  finding: Finding,
  query: string,
  cweIds: string[],
  en?: FindingEnText,
): number {
  if (cweIds.length > 0) {
    const matched = finding.cwes.some((item) => cweIds.includes(item.id));
    if (!matched) return 0;
    return 200;
  }

  const needle = normalize(query);
  if (!needle) return 0;

  const title = normalize(finding.title);
  const english = normalize(finding.english);
  const aliases = finding.aliases.map(normalize);
  const keywords = finding.keywords.map(normalize);
  const titleEn = en ? normalize(en.title) : '';
  const summaryEn = en ? normalize(en.summary) : '';
  const aliasesEn = en ? en.aliases.map(normalize) : [];

  let score = 0;
  if (title === needle) score = Math.max(score, 120);
  if (titleEn === needle) score = Math.max(score, 115);
  if (english === needle) score = Math.max(score, 110);
  if (aliases.includes(needle) || aliasesEn.includes(needle)) score = Math.max(score, 100);
  if (keywords.includes(needle)) score = Math.max(score, 80);
  if (title.startsWith(needle) || english.startsWith(needle) || titleEn.startsWith(needle)) {
    score = Math.max(score, 70);
  }
  if (title.includes(needle) || english.includes(needle) || titleEn.includes(needle)) {
    score = Math.max(score, 60);
  }
  if (aliases.some((alias) => alias.includes(needle)) || aliasesEn.some((alias) => alias.includes(needle))) {
    score = Math.max(score, 50);
  }
  if (keywords.some((keyword) => keyword.includes(needle))) score = Math.max(score, 40);
  if (normalize(finding.summary).includes(needle) || summaryEn.includes(needle)) score = Math.max(score, 20);
  return score;
}

/**
 * 指摘名・別名・関連語・CWE 番号で教材を逆引きする。
 * 空クエリでは全件を返す。CWE を含むクエリは CWE 一致だけを対象にする。
 */
export function searchFindings(
  findings: Finding[],
  query: string,
  en?: Record<string, FindingEnText>,
): Finding[] {
  const trimmed = query.trim();
  if (!trimmed) return findings;

  const cweIds = extractCweIds(trimmed);
  return findings
    .map((finding) => ({ finding, score: scoreFinding(finding, trimmed, cweIds, en?.[finding.id]) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.finding.title.localeCompare(b.finding.title, 'ja'))
    .map((entry) => entry.finding);
}

