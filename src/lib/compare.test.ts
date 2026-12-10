import { describe, expect, it } from 'vitest';
import { compareDesign, compareToMarkdown, SNAPSHOT_DEFAULT, type DesignSnapshot } from './compare';

const base: DesignSnapshot = {
  exposure: 'internet',
  auth: 'password',
  personalData: 'no',
  externalCalls: 'no',
  adminPath: 'no',
  network: 'flat',
  waf: 'no',
  dbPrivilege: 'shared',
  tls: 'yes',
  defenses: [],
};

function topic(result: ReturnType<typeof compareDesign>, id: string) {
  return result.topics.find((entry) => entry.topicId === id);
}

describe('compareDesign', () => {
  it('WAF の追加だけで SQLi を根本解消として扱わない', () => {
    const result = compareDesign(base, { ...base, waf: 'yes', defenses: ['waf'] });
    const sqli = topic(result, 'sql-injection');
    expect(sqli?.change).not.toBe('fixed');
    expect(sqli?.change).toBe('detection-only');
    expect(sqli?.reasons.join()).toContain('原因は残ります');
    expect(result.axes.rootCause).toHaveLength(0);
  });

  it('DB の最小権限は被害範囲の低減として表示する', () => {
    const result = compareDesign(base, { ...base, dbPrivilege: 'least-privilege' });
    const sqli = topic(result, 'sql-injection');
    expect(sqli?.change).toBe('limited-impact');
    expect(result.axes.impact.join()).toContain('SQL');
    expect(result.residualRisks.join()).toContain('原因');
  });

  it('パラメータ化 SQL は根本原因の解消として表示する', () => {
    const result = compareDesign(base, { ...base, defenses: ['code-fix'] });
    const sqli = topic(result, 'sql-injection');
    expect(sqli?.change).toBe('fixed');
    expect(result.axes.rootCause.join()).toContain('SQL');
  });

  it('原因を断つ対策を外すと悪化として表示する', () => {
    const result = compareDesign({ ...base, defenses: ['code-fix'] }, base);
    expect(topic(result, 'sql-injection')?.change).toBe('worsened');
    expect(topic(result, 'sql-injection')?.reasons.join()).toContain('原因を断つ対策が外れています');
  });

  it('公開範囲を狭めると到達可能性の低減として表示する', () => {
    const result = compareDesign(base, { ...base, exposure: 'local' });
    const idor = topic(result, 'idor');
    expect(idor?.change).toBe('reduced-reach');
    expect(result.axes.reachability.length).toBeGreaterThan(0);
  });

  it('不明な入力が残る同一条件は判定不能にする', () => {
    const unknown: DesignSnapshot = { ...SNAPSHOT_DEFAULT, defenses: [] };
    const result = compareDesign(unknown, unknown);
    expect(result.topics.every((entry) => entry.change === 'unknown')).toBe(true);
    expect(result.unknowns.length).toBeGreaterThan(0);
  });

  it('同じ入力なら同じ結果を返し、Markdown に限界を残す', () => {
    const a = compareDesign(base, { ...base, defenses: ['waf', 'monitoring'] });
    const b = compareDesign(base, { ...base, defenses: ['waf', 'monitoring'] });
    expect(a).toEqual(b);
    const markdown = compareToMarkdown(a);
    expect(markdown).toContain('正式なリスク評価や対応免除の代わりではありません');
    expect(markdown).toContain('## 変化');
  });

  it('複数の対策を組み合わせても、根拠のない安全保証を書かない', () => {
    const result = compareDesign(base, { ...base, waf: 'yes', defenses: ['waf', 'monitoring', 'segmentation'] });
    const text = JSON.stringify(result);
    expect(text).not.toMatch(/%|100%|安全です|完全に安全|必ず/);
  });
});
