export interface PhysicalSettings {
  badgeRequired: boolean;
  tailgateDetection: boolean;
  visitorEscort: boolean;
  sharedCodes: boolean;
  cameraRetention: boolean;
  revocationHours: number;
}

export const PHYSICAL_DEFAULTS: PhysicalSettings = {
  badgeRequired: true,
  tailgateDetection: false,
  visitorEscort: false,
  sharedCodes: true,
  cameraRetention: false,
  revocationHours: 72,
};

export interface PhysicalFinding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  ja: string;
  en: string;
}

export function reviewPhysical(settings: PhysicalSettings): { findings: PhysicalFinding[]; level: 'ok' | 'warn' | 'risk' } {
  const findings: PhysicalFinding[] = [];
  if (!settings.badgeRequired) findings.push({ id: 'badge', severity: 'high', ja: '入退室の認証が無く、誰でも入れる状態です。', en: 'No access authentication, so anyone can enter.' });
  if (!settings.tailgateDetection) findings.push({ id: 'tailgate', severity: 'high', ja: '共連れを検知できず、1 枚のカードで複数人が入れます。', en: 'Tailgating is undetected, so one badge admits several people.' });
  if (!settings.visitorEscort) findings.push({ id: 'visitor', severity: 'medium', ja: '来訪者が一人で移動でき、重要区画に近づけます。', en: 'Visitors move unescorted and can approach sensitive areas.' });
  if (settings.sharedCodes) findings.push({ id: 'shared', severity: 'high', ja: '共有の暗証番号は退職後も使え、変更のたびに全員へ周知が必要です。', en: 'Shared PINs survive departures and require company-wide rotation.' });
  if (!settings.cameraRetention) findings.push({ id: 'camera', severity: 'medium', ja: '記録の保持が無く、事後の確認ができません。', en: 'No recorded retention, so incidents cannot be reviewed.' });
  if (settings.revocationHours > 24) findings.push({ id: 'revocation', severity: 'medium', ja: '権限の失効が遅く、退職・紛失後も使える時間があります。', en: 'Revocation is slow, leaving a window after departures or lost badges.' });
  const high = findings.some((f) => f.severity === 'high');
  return { findings, level: high ? 'risk' : findings.length ? 'warn' : 'ok' };
}
