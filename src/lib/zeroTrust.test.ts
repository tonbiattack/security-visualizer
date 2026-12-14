import { describe, expect, it } from 'vitest';
import { TRUST_DEFAULTS, assessTrust, type TrustContext } from './zeroTrust';

const strong: TrustContext = {
  deviceManaged: true,
  mfa: true,
  perRequestAuthz: true,
  continuous: true,
  legacyNetworkTrust: false,
};

describe('assessTrust', () => {
  it('全条件を満たすと重要リソースだけに到達し、ok になる', () => {
    const result = assessTrust(strong);
    expect(result.level).toBe('ok');
    expect(result.reachable).toContain('wiki');
    expect(result.reachable).toContain('hr');
    expect(result.reachable).toContain('prod-db');
  });
  it('ネットワーク信頼のみでは全リソースに到達し risk', () => {
    const result = assessTrust(TRUST_DEFAULTS);
    expect(result.level).toBe('risk');
    expect(result.reachable).toHaveLength(5);
    expect(result.findings.map((f) => f.id)).toContain('network');
  });
  it('多要素認証と端末確認が無いと低感度リソースにも到達できない', () => {
    const result = assessTrust({ ...strong, mfa: false });
    expect(result.reachable).not.toContain('wiki');
  });
  it('継続評価が無いと本番 DB には到達できるが高重要度指摘は無い', () => {
    const result = assessTrust({ ...strong, continuous: false });
    expect(result.reachable).not.toContain('prod-db');
    expect(result.level).toBe('warn');
  });
  it('端末未管理は高重要度の指摘になる', () => {
    const result = assessTrust({ ...strong, deviceManaged: false });
    expect(result.findings.some((f) => f.severity === 'high')).toBe(true);
  });
});
