export interface DnsSettings {
  dnssec: boolean;
  encryptedTransport: boolean;
  cachePoisoned: boolean;
  registrarMfa: boolean;
}

export const DNS_DEFAULTS: DnsSettings = {
  dnssec: false,
  encryptedTransport: false,
  cachePoisoned: false,
  registrarMfa: false,
};

export interface DnsResult {
  answer: string;
  tampered: boolean;
  eavesdropped: boolean;
  findings: { id: string; severity: 'high' | 'medium'; ja: string; en: string }[];
  level: 'ok' | 'warn' | 'risk';
}

const REAL_IP = '203.0.113.10';
const FAKE_IP = '198.51.100.66';

export function resolveName(settings: DnsSettings): DnsResult {
  const findings: DnsResult['findings'] = [];
  const tampered = settings.cachePoisoned && !settings.dnssec;
  const eavesdropped = !settings.encryptedTransport;
  if (settings.cachePoisoned) {
    findings.push({
      id: 'cache',
      severity: settings.dnssec ? 'high' : 'high',
      ja: settings.dnssec
        ? 'キャッシュが汚染されています。DNSSEC の検証で偽の応答は拒否されますが、応答自体は改ざんされています。'
        : 'キャッシュが汚染されており、偽の IP が返ります。',
      en: settings.dnssec
        ? 'The cache is poisoned. DNSSEC rejects the forged answer, but the response itself was tampered with.'
        : 'The cache is poisoned and a forged IP is returned.',
    });
  }
  if (!settings.dnssec) {
    findings.push({ id: 'dnssec', severity: 'high', ja: 'DNSSEC が無く、応答が本物か検証できません。', en: 'Without DNSSEC the answer cannot be verified.' });
  }
  if (!settings.encryptedTransport) {
    findings.push({ id: 'transport', severity: 'medium', ja: '平文の DNS は経路上で傍受・改ざんできます。', en: 'Plain DNS can be observed and modified on the path.' });
  }
  if (!settings.registrarMfa) {
    findings.push({ id: 'registrar', severity: 'high', ja: 'ドメイン管理のアカウントが保護されておらず、委任先の乗っ取りが可能です。', en: 'The registrar account is unprotected, allowing delegation takeover.' });
  }
  const level = findings.some((f) => f.severity === 'high') ? 'risk' : findings.length ? 'warn' : 'ok';
  return {
    answer: tampered ? FAKE_IP : REAL_IP,
    tampered,
    eavesdropped,
    findings,
    level,
  };
}

export const RESOLUTION_STEPS_JA = [
  '端末がスタブリゾルバ（OS）に問い合わせる。',
  'スタブリゾルバが再帰リゾルバ（ISP・社内・DoH 先）に問い合わせる。',
  '再帰リゾルバがルート→TLD→権威サーバーと辿る。',
  '応答をキャッシュし、TTL の間は再利用する。',
  'アプリは IP を受け取り、TLS で接続する。',
];

export const RESOLUTION_STEPS_EN = [
  'The stub resolver on the device asks the OS resolver.',
  'The recursive resolver (ISP, internal, or DoH) asks on its behalf.',
  'The recursive resolver walks root → TLD → authoritative server.',
  'The answer is cached and reused until the TTL expires.',
  'The app receives an IP and connects over TLS.',
];
