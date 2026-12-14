export interface TrustContext {
  deviceManaged: boolean;
  mfa: boolean;
  perRequestAuthz: boolean;
  continuous: boolean;
  legacyNetworkTrust: boolean;
}

export const TRUST_DEFAULTS: TrustContext = {
  deviceManaged: false,
  mfa: false,
  perRequestAuthz: false,
  continuous: false,
  legacyNetworkTrust: true,
};

export const RESOURCES = [
  { id: 'wiki', nameJa: '社内 Wiki', nameEn: 'Internal wiki', sensitivity: 'low' },
  { id: 'hr', nameJa: '人事システム', nameEn: 'HR system', sensitivity: 'high' },
  { id: 'billing', nameJa: '請求システム', nameEn: 'Billing system', sensitivity: 'high' },
  { id: 'prod-db', nameJa: '本番 DB の管理画面', nameEn: 'Production DB console', sensitivity: 'critical' },
  { id: 'ci', nameJa: 'CI の実行基盤', nameEn: 'CI runners', sensitivity: 'high' },
] as const;

export type Resource = (typeof RESOURCES)[number];

export interface TrustFinding {
  id: string;
  severity: 'high' | 'medium';
  ja: string;
  en: string;
}

export function assessTrust(ctx: TrustContext): {
  reachable: string[];
  findings: TrustFinding[];
  level: 'ok' | 'warn' | 'risk';
} {
  const findings: TrustFinding[] = [];
  let reachable: string[] = [];
  const identityChecked = ctx.deviceManaged && ctx.mfa;
  const perResource = ctx.perRequestAuthz;
  const networkOnly = ctx.legacyNetworkTrust && !perResource;

  if (networkOnly) {
    reachable = RESOURCES.map((r) => r.id);
  } else {
    reachable = RESOURCES.filter((r) => {
      if (r.sensitivity === 'low') return identityChecked;
      if (r.sensitivity === 'high') return identityChecked && perResource;
      return identityChecked && perResource && ctx.continuous;
    }).map((r) => r.id);
  }

  if (!ctx.deviceManaged) {
    findings.push({ id: 'device', severity: 'high', ja: '端末の管理状態を確認していません（持ち込み端末や侵害端末を区別できません）', en: 'Device management is not checked, so personal or compromised devices are indistinguishable' });
  }
  if (!ctx.mfa) {
    findings.push({ id: 'mfa', severity: 'high', ja: '多要素認証が無く、パスワード漏えいがそのまま侵入になります', en: 'No MFA, so a leaked password becomes direct access' });
  }
  if (networkOnly) {
    findings.push({ id: 'network', severity: 'high', ja: 'ネットワーク内であることを信頼し、侵害された端末が全リソースへ到達できます', en: 'Trusting the network lets a compromised device reach every resource' });
  }
  if (!ctx.perRequestAuthz) {
    findings.push({ id: 'authz', severity: 'medium', ja: 'リソース単位の認可が無く、認証済みなら横断的に使えます', en: 'No per-resource authorization, so any authenticated caller can cross to other resources' });
  }
  if (!ctx.continuous) {
    findings.push({ id: 'continuous', severity: 'medium', ja: '継続的な評価が無く、侵害後も同じ信頼が続きます', en: 'No continuous evaluation, so trust survives a compromise' });
  }
  const level = findings.some((f) => f.severity === 'high') ? 'risk' : findings.length ? 'warn' : 'ok';
  return { reachable, findings, level };
}
