import { describe, expect, it } from 'vitest';
import { BACKUP_DEFAULTS, reviewBackup } from './ransomware';

describe('reviewBackup', () => {
  it('接続されたバックアップだけでは危険と判定する', () => {
    const result = reviewBackup(BACKUP_DEFAULTS);
    expect(result.level).toBe('risk');
    expect(result.findings.some((f) => f.id === 'immutable')).toBe(true);
    expect(result.findings.some((f) => f.id === 'offline')).toBe(true);
    expect(result.recoveryHours).toBeNull();
  });

  it('不変・オフラインのコピーがあれば warn に下がる', () => {
    const result = reviewBackup({ ...BACKUP_DEFAULTS, immutableCopy: true, offlineCopy: true });
    expect(result.level).toBe('warn');
    expect(result.findings.some((f) => f.severity === 'high')).toBe(false);
  });

  it('復旧演習があれば復旧時間の見積もりを返す', () => {
    const result = reviewBackup({ ...BACKUP_DEFAULTS, immutableCopy: true, offlineCopy: true, restoreDrilled: true });
    expect(result.recoveryHours).toBe(4);
  });
});
