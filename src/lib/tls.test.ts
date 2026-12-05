import { describe, expect, it } from 'vitest';
import { evaluateTransport } from './tls';

describe('evaluateTransport', () => {
  it('平文 HTTP は暗号化なし・危険と判定する', () => {
    const result = evaluateTransport({ https: false, verifyCert: true });
    expect(result.encrypted).toBe(false);
    expect(result.certificateChecked).toBe(false);
    expect(result.verdict).toBe('bad');
    expect(result.attackerSees.tamper).toContain('書き換え');
  });

  it('HTTPS でも証明書を検証しないと中間者の被害を受ける', () => {
    const result = evaluateTransport({ https: true, verifyCert: false });
    expect(result.encrypted).toBe(true);
    expect(result.certificateChecked).toBe(false);
    expect(result.verdict).toBe('bad');
  });

  it('HTTPS かつ証明書検証ありなら安全と判定する', () => {
    const result = evaluateTransport({ https: true, verifyCert: true });
    expect(result.encrypted).toBe(true);
    expect(result.certificateChecked).toBe(true);
    expect(result.verdict).toBe('ok');
    expect(result.attackerSees.body).toContain('暗号化');
  });
});
