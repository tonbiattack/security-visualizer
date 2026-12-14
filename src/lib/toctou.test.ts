import { describe, expect, it } from 'vitest';
import { TOCTOU_DEFAULTS, reviewToctou } from './toctou';

describe('reviewToctou', () => {
  it('確認してから開くだけでは競合の窓が残る', () => {
    const result = reviewToctou(TOCTOU_DEFAULTS);
    expect(result.raceWindow).toBe(true);
    expect(result.findings.map((f) => f.id)).toContain('window');
  });

  it('排他的作成なら窓を閉じられる', () => {
    const result = reviewToctou({ ...TOCTOU_DEFAULTS, exclusiveCreate: true });
    expect(result.raceWindow).toBe(false);
  });

  it('open 後の再検証でも窓を閉じられる', () => {
    const result = reviewToctou({ ...TOCTOU_DEFAULTS, revalidateAfterOpen: true });
    expect(result.raceWindow).toBe(false);
  });

  it('ロックと同一ファイルシステムの一時ファイルを要求する', () => {
    const result = reviewToctou({ ...TOCTOU_DEFAULTS, exclusiveCreate: true, lockBeforeWrite: true, tempSameFilesystem: true });
    expect(result.findings).toHaveLength(0);
  });
});
