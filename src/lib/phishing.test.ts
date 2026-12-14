import { describe, expect, it } from 'vitest';
import { PHISHING_DEFAULTS, scorePhishing } from './phishing';

describe('scorePhishing', () => {
  it('緊急・資格情報・似たドメインで高リスク', () => {
    const r = scorePhishing(PHISHING_DEFAULTS);
    expect(r.level).toBe('high');
    expect(r.reasons.length).toBeGreaterThanOrEqual(3);
  });
  it('手がかりが無ければ低リスク', () => {
    const r = scorePhishing({ channel: 'email', urgency: false, credentialRequest: false, lookalikeLink: false, unusualPayment: false, knownVendor: false });
    expect(r.level).toBe('low');
    expect(r.reasons).toEqual([]);
  });
  it('電話経路は加点される', () => {
    const base = { urgency: true, credentialRequest: false, lookalikeLink: false, unusualPayment: false, knownVendor: false };
    const email = scorePhishing({ ...base, channel: 'email' });
    const phone = scorePhishing({ ...base, channel: 'phone' });
    expect(phone.score).toBe(email.score + 1);
  });
});
