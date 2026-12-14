import { describe, expect, it } from 'vitest';
import { DESERIALIZE_DEFAULTS, reviewDeserialization } from './deserialize';

describe('reviewDeserialization', () => {
  it('安全性の確認が無いと任意クラス復元になり risk', () => {
    const result = reviewDeserialization(DESERIALIZE_DEFAULTS);
    expect(result.gadgetPossible).toBe(true);
    expect(result.level).toBe('risk');
    expect(result.findings.some((f) => f.id === 'gadget')).toBe(true);
  });

  it('JSON のみに制限すればガジェットは成立しない', () => {
    const result = reviewDeserialization({ ...DESERIALIZE_DEFAULTS, jsonOnly: true });
    expect(result.gadgetPossible).toBe(false);
    expect(result.level).toBe('warn');
  });

  it('許可リストと署名の両方で ok になる', () => {
    const result = reviewDeserialization({
      untrustedInput: true, classAllowlist: true, signedPayload: true, jsonOnly: false, sizeCap: true, versionPinned: true,
    });
    expect(result.level).toBe('ok');
    expect(result.findings).toHaveLength(0);
  });
});
