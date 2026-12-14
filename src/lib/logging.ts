export interface LoggingSettings {
  structured: boolean;
  requestId: boolean;
  identity: boolean;
  outcome: boolean;
  piiRedaction: boolean;
  retentionDays: number;
  immutable: boolean;
  alerting: boolean;
}

export const LOGGING_DEFAULTS: LoggingSettings = {
  structured: false,
  requestId: false,
  identity: false,
  outcome: false,
  piiRedaction: false,
  retentionDays: 1,
  immutable: false,
  alerting: false,
};

export interface LoggingFinding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  ja: string;
  en: string;
}

export function reviewLogging(settings: LoggingSettings): { findings: LoggingFinding[]; level: 'ok' | 'warn' | 'risk' } {
  const findings: LoggingFinding[] = [];
  if (!settings.structured) findings.push({ id: 'structure', severity: 'medium', ja: '自由文のログは検索・集計が難しく、調査が遅れます。', en: 'Free-text logs are hard to search and aggregate, slowing investigation.' });
  if (!settings.requestId) findings.push({ id: 'request', severity: 'high', ja: 'リクエスト ID が無く、1 件の操作を追跡できません。', en: 'Without a request ID a single action cannot be traced.' });
  if (!settings.identity) findings.push({ id: 'identity', severity: 'high', ja: '誰の操作か（ユーザー・トークン・IP）が残りません。', en: 'The actor (user, token, IP) is not recorded.' });
  if (!settings.outcome) findings.push({ id: 'outcome', severity: 'medium', ja: '成功・失敗の区別が無く、失敗の連続に気づけません。', en: 'Success and failure are not distinguished, hiding repeated failures.' });
  if (!settings.piiRedaction) findings.push({ id: 'pii', severity: 'high', ja: '個人情報・資格情報をそのまま記録し、ログ自体が漏洩源になります。', en: 'Personal data and credentials are logged verbatim, making logs a leak source.' });
  if (settings.retentionDays < 30) findings.push({ id: 'retention', severity: 'medium', ja: '保持期間が短く、後からの調査に耐えません。', en: 'The retention period is too short for later investigation.' });
  if (!settings.immutable) findings.push({ id: 'immutable', severity: 'high', ja: '改ざん可能な保存先では、侵害時に証拠が消されます。', en: 'Mutable storage lets attackers erase evidence during a breach.' });
  if (!settings.alerting) findings.push({ id: 'alerting', severity: 'high', ja: '通知ルールが無く、記録しても誰も見ません。', en: 'Without alert rules, logs are recorded but nobody looks.' });
  const high = findings.some((f) => f.severity === 'high');
  return { findings, level: high ? 'risk' : findings.length ? 'warn' : 'ok' };
}
