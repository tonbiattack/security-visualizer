import { describe, expect, it } from 'vitest';
import { PIPELINE_DEFAULTS, reviewPipeline } from './devSecOps';

const secure = { secretScan: true, dependencyScan: true, signedArtifact: true, leastPrivilegeDeploy: true, runtimeDetection: true, alerting: true };

describe('reviewPipeline', () => {
  it('すべて揃えば ok', () => {
    expect(reviewPipeline(secure).level).toBe('ok');
  });
  it('既定では各段階に指摘が出て risk', () => {
    const r = reviewPipeline(PIPELINE_DEFAULTS);
    expect(r.level).toBe('risk');
    expect(new Set(r.findings.map((f) => f.stage)).size).toBe(6);
  });
  it('デプロイ権限の広さは高深刻度', () => {
    const r = reviewPipeline({ ...secure, leastPrivilegeDeploy: false });
    expect(r.findings[0]).toMatchObject({ stage: 'deploy', severity: 'high' });
  });
  it('監視だけ欠けると warn', () => {
    expect(reviewPipeline({ ...secure, alerting: false }).level).toBe('warn');
  });
});
