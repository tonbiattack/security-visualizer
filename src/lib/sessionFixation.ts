import type { Lang } from './i18n';

export interface SessionSettings {
  regenerateOnLogin: boolean;
  invalidateOld: boolean;
  rotateOnPrivilege: boolean;
  cookieHttpOnly: boolean;
}

export interface SessionResult {
  before: string;
  after: string;
  rotated: boolean;
  oldRejected: boolean;
  attackerCanHijack: boolean;
  verdict: 'ok' | 'warn' | 'bad';
  summary: string;
  notes: string[];
}

const PRE_ID = 'SID=8f14e45fceea167a';
const POST_ID = 'SID=5f2d8c1a0b9e734d';

export function evaluateSessionFixation(settings: SessionSettings, lang: Lang = 'ja'): SessionResult {
  const en = lang === 'en';
  const rotated = settings.regenerateOnLogin;
  const oldRejected = rotated && settings.invalidateOld;
  const attackerCanHijack = !rotated || !settings.invalidateOld;
  const notes: string[] = [];

  if (!rotated) {
    notes.push(
      en
        ? 'The session ID does not change at login, so an ID the attacker planted before login is still used afterwards.'
        : 'ログイン前後でセッション ID が変わらないため、攻撃者が事前に配布した ID がログイン後もそのまま使われます。',
    );
  } else if (!settings.invalidateOld) {
    notes.push(
      en
        ? 'The ID is regenerated at login, but the old ID is not invalidated on the server, so it still refers to the same session.'
        : 'ログイン時に再生成していますが、旧 ID をサーバー側で失効させていないため、旧 ID でも同じセッションを参照できます。',
    );
  } else {
    notes.push(en ? 'A new ID is issued at login and the old ID is invalidated.' : 'ログイン時に新しい ID を発行し、旧 ID を失効させています。');
  }

  if (!settings.rotateOnPrivilege) {
    notes.push(
      en
        ? 'The ID is not regenerated when privileges change (for example, switching to an administrator).'
        : '権限昇格（管理者への切替など）時の再生成は行われていません。',
    );
  }

  if (!settings.cookieHttpOnly) {
    notes.push(
      en
        ? 'The cookie lacks HttpOnly, so a successful XSS can read the ID (a different route from fixation).'
        : 'Cookie に HttpOnly が無く、XSS が成立すると ID を読まれます（固定攻撃とは別の経路）。',
    );
  }

  let verdict: SessionResult['verdict'] = 'ok';
  if (!rotated) verdict = 'bad';
  else if (!oldRejected) verdict = 'warn';
  else if (!settings.rotateOnPrivilege || !settings.cookieHttpOnly) verdict = 'warn';

  return {
    before: PRE_ID,
    after: rotated ? POST_ID : PRE_ID,
    rotated,
    oldRejected,
    attackerCanHijack,
    verdict,
    summary:
      verdict === 'bad'
        ? en
          ? 'Session fixation succeeds in this configuration. The user logs in with the ID the attacker planted.'
          : 'セッション固定が成立する構成です。攻撃者が配布した ID のままログインされます。'
        : verdict === 'warn'
          ? en
            ? 'Some defenses are in place, but a session can still be carried over through some routes.'
            : '一部の対策はありますが、経路によってはセッションを引き継げます。'
          : en
            ? 'A new ID is issued at login and the old ID is invalidated.'
            : 'ログイン時に ID を再生成し、旧 ID も失効させています。',
    notes,
  };
}
