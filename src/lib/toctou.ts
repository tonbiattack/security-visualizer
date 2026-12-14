export interface ToctouSettings {
  checkThenOpen: boolean;
  exclusiveCreate: boolean;
  revalidateAfterOpen: boolean;
  lockBeforeWrite: boolean;
  tempSameFilesystem: boolean;
}

export interface ToctouFinding {
  id: string;
  severity: 'high' | 'medium';
  ja: string;
  en: string;
}

export interface ToctouResult {
  raceWindow: boolean;
  findings: ToctouFinding[];
}

export const TOCTOU_DEFAULTS: ToctouSettings = {
  checkThenOpen: true,
  exclusiveCreate: false,
  revalidateAfterOpen: false,
  lockBeforeWrite: false,
  tempSameFilesystem: true,
};

/**
 * A deterministic model of a check-then-use race. The "attacker" wins the
 * window between the exists() check and the open() when the code relies on
 * the earlier check and opens by path without exclusivity or re-validation.
 */
export function reviewToctou(s: ToctouSettings): ToctouResult {
  const findings: ToctouFinding[] = [];
  const unsafe = s.checkThenOpen && !s.exclusiveCreate && !s.revalidateAfterOpen;
  if (unsafe) {
    findings.push({
      id: 'window',
      severity: 'high',
      ja: '存在確認と open の間に、パスを差し替えられます（シンボリックリンクや別ファイル）。',
      en: 'The path can be swapped between the exists() check and open() (symlink or different file).',
    });
  }
  if (!s.lockBeforeWrite) {
    findings.push({
      id: 'lock',
      severity: 'medium',
      ja: '排他ロックが無く、同時実行で同じファイルを書き換えられます。',
      en: 'No exclusive lock, so concurrent runs can rewrite the same file.',
    });
  }
  if (!s.tempSameFilesystem) {
    findings.push({
      id: 'rename',
      severity: 'medium',
      ja: '一時ファイルが別ファイルシステムだと、rename が原子的にならず途中状態が残ります。',
      en: 'A temp file on another filesystem makes rename non-atomic and leaves partial states.',
    });
  }
  return { raceWindow: unsafe, findings };
}
