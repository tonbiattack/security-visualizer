import { describe, expect, it } from 'vitest';
import { POD_PRESETS, assessPod } from './containerSecurity';

describe('assessPod', () => {
  it('特権コンテナは critical を含み危険と判定する', () => {
    const result = assessPod(POD_PRESETS.privileged);
    expect(result.level).toBe('risk');
    expect(result.findings.some((f) => f.severity === 'critical')).toBe(true);
  });

  it('restricted の Pod は指摘なし', () => {
    const result = assessPod(POD_PRESETS.restricted);
    expect(result.level).toBe('ok');
    expect(result.findings).toHaveLength(0);
  });

  it('baseline は root・書き込み可能・NetworkPolicy 無しを指摘する', () => {
    const result = assessPod(POD_PRESETS.baseline);
    expect(result.level).toBe('warn');
    const ids = result.findings.map((f) => f.id);
    expect(ids).toContain('root');
    expect(ids).toContain('writable-fs');
    expect(ids).toContain('network-policy');
  });

  it('Secret の環境変数渡しは指摘するが、マウントなら指摘しない', () => {
    expect(assessPod({ ...POD_PRESETS.restricted, secretsInEnv: true }).findings.map((f) => f.id)).toContain('secrets-env');
    expect(assessPod({ ...POD_PRESETS.restricted, secretsInEnv: false }).findings).toHaveLength(0);
  });

  it('hostPath だけでも high として危険と判定する', () => {
    const result = assessPod({ ...POD_PRESETS.restricted, hostPath: true });
    expect(result.level).toBe('risk');
    expect(result.findings.map((f) => f.id)).toContain('host-path');
  });

  it('capabilities が残ると指摘する', () => {
    const result = assessPod({ ...POD_PRESETS.restricted, capabilities: ['NET_RAW'] });
    expect(result.findings.map((f) => f.id)).toContain('capabilities');
  });
});
