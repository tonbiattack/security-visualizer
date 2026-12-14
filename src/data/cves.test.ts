import { describe, expect, it } from 'vitest';
import { CVES, CWE_INFO, cvesForLesson, cweInfo } from './cves';
import { LESSONS } from './lessons';

describe('CVE 参照データ', () => {
  it('ID が CVE-YYYY-NNNN 形式で一意', () => {
    const ids = CVES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of CVES) {
      expect(entry.id).toMatch(/^CVE-\d{4}-\d{4,}$/);
    }
  });

  it('CVSS は 0〜10 で、版・ベクトル・出典を持つ', () => {
    for (const entry of CVES) {
      expect(entry.cvss.score).toBeGreaterThanOrEqual(0);
      expect(entry.cvss.score).toBeLessThanOrEqual(10);
      expect(['3.1', '4.0']).toContain(entry.cvss.version);
      expect(entry.cvss.vector.startsWith('CVSS:')).toBe(true);
      expect(entry.cvss.source.length).toBeGreaterThan(0);
    }
  });

  it('CWE は MITRE の定義（このリポジトリで扱う範囲）に存在する', () => {
    for (const entry of CVES) {
      for (const cwe of entry.cwes) {
        const info = cweInfo(cwe);
        expect(info, `${entry.id} の ${cwe}`).toBeDefined();
        expect(info?.url).toContain('cwe.mitre.org/data/definitions/');
      }
    }
  });

  it('KEV 掲載には追加日があり、未掲載には日付がない', () => {
    for (const entry of CVES) {
      if (entry.kev.listed) {
        expect(entry.kev.added, entry.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      } else {
        expect(entry.kev.added).toBeUndefined();
      }
    }
  });

  it('悪用の確認状況が KEV と矛盾しない', () => {
    for (const entry of CVES) {
      if (entry.kev.listed) expect(entry.exploitation).toBe('confirmed');
      if (entry.exploitation === 'not-confirmed') expect(entry.kev.listed).toBe(false);
    }
  });

  it('関連教材は実在し、対応の理由を持つ', () => {
    for (const entry of CVES) {
      expect(entry.lessons.length).toBeGreaterThan(0);
      for (const link of entry.lessons) {
        expect(LESSONS.some((lesson) => lesson.slug === link.slug), `${entry.id}: ${link.slug}`).toBe(true);
        expect(['direct', 'reference']).toContain(link.relation);
        expect(link.note.ja.length).toBeGreaterThan(0);
        expect(link.note.en.length).toBeGreaterThan(0);
      }
    }
  });

  it('公開日と確認日は日付形式で、確認日が公開日以降', () => {
    for (const entry of CVES) {
      expect(entry.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.lastChecked >= entry.published, entry.id).toBe(true);
    }
  });

  it('教材から逆引きできる', () => {
    expect(cvesForLesson('sql-injection').map((entry) => entry.id)).toContain('CVE-2023-34362');
    expect(cvesForLesson('command-injection')).toHaveLength(3);
    expect(cvesForLesson('not-a-lesson')).toEqual([]);
  });

  it('CWE_INFO の URL が MITRE を指す', () => {
    for (const info of Object.values(CWE_INFO)) {
      expect(info.url).toBe(`https://cwe.mitre.org/data/definitions/${info.id.replace('CWE-', '')}.html`);
    }
  });
});
