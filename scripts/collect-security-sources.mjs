#!/usr/bin/env node
/**
 * 公開情報の収集（Issue #61 / #90）。
 *
 * NVD の最近の CVE と CISA KEV を取得して JSON で出力する。取得結果は保存せず、
 * 人が確認してから data に反映する（自動コミットはしない）。
 * API キーは不要。大量アクセスを避けるため、既定では 30 日以内・CVSS 7 以上に絞り、
 * 連続呼び出しの間隔を空ける。
 *
 * #90 で追加したこと:
 * - 既存の CVE / 事故データと照合し、重複（known）と新規（new）を分ける。
 * - 既存事故の最終確認日が古いものを「続報待ち」として出力する。
 * - 新規候補と続報待ちを「編集待ちキュー」にまとめる。
 * - NVD / KEV の取得失敗を failures に残し、片方が失敗してももう片方を出力する。
 * - `--self-test` でモックデータによる重複排除・失敗記録・続報・未確認非公開を検証する。
 */

import fs from 'node:fs';
import path from 'node:path';

const DAYS = Number(process.env.COLLECT_DAYS ?? 30);
const MIN_CVSS = Number(process.env.COLLECT_MIN_CVSS ?? 7);
const MAX_ITEMS = Number(process.env.COLLECT_MAX ?? 50);
const FOLLOWUP_DAYS = Number(process.env.COLLECT_FOLLOWUP_DAYS ?? 30);
const USER_AGENT = 'security-visualizer-collector (educational project)';
const ROOT = process.cwd();

function fmt(date) {
  const iso = date.toISOString();
  return iso.slice(0, 19) + '.000';
}

function score(cve) {
  const metrics = cve.metrics ?? {};
  for (const key of ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30', 'cvssMetricV2']) {
    const list = metrics[key];
    if (!Array.isArray(list) || list.length === 0) continue;
    const primary = list.find((m) => m.type === 'Primary') ?? list[0];
    return {
      version: primary.cvssData?.version ?? key,
      score: primary.cvssData?.baseScore ?? null,
      severity: primary.cvssData?.baseSeverity ?? primary.baseSeverity ?? null,
      vector: primary.cvssData?.vectorString ?? null,
    };
  }
  return null;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

/** 既存データから CVE ID と事故の最終確認日を読む（Node で TS を直接 import しない）。 */
export function readExisting(root = ROOT) {
  const cvesPath = path.join(root, 'src', 'data', 'cves.ts');
  const casesPath = path.join(root, 'src', 'data', 'cases.ts');
  const cvesText = (fs.existsSync(cvesPath) ? fs.readFileSync(cvesPath, 'utf8') : '').replace(/\r\n/g, '\n');
  const casesText = (fs.existsSync(casesPath) ? fs.readFileSync(casesPath, 'utf8') : '').replace(/\r\n/g, '\n');

  const cveIds = new Set([...cvesText.matchAll(/id:\s*'(CVE-\d{4}-\d+)'/g)].map((m) => m[1]));
  const checkedDefault = /const CHECKED = '(\d{4}-\d{2}-\d{2})'/.exec(casesText)?.[1] ?? null;
  const realStart = casesText.indexOf('export const REAL_INCIDENTS');
  const caseStart = casesText.indexOf('export const CASE_STUDIES');
  const realText = realStart >= 0 ? casesText.slice(realStart, caseStart > realStart ? caseStart : undefined) : casesText;

  const incidents = [];
  const caseBlocks = realText.split(/\n\s*\{\n\s*id:\s*'/).slice(1);
  for (const block of caseBlocks) {
    const id = /^([a-z0-9-]+)'/.exec(block)?.[1];
    if (!id) continue;
    const organization = /organization:\s*'([^']+)'/.exec(block)?.[1] ?? id;
    const explicit = /lastChecked:\s*'(\d{4}-\d{2}-\d{2})'/.exec(block)?.[1] ?? null;
    const checked = explicit ?? (/lastChecked:\s*CHECKED/.test(block) ? checkedDefault : null);
    const sources = [...block.matchAll(/url:\s*'(https:\/\/[^']+)'/g)].map((m) => m[1]);
    incidents.push({ id, organization, lastChecked: checked, sources });
  }

  return { cveIds, incidents };
}

function daysBetween(fromIso, now) {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return null;
  return Math.floor((to - from) / 86400000);
}

/**
 * 取得結果と既存データから出力を組み立てる（純粋関数。self-test で使う）。
 * @param {{ vulnerabilities: any[], kev: any, existing: { cveIds: Set<string>, incidents: any[] }, now: Date, days: number, failures?: { source: string, message: string }[] }} input
 */
export function buildOutput({ vulnerabilities, kev, existing, now, days, failures = [] }) {
  const kevList = kev?.vulnerabilities ?? [];
  const kevIds = new Set(kevList.map((v) => v.cveID));
  const kevById = new Map(kevList.map((v) => [v.cveID, v]));

  const candidates = vulnerabilities.map((cve) => {
    const known = existing.cveIds.has(cve.id);
    const matchedCaseIds = existing.incidents
      .filter((incident) => incident.sources.some((url) => url.includes(cve.id)))
      .map((incident) => incident.id);
    return {
      ...cve,
      status: known ? 'known' : 'new',
      matchedCaseIds,
      kev: kevIds.has(cve.id),
      kevDate: kevById.get(cve.id)?.dateAdded ?? null,
    };
  });

  const kevRows = candidates.map((cve) => ({
    id: cve.id,
    kev: cve.kev,
    kevDate: cve.kevDate,
    status: cve.status,
  }));

  const followups = existing.incidents
    .map((incident) => {
      const age = incident.lastChecked ? daysBetween(incident.lastChecked, now) : null;
      return { ...incident, daysSinceChecked: age };
    })
    .filter((incident) => incident.daysSinceChecked !== null && incident.daysSinceChecked >= FOLLOWUP_DAYS);

  const editorialQueue = [
    ...candidates
      .filter((cve) => cve.status === 'new')
      .map((cve) => ({
        kind: 'cve',
        id: cve.id,
        reason: 'new-candidate',
        summary: cve.summary,
        references: cve.references,
      })),
    ...followups.map((incident) => ({
      kind: 'case',
      id: incident.id,
      reason: 'followup-due',
      organization: incident.organization,
      lastChecked: incident.lastChecked,
      daysSinceChecked: incident.daysSinceChecked,
      sources: incident.sources,
    })),
  ];

  const start = new Date(now.getTime() - days * 86400000);
  return {
    collectedAt: now.toISOString(),
    window: { start: start.toISOString(), end: now.toISOString(), days },
    kevCatalogVersion: kev?.catalogVersion ?? null,
    kevCount: kevIds.size,
    candidates,
    kev: kevRows,
    followups,
    editorialQueue,
    failures,
    summary: {
      candidates: candidates.length,
      newCandidates: candidates.filter((cve) => cve.status === 'new').length,
      knownCandidates: candidates.filter((cve) => cve.status === 'known').length,
      kevHits: candidates.filter((cve) => cve.kev).length,
      followups: followups.length,
      editorialQueue: editorialQueue.length,
      failures: failures.length,
    },
    note: 'This output is a candidate list. Verify each item against the primary advisory before adding it to the lessons. Nothing is published automatically.',
  };
}

function selfTest() {
  const now = new Date('2026-12-16T00:00:00Z');
  const existing = {
    cveIds: new Set(['CVE-2021-44228']),
    incidents: [
      { id: 'old-incident', organization: 'Old Org', lastChecked: '2026-10-01', sources: ['https://example.test/old'] },
      { id: 'fresh-incident', organization: 'Fresh Org', lastChecked: '2026-12-14', sources: ['https://example.test/fresh'] },
    ],
  };
  const vulnerabilities = [
    { id: 'CVE-2021-44228', published: '2021-12-10', modified: '2026-12-01', summary: 'known', cvss: { score: 10 }, weaknesses: [], references: [] },
    { id: 'CVE-2099-0001', published: '2026-12-01', modified: '2026-12-02', summary: 'new', cvss: { score: 9.8 }, weaknesses: [], references: ['https://example.test/advisory'] },
  ];
  const kev = { catalogVersion: 'test', vulnerabilities: [{ cveID: 'CVE-2099-0001', dateAdded: '2026-12-03' }] };
  const output = buildOutput({
    vulnerabilities,
    kev,
    existing,
    now,
    days: 30,
    failures: [{ source: 'nvd', message: 'simulated failure' }],
  });

  const assert = (condition, message) => {
    if (!condition) throw new Error(`self-test failed: ${message}`);
  };
  assert(output.candidates.find((cve) => cve.id === 'CVE-2021-44228')?.status === 'known', 'existing CVE must be known');
  assert(output.candidates.find((cve) => cve.id === 'CVE-2099-0001')?.status === 'new', 'new CVE must be new');
  assert(output.candidates.find((cve) => cve.id === 'CVE-2099-0001')?.kev === true, 'KEV hit must be marked');
  assert(output.followups.length === 1 && output.followups[0].id === 'old-incident', 'old incident must be a follow-up');
  assert(output.editorialQueue.some((item) => item.kind === 'cve' && item.id === 'CVE-2099-0001'), 'new CVE must be queued');
  assert(output.editorialQueue.some((item) => item.kind === 'case' && item.id === 'old-incident'), 'follow-up must be queued');
  assert(output.failures.length === 1, 'failure must be recorded');
  assert(output.summary.newCandidates === 1 && output.summary.knownCandidates === 1, 'summary counts must match');
  assert(output.note.includes('Nothing is published automatically'), 'note must state no auto-publish');
  console.log('collect-security-sources self-test: ok');
}

async function main() {
  if (process.argv.includes('--self-test')) {
    selfTest();
    return;
  }

  const now = new Date();
  const start = new Date(now.getTime() - DAYS * 86400000);
  const failures = [];
  let nvd = { vulnerabilities: [] };
  let kev = { vulnerabilities: [] };

  try {
    const params = new URLSearchParams({
      pubStartDate: fmt(start),
      pubEndDate: fmt(now),
      resultsPerPage: String(MAX_ITEMS),
    });
    nvd = await fetchJson(`https://services.nvd.nist.gov/rest/json/cves/2.0?${params}`);
  } catch (error) {
    failures.push({ source: 'nvd', message: String(error?.message ?? error) });
  }

  try {
    await new Promise((resolve) => setTimeout(resolve, 6000));
    kev = await fetchJson('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');
  } catch (error) {
    failures.push({ source: 'kev', message: String(error?.message ?? error) });
  }

  const vulnerabilities = (nvd.vulnerabilities ?? [])
    .map((item) => item.cve)
    .map((cve) => ({
      id: cve.id,
      published: cve.published,
      modified: cve.lastModified,
      summary: (cve.descriptions ?? []).find((d) => d.lang === 'en')?.value ?? '',
      cvss: score(cve),
      weaknesses: (cve.weaknesses ?? [])
        .flatMap((w) => w.description ?? [])
        .filter((d) => d.lang === 'en')
        .map((d) => d.value),
      references: (cve.references ?? []).map((r) => r.url),
    }))
    .filter((cve) => (cve.cvss?.score ?? 0) >= MIN_CVSS);

  const existing = readExisting();
  const output = buildOutput({ vulnerabilities, kev, existing, now, days: DAYS, failures });
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
}

if (process.argv[1]?.endsWith('collect-security-sources.mjs')) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
