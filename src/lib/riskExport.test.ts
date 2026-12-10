import { describe, expect, it } from 'vitest';
import { createRiskExport, RISK_EXPORT_VERSION, riskExportToJson, riskExportToMarkdown } from './riskExport';

describe('リスク判定のエクスポート', () => {
  it('回答のあるテーマだけを出力する', () => {
    const data = createRiskExport({
      csrf: { changes: 'yes', cookieAuth: 'yes', token: 'no', sameSite: 'no' },
    }, new Date('2026-12-10T00:00:00Z'));

    expect(data.topics).toHaveLength(1);
    expect(data.topics[0].id).toBe('csrf');
    expect(data.schemaVersion).toBe(RISK_EXPORT_VERSION);
    expect(data.generatedAt).toBe('2026-12-10T00:00:00.000Z');
    expect(data.disclaimer).toContain('正式な診断');
  });

  it('Markdown に判定・理由・前提・限界の注意が含まれる', () => {
    const data = createRiskExport({
      'sql-injection': { usesDb: 'yes', parameterized: 'no', waf: 'no', inputSource: 'internet' },
    });
    const markdown = riskExportToMarkdown(data);

    expect(markdown).toContain('# リスク判定の整理');
    expect(markdown).toContain('## ');
    expect(markdown).toContain('判定の理由:');
    expect(markdown).toContain('前提:');
    expect(markdown).toContain('残存リスク:');
    expect(markdown).toContain('根拠:');
  });

  it('JSON はスキーマ版とテーマ配列を持つ', () => {
    const data = createRiskExport({});
    const parsed = JSON.parse(riskExportToJson(data)) as {
      schemaVersion: string;
      topics: unknown[];
    };

    expect(parsed.schemaVersion).toBe(RISK_EXPORT_VERSION);
    expect(parsed.topics).toEqual([]);
    expect(riskExportToMarkdown(data)).toContain('回答のあるテーマはありません');
  });

  it('回答が一部だけでも未回答として安全側に断定しない', () => {
    const data = createRiskExport({ 'open-redirect': { input: 'yes' } });
    const topic = data.topics[0];

    expect(topic.level).toBe('investigate');
    expect(topic.residualRisk.length).toBeGreaterThan(0);
  });
});
