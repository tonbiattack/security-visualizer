import { describe, expect, it } from 'vitest';
import {
  PM_LABELS,
  PROFILE_DEFAULT,
  RULES_VERSION,
  reviewDesign,
  validateProfile,
  type DesignProfile,
} from './review';

const base: DesignProfile = {
  exposure: 'internet',
  auth: 'password',
  personalData: 'no',
  externalCalls: 'no',
  adminPath: 'no',
  network: 'flat',
  waf: 'no',
  dbPrivilege: 'least-privilege',
  tls: 'yes',
};

describe('validateProfile', () => {
  it('正しい入力を受理する', () => {
    const result = validateProfile(base);
    expect(result.ok).toBe(true);
    expect(result.profile).toEqual(base);
  });

  it('不足・不正な値・未知の項目を拒否する', () => {
    const result = validateProfile({ exposure: 'space', foo: 1 });
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes('公開範囲'))).toBe(true);
    expect(result.errors.some((error) => error.includes('foo'))).toBe(true);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('オブジェクト以外を拒否する', () => {
    expect(validateProfile([]).ok).toBe(false);
    expect(validateProfile('x').ok).toBe(false);
  });
});

describe('reviewDesign', () => {
  it('閉域網・WAF のみ・Cookie 認証・個人情報を扱う構成で確認事項を出す', () => {
    const result = reviewDesign({
      ...base,
      exposure: 'intranet',
      waf: 'yes',
      personalData: 'yes',
      adminPath: 'yes',
      externalCalls: 'yes',
      dbPrivilege: 'shared',
    });
    const ids = result.items.map((item) => item.id);
    expect(ids).toContain('exposure-intranet');
    expect(ids).toContain('waf-only');
    expect(ids).toContain('data-personal');
    expect(ids).toContain('authz-admin');
    expect(ids).toContain('external-calls');
    expect(ids).toContain('db-privilege');
    for (const item of result.items) {
      expect(item.reason.length).toBeGreaterThan(0);
      expect(item.howToCheck.length).toBeGreaterThan(0);
      expect(item.sources.length).toBeGreaterThan(0);
      expect(item.lessons.length).toBeGreaterThan(0);
    }
  });

  it('WAF は根本対策として扱わない', () => {
    const result = reviewDesign({ ...base, waf: 'yes' });
    const waf = result.items.find((item) => item.id === 'waf-only');
    expect(waf).toBeDefined();
    expect(waf?.reason).toContain('原因そのものを取り除くものではありません');
  });

  it('不明な入力を未確認として列挙し、安全側の文言を残す', () => {
    const result = reviewDesign(PROFILE_DEFAULT);
    expect(result.unknowns).toEqual(
      (Object.keys(PM_LABELS) as (keyof DesignProfile)[]).filter((key) => PROFILE_DEFAULT[key] === 'unknown').map((key) => PM_LABELS[key]),
    );
    expect(result.assumptions.join()).toContain('「不明」はリスクを下げる根拠にせず');
    expect(result.limits).toContain('正式な診断や対応免除の代わりではありません');
  });

  it('同じ入力とルール版で同じ結果を返す', () => {
    const a = reviewDesign({ ...base, personalData: 'yes' });
    const b = reviewDesign({ ...base, personalData: 'yes' });
    expect(a).toEqual(b);
    expect(a.rulesVersion).toBe(RULES_VERSION);
  });

  it('参考資料に URL を持つ', () => {
    const result = reviewDesign({ ...base, tls: 'no', externalCalls: 'yes' });
    for (const item of result.items) {
      for (const source of item.sources) expect(source.url.startsWith('https://')).toBe(true);
    }
  });
});
