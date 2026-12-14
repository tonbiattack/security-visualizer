#!/usr/bin/env node
/**
 * 公開情報の収集（Issue #61）。
 *
 * NVD の最近の CVE と CISA KEV を取得して JSON で出力する。取得結果は保存せず、
 * 人が確認してから data に反映する（自動コミットはしない）。
 * API キーは不要。大量アクセスを避けるため、既定では 30 日以内・CVSS 7 以上に絞り、
 * 連続呼び出しの間隔を空ける。
 */

const DAYS = Number(process.env.COLLECT_DAYS ?? 30);
const MIN_CVSS = Number(process.env.COLLECT_MIN_CVSS ?? 7);
const MAX_ITEMS = Number(process.env.COLLECT_MAX ?? 50);
const USER_AGENT = 'security-visualizer-collector (educational project)';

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

async function main() {
  const end = new Date();
  const start = new Date(end.getTime() - DAYS * 86400000);
  const params = new URLSearchParams({
    pubStartDate: fmt(start),
    pubEndDate: fmt(end),
    resultsPerPage: String(MAX_ITEMS),
  });
  const nvd = await fetchJson(`https://services.nvd.nist.gov/rest/json/cves/2.0?${params}`);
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

  await new Promise((resolve) => setTimeout(resolve, 6000));
  const kev = await fetchJson('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');
  const kevIds = new Set((kev.vulnerabilities ?? []).map((v) => v.cveID));
  const withKev = vulnerabilities.map((cve) => ({
    id: cve.id,
    kev: kevIds.has(cve.id),
    kevDate: kevIds.has(cve.id)
      ? kev.vulnerabilities.find((v) => v.cveID === cve.id)?.dateAdded ?? null
      : null,
  }));

  const output = {
    collectedAt: new Date().toISOString(),
    window: { start: start.toISOString(), end: end.toISOString(), days: DAYS },
    kevCatalogVersion: kev.catalogVersion ?? null,
    kevCount: kevIds.size,
    candidates: vulnerabilities,
    kev: withKev,
    note: 'This output is a candidate list. Verify each item against the primary advisory before adding it to the lessons.',
  };
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
