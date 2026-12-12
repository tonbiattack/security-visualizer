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
    expect(RISK_TOPICS).toHaveLength(12);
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

  it('Cookie: 平文経路 + 認証 Cookie + Secure 無しは、WAF があっても優先修正', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      authCookie: 'yes',
      secureAttr: 'no',
      httpOnly: 'no',
      sameSite: 'lax',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
      waf: 'yes',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('fix-now');
    expect(assessment.reasons.join(' ')).toContain('WAF');
  });

  it('Cookie: Secure があれば HTTP 到達可でも平文送信にならない', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'yes',
      sameSite: 'lax',
      httpsOnly: 'no',
      plainHttpReachable: 'yes',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('review');
    expect(assessment.title).not.toContain('平文で送信');
  });

  it('Cookie: Secure 無しで平文経路が無ければ修正を推奨', () => {
    const answers: RiskAnswers = {
      authCookie: 'yes',
      secureAttr: 'no',
      httpOnly: 'yes',
      sameSite: 'lax',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
    };
    expect(topic('cookie-flags').decide(answers).level).toBe('recommended');
  });

  it('Cookie: HttpOnly が無ければ XSS 経由の窃取を推奨事項に出す', () => {
    const answers: RiskAnswers = {
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'no',
      sameSite: 'lax',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.title).toContain('XSS');
  });

  it('Cookie: SameSite 未設定は Lax 既定として扱い、修正を推奨する', () => {
    const answers: RiskAnswers = {
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'yes',
      sameSite: 'unset',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.title).toContain('Lax');
  });

  it('Cookie: SameSite=None と Secure 無しの矛盾は要追加調査', () => {
    const answers: RiskAnswers = {
      authCookie: 'yes',
      secureAttr: 'no',
      httpOnly: 'yes',
      sameSite: 'none',
      httpsOnly: 'yes',
      plainHttpReachable: 'no',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('investigate');
    expect(assessment.title).toContain('矛盾');
  });

  it('Cookie: HTTPS のみと HTTP 到達可の矛盾は要追加調査', () => {
    const answers: RiskAnswers = {
      authCookie: 'yes',
      secureAttr: 'yes',
      httpOnly: 'yes',
      sameSite: 'lax',
      httpsOnly: 'yes',
      plainHttpReachable: 'yes',
    };
    const assessment = topic('cookie-flags').decide(answers);
    expect(assessment.level).toBe('investigate');
    expect(assessment.title).toContain('矛盾');
  });

  it('Cookie: 認証用でなければ用途の確認に留める', () => {
    const answers: RiskAnswers = {
      exposure: 'internet',
      authCookie: 'no',
      secureAttr: 'yes',
      httpOnly: 'yes',
      sameSite: 'lax',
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

  it('CORS: Origin 反射 + 認証情報は優先修正', () => {
    const answers: RiskAnswers = {
      allowAnyOrigin: 'no',
      reflectOrigin: 'yes',
      credentials: 'yes',
      allowlistTight: 'no',
    };
    expect(topic('cors').decide(answers).level).toBe('fix-now');
  });

  it('CORS: ワイルドカード + 認証情報はブラウザが遮断するため修正を推奨', () => {
    const answers: RiskAnswers = {
      allowAnyOrigin: 'yes',
      reflectOrigin: 'no',
      credentials: 'yes',
      allowlistTight: 'no',
    };
    const assessment = topic('cors').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.reasons.join(' ')).toContain('渡しません');
  });

  it('CORS: 任意オリジンでも認証情報なしは修正を推奨', () => {
    expect(topic('cors').decide({ allowAnyOrigin: 'yes', reflectOrigin: 'no', credentials: 'no' }).level).toBe('recommended');
  });

  it('HSTS: HTTP 到達可で HSTS 無しは修正を推奨', () => {
    expect(topic('hsts').decide({ plainHttpReachable: 'yes', hsts: 'no' }).level).toBe('recommended');
  });

  it('HSTS: HTTP 到達不可なら非該当の可能性', () => {
    expect(topic('hsts').decide({ plainHttpReachable: 'no', hsts: 'no' }).level).toBe('likely-na');
  });

  it('CSP: 入力の反映 + インライン + CSP 無しは修正を推奨', () => {
    const answers: RiskAnswers = {
      userInputRendered: 'yes',
      inlineScripts: 'yes',
      cspPresent: 'no',
      nonceOrHash: 'no',
    };
    const assessment = topic('csp').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.title).not.toContain('成立条件が揃い');
  });

  it('IDOR: ID 露出 + 所有者確認なし + 機密データは優先修正', () => {
    const answers: RiskAnswers = {
      objectIdsInUrl: 'yes',
      authzCheck: 'no',
      sensitiveData: 'yes',
    };
    expect(topic('idor').decide(answers).level).toBe('fix-now');
  });

  it('IDOR: 所有者確認なしでも機密データでなければ修正を推奨', () => {
    const answers: RiskAnswers = {
      objectIdsInUrl: 'yes',
      authzCheck: 'no',
      sensitiveData: 'no',
    };
    const assessment = topic('idor').decide(answers);
    expect(assessment.level).toBe('recommended');
    expect(assessment.reasons.join(' ')).toContain('所有者・権限確認がありません');
    expect(assessment.title).not.toContain('所有者確認はあります');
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

  it('HSTS: 英語でも同じ level・同じ件数で、見出しと理由が英語になる', () => {
    const ja = topic('hsts').decide({ plainHttpReachable: 'yes', hsts: 'no' });
    const en = topic('hsts').decide({ plainHttpReachable: 'yes', hsts: 'no' }, 'en');
    expect(en.level).toBe(ja.level);
    expect(en.reasons).toHaveLength(ja.reasons.length);
    expect(en.title).toContain('plain text');
    expect(en.reasons[0]).toContain('HTTP');
    expect(en.mitigations.join(' ')).toContain('HSTS');
    expect(topic('hsts').titleEn).toBe('HSTS (force HTTPS)');
    expect(topic('hsts').questionsEn).toHaveLength(topic('hsts').questions.length);
  });
  it('CSRF: 英語でも同じ level で、理由と対策が英語になる', () => {
    const answers = { stateChanging: 'yes', cookieAuth: 'yes', tokenCheck: 'no', samesiteOrOrigin: 'no' };
    const ja = topic('csrf').decide(answers);
    const en = topic('csrf').decide(answers, 'en');
    expect(en.level).toBe(ja.level);
    expect(en.reasons).toHaveLength(ja.reasons.length);
    expect(en.title).toContain('state-changing');
    expect(en.mitigations.join(' ')).toContain('SameSite');
    expect(topic('csrf').questionsEn).toHaveLength(topic('csrf').questions.length);
    expect(topic('csrf').titleEn).toBe('CSRF (cross-site request forgery)');
  });
});
