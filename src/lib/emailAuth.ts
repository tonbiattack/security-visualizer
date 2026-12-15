export interface EmailSettings {
  spf: boolean;
  dkim: boolean;
  dmarc: 'none' | 'quarantine' | 'reject';
  lookalikeDomain: boolean;
}

export const EMAIL_DEFAULTS: EmailSettings = { spf: false, dkim: false, dmarc: 'none', lookalikeDomain: false };

export interface EmailResult {
  delivered: boolean;
  lookalikeDomain: boolean;
  displayDomain: string;
  findings: { id: string; severity: 'high' | 'medium' | 'low'; ja: string; en: string }[];
  level: 'ok' | 'warn' | 'risk';
}

export function sendMail(settings: EmailSettings): EmailResult {
  const findings: EmailResult['findings'] = [];
  const displayDomain = settings.lookalikeDomain ? 'examp1e.test' : 'example.test';
  if (settings.lookalikeDomain) {
    findings.push({
      id: 'lookalike',
      severity: 'high',
      ja: '似たドメインを使い、表示名だけ正規ブランドに見せています。正規ドメインの SPF/DKIM/DMARC では防げません。',
      en: 'A lookalike domain is used while only the display name looks like the brand. SPF/DKIM/DMARC of the real domain cannot stop it.',
    });
  }
  if (!settings.spf) {
    findings.push({ id: 'spf', severity: 'medium', ja: 'SPF が無く、送信元 IP の許可を検証できません。', en: 'Without SPF, sending IPs are not checked against an allow list.' });
  }
  if (!settings.dkim) {
    findings.push({ id: 'dkim', severity: 'medium', ja: 'DKIM が無く、メールの改ざんを署名で検出できません。', en: 'Without DKIM, message modification cannot be detected by signature.' });
  }
  if (settings.dmarc === 'none') {
    findings.push({ id: 'dmarc', severity: 'high', ja: 'DMARC が無いため、SPF/DKIM が失敗しても受信側は扱いを決められません。', en: 'Without DMARC, receivers cannot act when SPF/DKIM fail.' });
  }
  // DMARC は SPF または DKIM のどちらかがドメインに整合すれば通る
  const authenticated = settings.spf || settings.dkim;
  const rejected = !settings.lookalikeDomain && settings.dmarc === 'reject' && !authenticated;
  const high = findings.some((f) => f.severity === 'high');
  return { delivered: !rejected, lookalikeDomain: settings.lookalikeDomain, displayDomain, findings, level: high ? 'risk' : findings.length ? 'warn' : 'ok' };
}
