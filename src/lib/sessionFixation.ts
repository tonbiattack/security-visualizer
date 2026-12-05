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

export function evaluateSessionFixation(settings: SessionSettings): SessionResult {
  const rotated = settings.regenerateOnLogin;
  const oldRejected = rotated && settings.invalidateOld;
  const attackerCanHijack = !rotated || !settings.invalidateOld;
  const notes: string[] = [];

  if (!rotated) {
    notes.push(
      'ログイン前後でセッション ID が変わらないため、攻撃者が事前に配布した ID がログイン後もそのまま使われます。',
    );
  } else if (!settings.invalidateOld) {
    notes.push(
      'ログイン時に再生成していますが、旧 ID をサーバー側で失効させていないため、旧 ID でも同じセッションを参照できます。',
    );
  } else {
    notes.push('ログイン時に新しい ID を発行し、旧 ID を失効させています。');
  }

  if (!settings.rotateOnPrivilege) {
    notes.push('権限昇格（管理者への切替など）時の再生成は行われていません。');
  }

  if (!settings.cookieHttpOnly) {
    notes.push('Cookie に HttpOnly が無く、XSS が成立すると ID を読まれます（固定攻撃とは別の経路）。');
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
        ? 'セッション固定が成立する構成です。攻撃者が配布した ID のままログインされます。'
        : verdict === 'warn'
          ? '一部の対策はありますが、経路によってはセッションを引き継げます。'
          : 'ログイン時に ID を再生成し、旧 ID も失効させています。',
    notes,
  };
}
