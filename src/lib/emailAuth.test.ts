import { describe, expect, it } from 'vitest';
import { EMAIL_DEFAULTS, sendMail } from './emailAuth';

const secure = { spf: true, dkim: true, dmarc: 'reject' as const, lookalikeDomain: false };

describe('sendMail', () => {
  it('SPF/DKIM/DMARC(reject) が揃えば risk は無い', () => {
    const r = sendMail(secure);
    expect(r.level).toBe('ok');
    expect(r.delivered).toBe(true);
  });
  it('既定では DMARC が無く risk', () => {
    expect(sendMail(EMAIL_DEFAULTS).level).toBe('risk');
  });
  it('DMARC=reject で SPF/DKIM が両方欠けると配送されない', () => {
    expect(sendMail({ ...secure, spf: false, dkim: false }).delivered).toBe(false);
  });
  it('DMARC は SPF または DKIM のどちらかが通れば配送する', () => {
    expect(sendMail({ ...secure, spf: false }).delivered).toBe(true);
    expect(sendMail({ ...secure, dkim: false }).delivered).toBe(true);
  });
  it('似たドメインは正規ドメインの設定では止まらず、risk のまま配送される', () => {
    const r = sendMail({ ...secure, lookalikeDomain: true });
    expect(r.delivered).toBe(true);
    expect(r.displayDomain).toBe('examp1e.test');
    expect(r.level).toBe('risk');
  });
  it('quarantine では拒否まではしない', () => {
    expect(sendMail({ ...secure, dmarc: 'quarantine', spf: false }).delivered).toBe(true);
  });
});
