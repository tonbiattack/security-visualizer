/**
 * 実在事故・CVE の継続更新運用（Issue #90）。
 *
 * 公開データの最終確認日から「更新停滞」「続報待ち」を計算し、編集待ちキューと
 * 訂正履歴をまとめる。未確認の候補はここには載せず、収集 Artifact と人が確認する
 * ワークフロー（docs/SOURCE_REVIEW.md）に分ける。
 */
import { REAL_INCIDENTS, type Localized, type RealIncident } from '../data/cases';
import { CVES, type CveEntry } from '../data/cves';

/** 事故・CVE の最終確認からこの日数を超えたら「更新停滞」として表示する。 */
export const STALE_DAYS = 90;

/** 既存事故の続報を確認する目安（日数）。 */
export const FOLLOWUP_DAYS = 30;

export interface SourceOpsSummary {
  cases: number;
  cves: number;
  staleCases: number;
  staleCves: number;
  followupCases: number;
  editorialQueue: number;
  latestChecked: string;
}

export interface EditorialItem {
  id: string;
  kind: 'case' | 'cve';
  reason: 'followup-due' | 'recheck-due';
  title: Localized;
  lastChecked: string;
  daysSinceChecked: number;
  href: string;
}

export interface CorrectionEntry {
  id: string;
  date: string;
  scope: 'lesson' | 'case' | 'cve';
  title: Localized;
  summary: Localized;
  sourceUrl?: string;
}

/** 実際に記録した訂正の履歴（docs/SOURCE_REVIEW.md / docs/LESSON_REVIEW.md より）。 */
export const CORRECTION_LOG: CorrectionEntry[] = [
  {
    id: '2026-12-15-lesson-links',
    date: '2026-12-15',
    scope: 'lesson',
    title: {
      ja: '参考資料のリンク切れを修正（#83）',
      en: 'Fixed broken reference links (#83)',
    },
    summary: {
      ja: 'mcp-tool-security / rag-security の OWASP LLM01 URL、phishing-human の CISA URL、ssrf の MDN URL、open-redirect の OWASP URL、ai-data-handling の PPC URL、dns-security の ICANN URL、toctou-race の参考資料を修正しました。',
      en: 'Corrected the OWASP LLM01 URLs in mcp-tool-security / rag-security, the CISA URL in phishing-human, the MDN URL in ssrf, the OWASP URL in open-redirect, the PPC URL in ai-data-handling, the ICANN URL in dns-security, and the reference in toctou-race.',
    },
    sourceUrl: 'https://github.com/tonbiattack/security-visualizer/blob/main/docs/LESSON_REVIEW.md',
  },
  {
    id: '2026-12-15-dmarc',
    date: '2026-12-15',
    scope: 'lesson',
    title: {
      ja: 'DMARC の認証判定を修正（#83）',
      en: 'Fixed the DMARC authentication check (#83)',
    },
    summary: {
      ja: 'DMARC は SPF または DKIM のどちらかがドメインに整合すれば通るため、判定を `spf && dkim` から `spf || dkim` に修正し、回帰テストを追加しました。',
      en: 'DMARC passes when either SPF or DKIM aligns with the domain, so the check was changed from `spf && dkim` to `spf || dkim` and regression tests were added.',
    },
    sourceUrl: 'https://github.com/tonbiattack/security-visualizer/blob/main/docs/LESSON_REVIEW.md',
  },
  {
    id: '2026-12-14-cve-recheck',
    date: '2026-12-14',
    scope: 'cve',
    title: {
      ja: 'CVE の CVSS・公開日を再確認',
      en: 'Re-checked CVE CVSS scores and publication dates',
    },
    summary: {
      ja: 'NVD API で教材の CVE を再確認しました。CVE-2023-22515 は NVD の登録日と Atlassian の勧告日が異なるため、事故データ側は「Atlassian の勧告日」と明記しています。',
      en: 'Re-checked the lesson CVEs against the NVD API. For CVE-2023-22515 the NVD publication date differs from the Atlassian advisory date, so the incident data states the Atlassian advisory date.',
    },
    sourceUrl: 'https://github.com/tonbiattack/security-visualizer/blob/main/docs/SOURCE_REVIEW.md',
  },
];

function toUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** YYYY-MM-DD から now までの日数（UTC の日付単位）。 */
export function daysSince(isoDate: string, now: Date = new Date()): number {
  const from = Date.parse(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(from)) return 0;
  return Math.floor((toUtcDay(now) - from) / 86400000);
}

export function isStale(isoDate: string, now: Date = new Date(), days: number = STALE_DAYS): boolean {
  return daysSince(isoDate, now) >= days;
}

export function staleCases(now: Date = new Date()): RealIncident[] {
  return REAL_INCIDENTS.filter((incident) => isStale(incident.lastChecked, now));
}

export function staleCves(now: Date = new Date()): CveEntry[] {
  return CVES.filter((entry) => isStale(entry.lastChecked, now));
}

export function followupCases(now: Date = new Date()): RealIncident[] {
  return REAL_INCIDENTS.filter((incident) => daysSince(incident.lastChecked, now) >= FOLLOWUP_DAYS);
}

/** 編集待ちキュー: 続報を確認する事故と、再確認が必要な CVE。 */
export function editorialQueue(now: Date = new Date()): EditorialItem[] {
  const cases: EditorialItem[] = followupCases(now).map((incident) => ({
    id: incident.id,
    kind: 'case',
    reason: 'followup-due',
    title: { ja: incident.organization, en: incident.organizationEn },
    lastChecked: incident.lastChecked,
    daysSinceChecked: daysSince(incident.lastChecked, now),
    href: `/#/cases?case=${encodeURIComponent(incident.id)}`,
  }));
  const cves: EditorialItem[] = staleCves(now).map((entry) => ({
    id: entry.id,
    kind: 'cve',
    reason: 'recheck-due',
    title: { ja: `${entry.id} — ${entry.product}`, en: `${entry.id} — ${entry.productEn}` },
    lastChecked: entry.lastChecked,
    daysSinceChecked: daysSince(entry.lastChecked, now),
    href: '/#/cves',
  }));
  return [...cases, ...cves];
}

export function sourceOpsSummary(now: Date = new Date()): SourceOpsSummary {
  const checked = [...REAL_INCIDENTS.map((incident) => incident.lastChecked), ...CVES.map((entry) => entry.lastChecked)].sort();
  return {
    cases: REAL_INCIDENTS.length,
    cves: CVES.length,
    staleCases: staleCases(now).length,
    staleCves: staleCves(now).length,
    followupCases: followupCases(now).length,
    editorialQueue: editorialQueue(now).length,
    latestChecked: checked[checked.length - 1] ?? '',
  };
}
