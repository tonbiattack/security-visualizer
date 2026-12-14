import { INCIDENT_KIND_LABELS, REAL_INCIDENTS } from '../data/cases.ts';
import { UPDATES, type UpdateEntry } from '../data/updates.ts';

export interface FeedEntry {
  /** フィード全体で一意。訂正しても変えない。 */
  id: string;
  title: string;
  summary: string;
  /** サイト内パス（先頭が /）。 */
  path: string;
  published: string;
  updated: string;
  kind: 'lesson' | 'case' | 'tool' | 'fix';
}

export interface FeedOptions {
  lang: 'ja' | 'en';
  baseUrl: string;
  selfPath: string;
  /** 生成時刻（テストで固定するため引数にする）。 */
  now: string;
  limit?: number;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rfc3339(date: string): string {
  return `${date}T00:00:00Z`;
}

/** 事故と更新履歴から、言語ごとのフィード項目を作る。 */
export function feedEntries(lang: 'ja' | 'en'): FeedEntry[] {
  const cases: FeedEntry[] = REAL_INCIDENTS.map((incident) => ({
    id: `case:${incident.id}`,
    title:
      lang === 'ja'
        ? `${incident.organization} — ${INCIDENT_KIND_LABELS[incident.kind].ja}`
        : `${incident.organizationEn} — ${INCIDENT_KIND_LABELS[incident.kind].en}`,
    summary: incident.confirmed[lang],
    path: `/#/cases?case=${encodeURIComponent(incident.id)}`,
    published: incident.disclosedOn,
    updated: incident.lastChecked > incident.disclosedOn ? incident.lastChecked : incident.disclosedOn,
    kind: 'case',
  }));

  const updates: FeedEntry[] = UPDATES.map((entry: UpdateEntry) => ({
    id: `update:${entry.id}`,
    title: entry[lang].title,
    summary: entry[lang].summary,
    path: entry.url,
    published: entry.published,
    updated: entry.updated ?? entry.published,
    kind: entry.kind,
  }));

  return [...cases, ...updates].sort((a, b) => b.updated.localeCompare(a.updated) || b.id.localeCompare(a.id));
}

export function entryUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

/** Atom 1.0 のフィードを組み立てる。 */
export function atomFeed(options: FeedOptions): string {
  const { lang, baseUrl, selfPath, now, limit = 40 } = options;
  const entries = feedEntries(lang).slice(0, limit);
  const site = baseUrl.replace(/\/$/, '');
  const self = `${site}${selfPath}`;
  const title = lang === 'ja' ? 'Security Visualizer — 教材と事故ケースの更新' : 'Security Visualizer — lesson and incident updates';
  const feedUpdated = entries[0]?.updated ?? now;

  const items = entries
    .map((entry) => {
      const url = entryUrl(site, entry.path);
      return `  <entry>
    <id>tag:security-visualizer,2026:${escapeXml(entry.id)}</id>
    <title type="text">${escapeXml(entry.title)}</title>
    <link rel="alternate" type="text/html" href="${escapeXml(url)}"/>
    <published>${rfc3339(entry.published)}</published>
    <updated>${rfc3339(entry.updated)}</updated>
    <category term="${entry.kind}"/>
    <summary type="text">${escapeXml(entry.summary)}</summary>
  </entry>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
  <id>${escapeXml(self)}</id>
  <title type="text">${escapeXml(title)}</title>
  <updated>${rfc3339(feedUpdated)}</updated>
  <link rel="self" type="application/atom+xml" href="${escapeXml(self)}"/>
  <link rel="alternate" type="text/html" href="${escapeXml(lang === 'ja' ? `${site}/` : `${site}/en/`)}"/>
  <author>
    <name>Security Visualizer</name>
    <uri>${escapeXml(site)}/</uri>
  </author>
${items}
</feed>
`;
}
