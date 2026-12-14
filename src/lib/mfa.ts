export type AuthMethodId = 'password' | 'totp' | 'passkey';

export interface AuthMethod {
  id: AuthMethodId;
  nameJa: string;
  nameEn: string;
  phishingResistant: boolean;
  originBound: boolean;
  replayResistant: boolean;
  sharedDeviceRisk: 'high' | 'medium' | 'low';
  recoveryRisk: 'high' | 'medium' | 'low';
}

export const AUTH_METHODS: AuthMethod[] = [
  {
    id: 'password',
    nameJa: 'パスワードのみ',
    nameEn: 'Password only',
    phishingResistant: false,
    originBound: false,
    replayResistant: false,
    sharedDeviceRisk: 'medium',
    recoveryRisk: 'medium',
  },
  {
    id: 'totp',
    nameJa: 'パスワード + TOTP',
    nameEn: 'Password + TOTP',
    phishingResistant: false,
    originBound: false,
    replayResistant: false,
    sharedDeviceRisk: 'medium',
    recoveryRisk: 'high',
  },
  {
    id: 'passkey',
    nameJa: 'パスキー（WebAuthn）',
    nameEn: 'Passkey (WebAuthn)',
    phishingResistant: true,
    originBound: true,
    replayResistant: true,
    sharedDeviceRisk: 'low',
    recoveryRisk: 'high',
  },
];

export type AttackId = 'phish' | 'replay' | 'shared' | 'recovery';

export interface Attack {
  id: AttackId;
  nameJa: string;
  nameEn: string;
  gainsWhatJa: string;
  gainsWhatEn: string;
}

export const ATTACKS: Attack[] = [
  {
    id: 'phish',
    nameJa: '偽サイトに誘導',
    nameEn: 'Phishing site',
    gainsWhatJa: 'パスワードと、入力された一度きりのコード',
    gainsWhatEn: 'The password and the one-time code typed into the page',
  },
  {
    id: 'replay',
    nameJa: '通信の再利用',
    nameEn: 'Replay a captured assertion',
    gainsWhatJa: '盗んだ認証データをそのまま再送',
    gainsWhatEn: 'Resend captured authentication data',
  },
  {
    id: 'shared',
    nameJa: '共用端末での認証',
    nameEn: 'Authentication on a shared device',
    gainsWhatJa: '端末に残ったセッション・資格情報',
    gainsWhatEn: 'Sessions and credentials left on the device',
  },
  {
    id: 'recovery',
    nameJa: 'アカウント回復の悪用',
    nameEn: 'Abuse account recovery',
    gainsWhatJa: '回復手続きを通じて認証を迂回',
    gainsWhatEn: 'Bypass authentication through the recovery flow',
  },
];

export function evaluateMethod(method: AuthMethod, attack: Attack): { blocked: boolean; reasonJa: string; reasonEn: string } {
  if (attack.id === 'phish') {
    return method.phishingResistant
      ? { blocked: true, reasonJa: 'パスキーは RP ID とオリジンに結び付くため、偽サイトでは署名が作れません。', reasonEn: 'A passkey is bound to the RP ID and origin, so no signature is produced on a phishing site.' }
      : { blocked: false, reasonJa: '偽サイトに入力されたパスワードとコードは、そのまま本物のサイトで使えます。', reasonEn: 'The password and code typed into the fake site work on the real one.' };
  }
  if (attack.id === 'replay') {
    return method.replayResistant
      ? { blocked: true, reasonJa: 'チャレンジは毎回変わり、署名はその回のチャレンジに結び付きます。', reasonEn: 'The challenge changes each time and the signature is bound to it.' }
      : { blocked: false, reasonJa: '盗んだパスワードやコードは、有効なうちは再利用できます。', reasonEn: 'Stolen passwords or codes can be reused while they are valid.' };
  }
  if (attack.id === 'shared') {
    return method.sharedDeviceRisk === 'low'
      ? { blocked: true, reasonJa: '端末に秘密鍵が残らず、共用端末でも資格情報が残りにくい構成にできます。', reasonEn: 'No private key stays on the device, so shared devices expose less.' }
      : { blocked: false, reasonJa: '共用端末に残ったセッションやコード生成の秘密が使われます。', reasonEn: 'Sessions or code-generation secrets left on the shared device are used.' };
  }
  return method.recoveryRisk === 'low'
    ? { blocked: true, reasonJa: '回復手段も同じ強さの認証に揃えています。', reasonEn: 'Recovery uses the same strength of authentication.' }
    : { blocked: false, reasonJa: '回復手続きが弱いと、認証の強さに関係なく迂回されます。', reasonEn: 'A weak recovery flow bypasses authentication regardless of strength.' };
}
