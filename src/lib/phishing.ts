export const PHISHING_CHANNELS = ['email', 'sms', 'phone', 'qr'] as const;
export type PhishingChannel = (typeof PHISHING_CHANNELS)[number];

export interface PhishingSignals {
  channel: PhishingChannel;
  urgency: boolean;
  credentialRequest: boolean;
  lookalikeLink: boolean;
  unusualPayment: boolean;
  knownVendor: boolean;
}

export const PHISHING_DEFAULTS: PhishingSignals = {
  channel: 'email',
  urgency: true,
  credentialRequest: true,
  lookalikeLink: true,
  unusualPayment: false,
  knownVendor: false,
};

const WEIGHTS: Record<keyof Omit<PhishingSignals, 'channel' | 'knownVendor'>, number> = {
  urgency: 2,
  credentialRequest: 3,
  lookalikeLink: 3,
  unusualPayment: 3,
};

export function scorePhishing(signals: PhishingSignals): { score: number; level: 'low' | 'medium' | 'high'; reasons: string[]; reasonsEn: string[] } {
  const reasons: string[] = [];
  const reasonsEn: string[] = [];
  let score = 0;
  for (const [key, weight] of Object.entries(WEIGHTS) as [keyof typeof WEIGHTS, number][]) {
    if (!signals[key]) continue;
    score += weight;
    const ja: Record<keyof typeof WEIGHTS, string> = {
      urgency: '今すぐ対応するよう急かしている。',
      credentialRequest: 'パスワードや認証コードの入力を求めている。',
      lookalikeLink: 'リンク先が正規のドメインと似ている。',
      unusualPayment: '通常と違う支払い・振込先の変更を求めている。',
    };
    const en: Record<keyof typeof WEIGHTS, string> = {
      urgency: 'Pushes for immediate action.',
      credentialRequest: 'Asks for a password or one-time code.',
      lookalikeLink: 'The link resembles the real domain.',
      unusualPayment: 'Requests an unusual payment or a bank-detail change.',
    };
    reasons.push(ja[key]);
    reasonsEn.push(en[key]);
  }
  if (signals.knownVendor) {
    reasons.push('普段から取引のある相手からの連絡であり、文面だけでは偽装と分からない。');
    reasonsEn.push('The contact is a regular vendor, so the text alone cannot be judged.');
  }
  if (signals.channel === 'phone') score += 1;
  if (signals.channel === 'qr') score += 1;
  const level = score >= 6 ? 'high' : score >= 3 ? 'medium' : 'low';
  return { score, level, reasons, reasonsEn };
}

export const CHANNEL_LABELS_JA: Record<PhishingChannel, string> = {
  email: 'メール',
  sms: 'SMS',
  phone: '電話',
  qr: 'QR コード',
};
export const CHANNEL_LABELS_EN: Record<PhishingChannel, string> = {
  email: 'Email',
  sms: 'SMS',
  phone: 'Phone',
  qr: 'QR code',
};
