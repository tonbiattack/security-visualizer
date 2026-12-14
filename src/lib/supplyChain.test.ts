import { describe, expect, it } from 'vitest';
import { DEFAULT_SPEC, assessSupplyChain, type SupplyChainSpec } from './supplyChain';

const good: SupplyChainSpec = {
  dependencies: [{ name: 'express', version: '4.19.2', pinned: true, signature: true, provenance: true }],
  lockfileCommitted: true,
  sbomGenerated: true,
  buildIsolated: true,
};

describe('assessSupplyChain', () => {
  it('合格条件を満たす構成では ok を返す', () => {
    const result = assessSupplyChain(good);
    expect(result.level).toBe('ok');
    expect(result.findings).toHaveLength(0);
  });
  it('既定の構成では未固定・未署名・来歴・ロック・SBOM・ビルドの指摘が出る', () => {
    const result = assessSupplyChain(DEFAULT_SPEC);
    expect(result.level).toBe('risk');
    const ids = result.findings.map((f) => f.id);
    expect(ids).toContain('unpinned-left-pad-utils');
    expect(ids).toContain('lookalike-lodahs');
    expect(ids).toContain('lockfile');
    expect(ids).toContain('sbom');
    expect(ids).toContain('build');
  });
  it('タイポスクワットは高重要度として報告される', () => {
    const result = assessSupplyChain({ ...good, dependencies: [{ name: 'lodahs', version: '4.17.21', pinned: true, signature: true, provenance: true, lookalikeOf: 'lodash' }] });
    expect(result.findings[0].severity).toBe('high');
    expect(result.findings[0].titleJa).toContain('紛らわしい');
  });
  it('高重要度が無ければ warn、指摘が無ければ ok', () => {
    const warn = assessSupplyChain({ ...good, sbomGenerated: false });
    expect(warn.level).toBe('warn');
    expect(assessSupplyChain(good).level).toBe('ok');
  });
});
