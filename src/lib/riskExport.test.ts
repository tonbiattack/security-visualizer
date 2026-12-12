import { describe, expect, it } from 'vitest';
import { createRiskExport, RISK_EXPORT_VERSION, riskExportToJson, riskExportToMarkdown } from './riskExport';
import { LEVEL_META } from './risk';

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

  it('英語では判定ラベルと見出しだけを英語にし、判定 ID は変えない', () => {
    const answers = { csrf: { changes: 'yes', cookieAuth: 'yes', token: 'no', sameSite: 'no' } };
    const ja = createRiskExport(answers, new Date('2026-12-10T00:00:00Z'), 'ja');
    const en = createRiskExport(answers, new Date('2026-12-10T00:00:00Z'), 'en');

    expect(en.lang).toBe('en');
    expect(en.topics[0].level).toBe(ja.topics[0].level);
    expect(en.topics[0].title).toBe(ja.topics[0].title);
    expect(en.topics[0].levelLabel).toBe(LEVEL_META[en.topics[0].level as keyof typeof LEVEL_META].labelEn);
    expect(ja.topics[0].levelLabel).toBe(LEVEL_META[ja.topics[0].level as keyof typeof LEVEL_META].label);
    expect(en.disclaimer).toContain('not a formal assessment');

    const markdown = riskExportToMarkdown(en);
    expect(markdown).toContain('# Risk assessment summary');
    expect(markdown).toContain(`(${en.topics[0].level})`);
    expect(markdown).not.toContain('判定の理由');
  });

  it('英語の空エクスポートは英語の案内を返す', () => {
    const data = createRiskExport({}, new Date('2026-12-10T00:00:00Z'), 'en');
    expect(riskExportToMarkdown(data)).toContain('No topics have answers yet');
  });
});
