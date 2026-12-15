import { describe, expect, it } from 'vitest';
import {
  AI_PROFILE_DEFAULT,
  AI_PROFILE_LABELS,
  AI_RULES_VERSION,
  AI_SOURCES_CHECKED_ON,
  aiResidualToJson,
  aiResidualToMarkdown,
  aiReviewToJson,
  aiReviewToMarkdown,
  compareAiResidual,
  reviewAiDesign,
  unknownsOfAi,
  type AiProfile,
} from './aiReview';

const full: AiProfile = {
  model: 'hosted',
  rag: 'yes',
  vectorDb: 'yes',
  mcp: 'yes',
  tools: 'yes',
  externalApi: 'yes',
  sandbox: 'no',
  dataStorage: 'yes',
  approval: 'no',
  auth: 'no',
  audit: 'no',
  promptInjectionDefense: 'no',
  outputHandling: 'no',
  leastPrivilege: 'no',
  dataClassification: 'no',
};

describe('reviewAiDesign', () => {
  it('既定の不明入力では未確認を列挙し、安全と判定しない', () => {
    const result = reviewAiDesign(AI_PROFILE_DEFAULT, 'ja');
    expect(result.unknowns).toEqual(
      (Object.keys(AI_PROFILE_LABELS) as (keyof AiProfile)[])
        .filter((key) => AI_PROFILE_DEFAULT[key] === 'unknown')
        .map((key) => AI_PROFILE_LABELS[key]),
    );
    expect(result.items.map((item) => item.id)).toEqual(
      expect.arrayContaining(['boundary-model', 'input-prompt-injection', 'input-output-handling', 'audit-logging', 'model-access']),
    );
    expect(result.items.map((item) => item.id)).not.toContain('boundary-rag');
    expect(result.items.map((item) => item.id)).not.toContain('boundary-mcp');
    expect(result.limits).toContain('正式なリスク評価');
  });

  it('RAG・MCP・ツール・外部API の条件で確認項目を出し分ける', () => {
    const result = reviewAiDesign(full, 'ja');
    const ids = result.items.map((item) => item.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'boundary-rag',
        'boundary-mcp',
        'boundary-external',
        'auth-tools',
        'auth-approval',
        'least-privilege-tools',
        'sandbox-tools',
        'data-leakage',
        'data-storage',
      ]),
    );
    for (const item of result.items) {
      expect(item.reason.length).toBeGreaterThan(0);
      expect(item.howToCheck.length).toBeGreaterThan(0);
      expect(item.lessons.length).toBeGreaterThan(0);
      expect(item.sources.length).toBeGreaterThan(0);
    }
    expect(result.unknowns).toEqual([]);
  });

  it('英語では英語の項目と出典を返し、日本語を含まない', () => {
    const result = reviewAiDesign(full, 'en');
    expect(result.items.every((item) => !/[\u3040-\u30ff\u4e00-\u9fff]/.test(item.title + item.reason + item.impact + item.howToCheck))).toBe(true);
    expect(result.unknowns).toEqual([]);
    expect(result.limits).toContain('learning checklist');
  });

  it('Markdown と JSON に版・確認日・出典を含める', () => {
    const result = reviewAiDesign(full, 'ja');
    const md = aiReviewToMarkdown(result, 'ja');
    expect(md).toContain(AI_RULES_VERSION);
    expect(md).toContain(AI_SOURCES_CHECKED_ON);
    expect(md).toContain('OWASP GenAI Security Project');
    const json = JSON.parse(aiReviewToJson(result)) as { version: string; items: unknown[] };
    expect(json.version).toBe('security-visualizer/ai-review@1');
    expect(json.items.length).toBe(result.items.length);
  });
});

describe('compareAiResidual', () => {
  it('対策前後で改善・悪化・変化なし・判定不能を分ける', () => {
    const before: AiProfile = { ...full, promptInjectionDefense: 'no', outputHandling: 'no', audit: 'no' };
    const after: AiProfile = { ...full, promptInjectionDefense: 'yes', outputHandling: 'yes', audit: 'yes' };
    const result = compareAiResidual(before, after, 'ja');
    const byKey = Object.fromEntries(result.axes.map((axis) => [axis.key, axis]));
    expect(byKey.promptInjection.change).toBe('improved');
    expect(byKey.audit.change).toBe('improved');
    expect(byKey.dataLeakage.change).toBe('unchanged');
    expect(result.axes.every((axis) => axis.reason.length > 0)).toBe(true);
  });

  it('不明が残る軸は判定不能とし、安全側の結論にしない', () => {
    const result = compareAiResidual(AI_PROFILE_DEFAULT, AI_PROFILE_DEFAULT, 'ja');
    expect(result.axes.every((axis) => axis.change === 'unknown')).toBe(true);
    expect(result.axes.every((axis) => axis.before === 'unknown' && axis.after === 'unknown')).toBe(true);
    expect(result.unknowns.length).toBeGreaterThan(0);
    expect(result.residualRisks.length).toBeGreaterThan(0);
  });

  it('対策を外すと悪化を検出する', () => {
    const before: AiProfile = { ...full, audit: 'yes', promptInjectionDefense: 'yes', outputHandling: 'yes' };
    const after: AiProfile = { ...full, audit: 'no', promptInjectionDefense: 'no', outputHandling: 'no' };
    const result = compareAiResidual(before, after, 'ja');
    const byKey = Object.fromEntries(result.axes.map((axis) => [axis.key, axis]));
    expect(byKey.audit.change).toBe('worsened');
    expect(byKey.promptInjection.change).toBe('worsened');
  });

  it('英語の比較と Markdown/JSON 出力', () => {
    const result = compareAiResidual(full, { ...full, audit: 'yes' }, 'en');
    expect(result.axes.every((axis) => !/[\u3040-\u30ff\u4e00-\u9fff]/.test(axis.label + axis.reason))).toBe(true);
    const md = aiResidualToMarkdown(result, 'en');
    expect(md).toContain('AI / LLM residual risk comparison');
    expect(md).toContain(AI_RULES_VERSION);
    const json = JSON.parse(aiResidualToJson(result)) as { axes: unknown[] };
    expect(json.axes.length).toBe(5);
  });

  it('unknownsOfAi は不明の項目だけを返す', () => {
    expect(unknownsOfAi({ ...full, audit: 'unknown' }, 'ja')).toEqual([AI_PROFILE_LABELS.audit]);
  });
});
