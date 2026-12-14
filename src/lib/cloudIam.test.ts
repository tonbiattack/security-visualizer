import { describe, expect, it } from 'vitest';
import { IAM_POLICIES, evaluateIam, policyReach } from './cloudIam';

const over = IAM_POLICIES[0];
const least = IAM_POLICIES[1];

describe('evaluateIam', () => {
  it('過大なポリシーは任意の操作を許可し、危険と判定する', () => {
    const decision = evaluateIam(over, { action: 'iam:CreateUser', resource: 'arn:aws:iam::123456789012:user/ops', mfa: false });
    expect(decision.allowed).toBe(true);
    expect(decision.level).toBe('risk');
    expect(decision.reason).toBe('allow');
  });

  it('最小権限ポリシーは読み取りだけを許可する', () => {
    const decision = evaluateIam(least, { action: 's3:GetObject', resource: 'arn:aws:s3:::docs/report.pdf', mfa: false });
    expect(decision.allowed).toBe(true);
    expect(decision.level).toBe('ok');
  });

  it('明示的拒否は許可より優先される', () => {
    const decision = evaluateIam(least, { action: 's3:DeleteObject', resource: 'arn:aws:s3:::docs/report.pdf', mfa: true });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe('explicit-deny');
  });

  it('条件（MFA）を満たさない許可は適用されず、暗黙の拒否になる', () => {
    const decision = evaluateIam(least, { action: 'iam:CreateUser', resource: 'arn:aws:iam::123456789012:user/ops', mfa: false });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toBe('condition-mismatch');
    expect(decision.level).toBe('warn');
  });

  it('MFA を満たせば条件付き許可が効く', () => {
    const decision = evaluateIam(least, { action: 'iam:CreateUser', resource: 'arn:aws:iam::123456789012:user/ops', mfa: true });
    expect(decision.allowed).toBe(true);
  });

  it('最小権限の到達範囲は過大なポリシーより狭い', () => {
    const leastReach = policyReach(least).reduce((sum, row) => sum + row.allowed.length, 0);
    const overReach = policyReach(over).reduce((sum, row) => sum + row.allowed.length, 0);
    expect(leastReach).toBeLessThan(overReach);
  });

  it('最小権限では未定義のリソースに届かない', () => {
    const reach = policyReach(least);
    const put = reach.find((row) => row.action === 's3:PutObject');
    expect(put?.allowed).not.toContain('arn:aws:s3:::public/logo.png');
  });
});
