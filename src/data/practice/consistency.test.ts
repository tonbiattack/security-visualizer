import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import { RISK_TOPICS } from '../riskTopics';
import { OWNERSHIP, OWNERSHIP_MAP } from './roles';
import { DEFENSES, effectOf, COMBO_PRESETS } from './defenses';
import { CHAIN_SCENARIOS } from './chains';
import { TAXONOMY } from './taxonomy';
import { FINDINGS } from '../findings';

describe('実務ツールのデータ整合', () => {
  it('すべての教材に持ち主の整理がある', () => {
    for (const lesson of LESSONS) {
      const ownership = OWNERSHIP_MAP.get(lesson.slug);
      expect(ownership, lesson.slug).toBeTruthy();
      expect(ownership?.items.length ?? 0).toBeGreaterThan(0);
    }
    expect(OWNERSHIP).toHaveLength(LESSONS.length);
  });

  it('持ち主の項目は役割・確認先・確認方法を持つ', () => {
    for (const entry of OWNERSHIP) {
      for (const item of entry.items) {
        expect(item.measure.length).toBeGreaterThan(0);
        expect(item.roles.length).toBeGreaterThan(0);
        expect(item.confirm.length).toBeGreaterThan(0);
        expect(item.verify.length).toBeGreaterThan(0);
      }
    }
  });

  it('全テーマで全防御策の評価が返る', () => {
    for (const topic of RISK_TOPICS) {
      for (const defense of DEFENSES) {
        const effect = effectOf(topic.id, defense.id);
        expect(['root', 'mitigation', 'partial', 'none']).toContain(effect.kind);
        expect(effect.note.length).toBeGreaterThan(0);
      }
    }
  });

  it('原因を断つ対策がすべてのテーマに存在する', () => {
    for (const topic of RISK_TOPICS) {
      const hasRoot = DEFENSES.some((defense) => effectOf(topic.id, defense.id).kind === 'root');
      expect(hasRoot, topic.id).toBe(true);
    }
  });

  it('プリセットの防御策は実在する', () => {
    const ids = new Set(DEFENSES.map((defense) => defense.id));
    for (const preset of COMBO_PRESETS) {
      expect(preset.defenses.length).toBeGreaterThan(0);
      for (const id of preset.defenses) expect(ids.has(id)).toBe(true);
    }
  });

  it('連鎖のステップは実在するノードと教材を参照する', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const scenario of CHAIN_SCENARIOS) {
      const nodes = new Set(scenario.nodes.map((node) => node.id));
      for (const step of scenario.steps) {
        expect(nodes.has(step.from)).toBe(true);
        expect(nodes.has(step.to)).toBe(true);
        expect(step.breaks.length).toBeGreaterThan(0);
      }
      for (const slug of scenario.lessons) expect(slugs.has(slug)).toBe(true);
      expect(scenario.limits.length).toBeGreaterThan(0);
    }
  });

  it('教材側の CWE は逆引きデータと一致する', () => {
    const known = new Set(FINDINGS.flatMap((finding) => finding.cwes.map((cwe) => cwe.id)));
    for (const item of TAXONOMY) {
      for (const cwe of item.cwes) {
        expect(cwe).toMatch(/^CWE-\d+$/);
        expect(known.has(cwe), item.slug + " " + cwe).toBe(true);
      }
    }
  });
});
