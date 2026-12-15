import { describe, expect, it } from 'vitest';
import { compareDesign } from '../lib/compare';
import { REAL_INCIDENTS } from './cases';
import { INCIDENT_BEFORE_AFTERS } from './incidentBeforeAfters';
import type { DesignSnapshot } from '../lib/compare';

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;

function checkLocalized(value: { ja: string; en: string }, where: string) {
  expect(value.ja.trim(), `${where}: ja`).not.toBe('');
  expect(value.en.trim(), `${where}: en`).not.toBe('');
  expect(value.en, `${where}: en has Japanese`).not.toMatch(JAPANESE);
}

function checkSnapshot(snapshot: DesignSnapshot, where: string) {
  expect(Array.isArray(snapshot.defenses), `${where}: defenses`).toBe(true);
  expect(snapshot.exposure, `${where}: exposure`).toMatch(/^(internet|intranet|local|unknown)$/);
  expect(snapshot.auth, `${where}: auth`).toMatch(/^(none|password|mfa|oauth|unknown)$/);
  expect(snapshot.network, `${where}: network`).toMatch(/^(flat|segmented|isolated|unknown)$/);
  expect(snapshot.dbPrivilege, `${where}: dbPrivilege`).toMatch(/^(shared|least-privilege|unknown)$/);
}

describe('INCIDENT_BEFORE_AFTERS（#95）', () => {
  it('実在事故への対応が重複なく、REAL_INCIDENTS に存在する', () => {
    const ids = INCIDENT_BEFORE_AFTERS.map((entry) => entry.incidentId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(
        REAL_INCIDENTS.some((incident) => incident.id === id),
        id,
      ).toBe(true);
    }
  });

  it('日英の学習テーマ・モデル・限界・変更・復旧・確認・未対応軸が揃っている', () => {
    for (const entry of INCIDENT_BEFORE_AFTERS) {
      const where = entry.incidentId;
      checkLocalized(entry.theme, `${where} theme`);
      checkLocalized(entry.model, `${where} model`);
      checkLocalized(entry.fictional, `${where} fictional`);
      checkLocalized(entry.recovery, `${where} recovery`);
      expect(entry.changes.length, `${where} changes`).toBeGreaterThan(0);
      expect(entry.checks.length, `${where} checks`).toBeGreaterThan(0);
      expect(entry.unmodeled.length, `${where} unmodeled`).toBeGreaterThan(0);
      entry.changes.forEach((item, index) => checkLocalized(item, `${where} changes[${index}]`));
      entry.checks.forEach((item, index) => checkLocalized(item, `${where} checks[${index}]`));
      entry.unmodeled.forEach((item, index) => checkLocalized(item, `${where} unmodeled[${index}]`));
    }
  });

  it('Before / After の入力が有効で、Before と After が異なる', () => {
    for (const entry of INCIDENT_BEFORE_AFTERS) {
      checkSnapshot(entry.before, `${entry.incidentId} before`);
      checkSnapshot(entry.after, `${entry.incidentId} after`);
      expect(entry.before, `${entry.incidentId}: before equals after`).not.toEqual(entry.after);
    }
  });

  it('共有の compareDesign で変化が1つ以上検出され、原因は防げたと判定しない', () => {
    for (const entry of INCIDENT_BEFORE_AFTERS) {
      const result = compareDesign(entry.before, entry.after, 'ja');
      expect(
        result.topics.some((topic) => topic.change !== 'unchanged'),
        `${entry.incidentId}: no topic changed`,
      ).toBe(true);
      expect(result.limits).toContain('正式');
    }
  });

  it('実事故の事実は cases.ts を正本とし、モデル側で「防げた」と断定しない', () => {
    for (const entry of INCIDENT_BEFORE_AFTERS) {
      for (const value of [entry.theme, entry.model, entry.fictional]) {
        expect(value.ja).not.toMatch(/防げた|防止できた/);
        expect(value.en).not.toMatch(/would have prevented/i);
      }
      for (const item of entry.changes) {
        expect(item.ja).not.toMatch(/防げた|防止できた/);
      }
    }
  });
});
