import { describe, expect, it } from 'vitest';
import { LOGGING_DEFAULTS, reviewLogging } from './logging';

const secure = { structured: true, requestId: true, identity: true, outcome: true, piiRedaction: true, retentionDays: 90, immutable: true, alerting: true };

describe('reviewLogging', () => {
  it('揃えば ok', () => expect(reviewLogging(secure).level).toBe('ok'));
  it('既定は risk', () => expect(reviewLogging(LOGGING_DEFAULTS).level).toBe('risk'));
  it('保持期間が短いと指摘', () => {
    const r = reviewLogging({ ...secure, retentionDays: 7 });
    expect(r.findings.map((f) => f.id)).toContain('retention');
  });
  it('通知が無いと high', () => {
    const r = reviewLogging({ ...secure, alerting: false });
    expect(r.findings[0]).toMatchObject({ id: 'alerting', severity: 'high' });
  });
});
