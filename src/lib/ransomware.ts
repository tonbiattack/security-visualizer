export interface BackupSettings {
  offlineCopy: boolean;
  immutableCopy: boolean;
  backupConsoleMfa: boolean;
  restoreDrilled: boolean;
  networkSegmented: boolean;
  leastPrivilege: boolean;
  detection: boolean;
}

export type BackupSeverity = 'high' | 'medium' | 'low';

export interface BackupFinding {
  id: string;
  severity: BackupSeverity;
  ja: string;
  en: string;
}

export interface BackupResult {
  findings: BackupFinding[];
  level: 'risk' | 'warn' | 'ok';
  recoveryHours: number | null;
}

export const BACKUP_DEFAULTS: BackupSettings = {
  offlineCopy: false,
  immutableCopy: false,
  backupConsoleMfa: false,
  restoreDrilled: false,
  networkSegmented: false,
  leastPrivilege: false,
  detection: false,
};

export function reviewBackup(s: BackupSettings): BackupResult {
  const findings: BackupFinding[] = [];
  const add = (id: string, severity: BackupSeverity, ja: string, en: string) => findings.push({ id, severity, ja, en });
  if (!s.immutableCopy) {
    add('immutable', 'high', 'バックアップが暗号化で上書き・削除できる。ランサムウェアは接続されたバックアップから消す。', 'Backups can be overwritten or deleted, and ransomware deletes the connected copies first.');
  }
  if (!s.offlineCopy) {
    add('offline', 'high', 'オフライン・別アカウントのコピーが無く、本番と同じ認証情報で消せる。', 'No offline or separate-account copy survives compromised production credentials.');
  }
  if (!s.backupConsoleMfa) {
    add('console', 'medium', 'バックアップ管理画面がパスワードのみで、削除・保持変更ができてしまう。', 'The backup console is password-only, so retention can be changed and copies deleted.');
  }
  if (!s.restoreDrilled) {
    add('drill', 'medium', '復旧演習が無く、実際に戻せるか・所要時間が分からない。', 'No restore drill, so nobody knows whether or how fast recovery works.');
  }
  if (!s.networkSegmented) {
    add('segment', 'medium', '端末が横断的に移動でき、共有領域からバックアップへ到達できる。', 'Flat network lets ransomware reach file shares and backup targets.');
  }
  if (!s.leastPrivilege) {
    add('privilege', 'medium', '通常業務のアカウントにバックアップ削除権限がある。', 'Day-to-day accounts can delete backups.');
  }
  if (!s.detection) {
    add('detect', 'low', '大量の暗号化・削除を検知する監視が無く、初動が遅れる。', 'No monitoring for mass encryption or deletion, so response starts late.');
  }
  const level: BackupResult['level'] = s.immutableCopy && s.offlineCopy ? (findings.length ? 'warn' : 'ok') : 'risk';
  const recoveryHours = s.restoreDrilled ? (findings.some((f) => f.severity === 'high') ? 24 : 4) : null;
  return { findings, level, recoveryHours };
}
