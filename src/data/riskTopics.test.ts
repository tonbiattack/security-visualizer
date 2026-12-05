import { describe, expect, it } from 'vitest';
import { RISK_TOPICS } from './riskTopics';
import type { RiskAnswers, RiskTopicId } from '../lib/risk';

function topic(id: RiskTopicId) {
  const found = RISK_TOPICS.find((item) => item.id === id);
  if (!found) throw new Error(`unknown topic: ${id}`);
  return found;
}

describe('リスク判定', () => {
  it('全テーマが質問と判定関数を持つ', () => {
    expect(RISK_TOPICS).toHaveLength(6);
    for (const item of RISK_TOPICS) {
      expect(item.questions.length).toBeGreaterThanOrEqual(3);
      expect(item.questions.some((question) => question.id === 'exposure')).toBe(true);
      const assessment = item.decide({});
      expect(assessment.reasons.length).toBeGreaterThan(0);
      expect(assessment.mitigations.length).toBeGreaterThan(0);
      expect(assessment.residualRisk.length).toBeGreaterThan(0);
    }
  });

  it('回答が無い場合は「要追加調査」に倒す', () => {
    expect(topic('cookie-flags').decide({}).level).toBe('investigate');
    expect(topic('csrf').decide({}).level).toBe('investigate');
    expect(topic('idor').decide({}).level).toBe('investigate');
  });

  it('Cookie: HTTP 到達可 + 認証 Cookie は優先修正', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      authCookie: 'yes',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
      otherMitigation: 'no',
    };
    expect(topic('cookie-flags').decide(answers).level).toBe('fix-now');
  });

  it('Cookie: 緩和策があっても修正を推奨し、非該当にはしない', () => {
    const answers: RiskAnswers = {
      exposure: 'intranet',
      authCookie: 'yes',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
      otherMitigation: 'yes',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.level).not.toBe('likely-na');
  });

  it('Cookie: 認証 Cookie で HTTPS のみなら非該当の可能性', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      authCookie: 'no',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
    };
    expect(topic('cookie-flags').decide(answers).level).toBe('likely-na');
  });

  it('閉域網であることだけを根拠に対応不要としない', () => {
    const answers: RiskAnswers = {
      exposure: 'intranet',
      stateChanging: 'yes',
      cookieAuth: 'yes',
      tokenCheck: 'no',
      samesiteOrOrigin: 'no',
    };
    const assessment = topic('csrf').decide(answers);
    expect(assessment.level).toBe('fix-now');
    expect(assessment.assumptions.join(' ')).toContain('社内網');
  });

  it('CSRF: 状態変更 + Cookie 認証 + 対策なしは優先修正', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      stateChanging: 'yes',
      cookieAuth: 'yes',
      tokenCheck: 'no',
      samesiteOrOrigin: 'no',
    };
    expect(topic('csrf').decide(answers).level).toBe('fix-now');
  });

  it('CSRF: トークンと SameSite が揃っていれば影響範囲の確認', () => {
    const answers: RiskAnswers = {
      stateChanging: 'yes',
      cookieAuth: 'yes',
      tokenCheck: 'yes',
      samesiteOrOrigin: 'yes',
    };
    expect(topic('csrf').decide(answers).level).toBe('review');
  });

  it('CSRF: 状態変更が無ければ非該当の可能性', () => {
    expect(topic('csrf').decide({ stateChanging: 'no' }).level).toBe('likely-na');
  });

  it('CORS: 任意オリジン + 認証情報は優先修正', () => {
    const answers: RiskAnswers = {
      allowAnyOrigin: 'yes',
      credentials: 'yes',
      allowlistTight: 'no',
    };
    expect(topic('cors').decide(answers).level).toBe('fix-now');
  });

  it('CORS: 任意オリジンでも認証情報なしは修正を推奨', () => {
    expect(topic('cors').decide({ allowAnyOrigin: 'yes', credentials: 'no' }).level).toBe('recommended');
  });

  it('HSTS: HTTP 到達可で HSTS 無しは修正を推奨', () => {
    expect(topic('hsts').decide({ plainHttpReachable: 'yes', hsts: 'no' }).level).toBe('recommended');
  });

  it('HSTS: HTTP 到達不可なら非該当の可能性', () => {
    expect(topic('hsts').decide({ plainHttpReachable: 'no', hsts: 'no' }).level).toBe('likely-na');
  });

  it('CSP: 入力の反映 + インライン + CSP 無しは優先修正', () => {
    const answers: RiskAnswers = {
      userInputRendered: 'yes',
      inlineScripts: 'yes',
      cspPresent: 'no',
      nonceOrHash: 'no',
    };
    expect(topic('csp').decide(answers).level).toBe('fix-now');
  });

  it('IDOR: ID 露出 + 所有者確認なし + 機密データは優先修正', () => {
    const answers: RiskAnswers = {
      objectIdsInUrl: 'yes',
      authzCheck: 'no',
      sensitiveData: 'yes',
    };
    expect(topic('idor').decide(answers).level).toBe('fix-now');
  });

  it('IDOR: 所有者確認ありなら影響範囲の確認', () => {
    const answers: RiskAnswers = {
      objectIdsInUrl: 'yes',
      authzCheck: 'yes',
      sensitiveData: 'yes',
    };
    expect(topic('idor').decide(answers).level).toBe('review');
  });

  it('不明が残る場合は判定を保留する', () => {
    const answers: RiskAnswers = {
      stateChanging: 'yes',
      cookieAuth: 'yes',
      tokenCheck: 'unknown',
      samesiteOrOrigin: 'unknown',
    };
    expect(topic('csrf').decide(answers).level).toBe('investigate');
  });
});
