import { describe, expect, it } from 'vitest';
import { PHYSICAL_DEFAULTS, reviewPhysical } from './physical';

const secure = { badgeRequired: true, tailgateDetection: true, visitorEscort: true, sharedCodes: false, cameraRetention: true, revocationHours: 4 };

describe('reviewPhysical', () => {
  it('揃えば ok', () => expect(reviewPhysical(secure).level).toBe('ok'));
  it('既定は共有コードと共連れで risk', () => {
    const r = reviewPhysical(PHYSICAL_DEFAULTS);
    expect(r.level).toBe('risk');
    expect(r.findings.map((f) => f.id)).toEqual(expect.arrayContaining(['shared', 'tailgate']));
  });
  it('失効が遅いと指摘', () => {
    const r = reviewPhysical({ ...secure, revocationHours: 72 });
    expect(r.findings.map((f) => f.id)).toContain('revocation');
  });
  it('来訪者の付添が無いと medium', () => {
    const r = reviewPhysical({ ...secure, visitorEscort: false });
    expect(r.findings[0]).toMatchObject({ id: 'visitor', severity: 'medium' });
  });
});
