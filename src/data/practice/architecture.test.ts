import { describe, expect, it } from 'vitest';
import { ARCH_DEFAULT, ARCH_STATUS_META, simulateArchitecture } from './architecture';
import type { ArchInput } from '../../lib/practice';

function result(input: Partial<ArchInput>, topicId: string) {
  const finding = simulateArchitecture({ ...ARCH_DEFAULT, ...input }).find((item) => item.topicId === topicId);
  if (!finding) throw new Error(`topic ${topicId} not found`);
  return finding;
}

describe('構成シミュレーター', () => {
  it('既定の構成でも SSRF は「内部へ到達し得る」として扱う', () => {
    const finding = result({}, 'ssrf');
    expect(finding.status).toBe('reachable');
    expect(finding.reason).toContain('プライベート配置');
  });

  it('外向き通信を分離しても、許可リストの確認を残す', () => {
    const finding = result({ isolation: 'isolated' }, 'ssrf');
    expect(finding.status).toBe('conditional');
    expect(finding.checks.length).toBeGreaterThan(0);
  });

  it('外部 URL を取得しない構成では SSRF を成立しないと扱う', () => {
    expect(result({ fetchesUrls: false }, 'ssrf').status).toBe('hard');
  });

  it('WAF はインジェクションの原因を消さない', () => {
    const withWaf = result({ edge: 'waf' }, 'sql-injection');
    expect(withWaf.status).toBe('conditional');
    expect(withWaf.reason).toContain('原因は残る');
  });

  it('内部のみ・公開バックエンドは、閉じた経路でも到達可能として扱う', () => {
    const finding = result({ exposure: 'office', backend: 'public', edge: 'none' }, 'idor');
    expect(finding.status).not.toBe('hard');
  });

  it('すべての到達区分に表示ラベルがある', () => {
    for (const status of Object.keys(ARCH_STATUS_META) as (keyof typeof ARCH_STATUS_META)[]) {
      expect(ARCH_STATUS_META[status].label.length).toBeGreaterThan(0);
    }
  });
});
