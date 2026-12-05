import { describe, expect, it } from 'vitest';
import { LEVEL_META, type RiskLevel } from '../lib/risk';
import { RISK_TOPICS, type RiskTopic } from './risk';

function topic(id: string): RiskTopic {
  const t = RISK_TOPICS.find((x) => x.id === id);
  if (!t) throw new Error(`unknown topic: ${id}`);
  return t;
}

interface Case {
  topic: string;
  name: string;
  level: RiskLevel;
  answers: Record<string, string>;
  titleIncludes?: string;
  reasonsInclude?: string;
}

const CASES: Case[] = [
  {
    topic: 'cookie-flags',
    name: '認証 Cookie が平文で送られ、WAF だけがある',
    level: 'fix-now',
    answers: {
      exposure: 'internet',
      authCookie: 'yes',
      secureAttr: 'no',
      httpOnly: 'yes',
      sameSite: 'lax',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
      waf: 'yes',
    },
  },
  {
    topic: 'cookie-flags',
    name: 'SameSite=None と Secure なしの矛盾',
    level: 'investigate',
    answers: {
      exposure: 'internet',
      authCookie: 'yes',
      secureAttr: 'no',
      httpOnly: 'yes',
      sameSite: 'none',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
      waf: 'no',
    },
    titleIncludes: '矛盾',
  },
  {
    topic: 'cookie-flags',
    name: 'HTTPS のみと HTTP 到達可の矛盾',
    level: 'investigate',
    answers: {
      exposure: 'internet',
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'yes',
      sameSite: 'lax',
      httpsOnly: 'yes',
      plainHttpReachable: 'yes',
      waf: 'unknown',
    },
    titleIncludes: '矛盾',
  },
  {
    topic: 'cookie-flags',
    name: 'Secure はあるが HttpOnly がない',
    level: 'recommended',
    answers: {
      exposure: 'intranet',
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'no',
      sameSite: 'lax',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
      waf: 'unknown',
    },
  },
  {
    topic: 'csrf',
    name: '状態変更・Cookie 認証・対策なし',
    level: 'fix-now',
    answers: { exposure: 'internet', stateChanging: 'yes', cookieAuth: 'yes', tokenCheck: 'no', samesiteOrOrigin: 'no' },
  },
  {
    topic: 'csrf',
    name: '状態変更がない',
    level: 'likely-na',
    answers: { exposure: 'internet', stateChanging: 'no' },
  },
  {
    topic: 'csrf',
    name: '危険条件が確定し、対策だけ不明',
    level: 'investigate',
    answers: { exposure: 'internet', stateChanging: 'yes', cookieAuth: 'yes', tokenCheck: 'unknown', samesiteOrOrigin: 'unknown' },
    reasonsInclude: '未確認',
  },
  {
    topic: 'cors',
    name: 'Origin 反射 + 認証情報',
    level: 'fix-now',
    answers: { exposure: 'internet', allowAnyOrigin: 'no', reflectOrigin: 'yes', credentials: 'yes', allowlistTight: 'no' },
  },
  {
    topic: 'cors',
    name: 'ワイルドカード + 認証情報はブラウザが遮断',
    level: 'recommended',
    answers: { exposure: 'internet', allowAnyOrigin: 'yes', reflectOrigin: 'no', credentials: 'yes', allowlistTight: 'no' },
  },
  {
    topic: 'cors',
    name: '反射の有無が不明',
    level: 'investigate',
    answers: { exposure: 'internet', allowAnyOrigin: 'yes', reflectOrigin: 'unknown', credentials: 'yes', allowlistTight: 'no' },
  },
  {
    topic: 'hsts',
    name: 'HTTP 到達可・HSTS なし',
    level: 'recommended',
    answers: { exposure: 'internet', plainHttpReachable: 'yes', hsts: 'no', redirectOnly: 'yes' },
  },
  {
    topic: 'hsts',
    name: 'HSTS はあるが適用範囲が不明',
    level: 'review',
    answers: { exposure: 'internet', plainHttpReachable: 'yes', hsts: 'yes', redirectOnly: 'unknown' },
  },
  {
    topic: 'csp',
    name: '入力反映 + インライン + CSP なし',
    level: 'recommended',
    answers: { exposure: 'internet', userInputRendered: 'yes', inlineScripts: 'yes', cspPresent: 'no' },
  },
  {
    topic: 'idor',
    name: '所有者確認なしだが機密でない',
    level: 'recommended',
    answers: { exposure: 'intranet', objectIdsInUrl: 'yes', authzCheck: 'no', sensitiveData: 'no' },
    titleIncludes: '他人の資源',
  },
  {
    topic: 'idor',
    name: '機密性が不明',
    level: 'investigate',
    answers: { exposure: 'internet', objectIdsInUrl: 'yes', authzCheck: 'no', sensitiveData: 'unknown' },
    reasonsInclude: '未確認',
  },
  {
    topic: 'sql-injection',
    name: 'プレースホルダなし・DB 権限が不明',
    level: 'recommended',
    answers: {
      exposure: 'internet',
      inputReaches: 'yes',
      parameterized: 'no',
      identifierInput: 'no',
      dbPrivilege: 'unknown',
      sensitiveData: 'no',
      waf: 'yes',
    },
  },
  {
    topic: 'traversal',
    name: '正規化・許可リストなしで機密ファイルに到達',
    level: 'fix-now',
    answers: {
      exposure: 'internet',
      inputToPath: 'yes',
      normalized: 'no',
      allowlist: 'no',
      leastPrivilege: 'no',
      sensitiveFiles: 'yes',
      waf: 'yes',
    },
  },
  {
    topic: 'command',
    name: 'シェル連結・許可リストなし',
    level: 'fix-now',
    answers: { exposure: 'internet', inputToShell: 'yes', argv: 'no', allowlist: 'no', waf: 'yes' },
  },
  {
    topic: 'error-leak',
    name: 'デバッグモード有効',
    level: 'fix-now',
    answers: {
      exposure: 'internet',
      verboseDetailed: 'yes',
      debugMode: 'yes',
      sqlOrPath: 'yes',
      correlation: 'no',
      existenceOracle: 'no',
    },
  },
  {
    topic: 'session-fixation',
    name: 'ログイン前後で ID を再生成しない',
    level: 'fix-now',
    answers: { exposure: 'internet', regenerateOnLogin: 'no', invalidateOld: 'no', rotatePrivilege: 'no', idFromRequest: 'no' },
  },
  {
    topic: 'session-fixation',
    name: '再生成・失効はあるが ID をリクエストから受け取る',
    level: 'review',
    answers: { exposure: 'internet', regenerateOnLogin: 'yes', invalidateOld: 'yes', rotatePrivilege: 'yes', idFromRequest: 'yes' },
  },
  {
    topic: 'open-redirect',
    name: '検証なしで遷移先をリクエストから受け取る',
    level: 'recommended',
    answers: { exposure: 'internet', targetFromRequest: 'yes', validation: 'none', oauthFlow: 'no', stateParam: 'unknown' },
  },
  {
    topic: 'open-redirect',
    name: '許可リストで検証している',
    level: 'review',
    answers: { exposure: 'internet', targetFromRequest: 'yes', validation: 'allowlist', oauthFlow: 'no', stateParam: 'unknown' },
  },
];

const WAF_TOPICS: { topic: string; answers: Record<string, string> }[] = [
  { topic: 'cookie-flags', answers: { exposure: 'internet', authCookie: 'yes', secureAttr: 'no', httpOnly: 'yes', sameSite: 'lax', httpsOnly: 'no', plainHttpReachable: 'yes' } },
  { topic: 'traversal', answers: { exposure: 'internet', inputToPath: 'yes', normalized: 'no', allowlist: 'no', leastPrivilege: 'no', sensitiveFiles: 'yes' } },
  { topic: 'command', answers: { exposure: 'internet', inputToShell: 'yes', argv: 'no', allowlist: 'no' } },
  { topic: 'sql-injection', answers: { exposure: 'internet', inputReaches: 'yes', parameterized: 'no', identifierInput: 'yes', dbPrivilege: 'write', sensitiveData: 'yes' } },
];

describe('リスク判定の回帰（不明・矛盾・緩和策）', () => {
  it.each(CASES)('$name', (c) => {
    const a = topic(c.topic).decide(c.answers);
    expect(a.level).toBe(c.level);
    if (c.titleIncludes) expect(a.title).toContain(c.titleIncludes);
    if (c.reasonsInclude) expect(a.reasons.join(' ')).toContain(c.reasonsInclude);
    expect(a.residualRisk.length).toBeGreaterThan(0);
    expect(LEVEL_META[a.level].label.length).toBeGreaterThan(0);
  });

  it('全テーマで、すべて不明なら安全側の確定判定にしない', () => {
    for (const t of RISK_TOPICS) {
      const answers = Object.fromEntries(t.questions.map((q) => [q.id, 'unknown']));
      const a = t.decide(answers);
      expect(a.level, t.id).toBe('investigate');
      expect(a.reasons.join(' '), t.id).toMatch(/未確認|不明/);
    }
  });

  it('確定した危険条件を、他の不明項目だけを理由に非該当へ落とさない', () => {
    const cases: Case[] = CASES.filter((c) => c.level !== 'likely-na' && c.reasonsInclude === '未確認');
    for (const c of cases) {
      expect(topic(c.topic).decide(c.answers).level).not.toBe('likely-na');
    }
  });

  it('WAF・監視の有無だけでは優先度が変わらない', () => {
    for (const base of WAF_TOPICS) {
      const levels = ['yes', 'no', 'unknown'].map(
        (waf) => topic(base.topic).decide({ ...base.answers, waf }).level,
      );
      expect(new Set(levels).size, base.topic).toBe(1);
    }
  });

  it('SQL の DB 権限が不明なとき、参照のみと断定しない', () => {
    const a = topic('sql-injection').decide({
      exposure: 'internet',
      inputReaches: 'yes',
      parameterized: 'no',
      identifierInput: 'no',
      dbPrivilege: 'unknown',
      sensitiveData: 'no',
      waf: 'no',
    });
    expect(a.title).not.toContain('参照のみ');
    expect(a.reasons.join(' ')).not.toContain('参照のみの権限でも');
  });

  it('全テーマに exposure を先頭とする質問と判定関数がある', () => {
    expect(RISK_TOPICS).toHaveLength(12);
    for (const t of RISK_TOPICS) {
      expect(t.questions[0].id).toBe('exposure');
      expect(typeof t.decide).toBe('function');
      expect(t.lessonSlug.length).toBeGreaterThan(0);
    }
  });
});


