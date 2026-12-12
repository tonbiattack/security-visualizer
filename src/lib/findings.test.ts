import { describe, expect, it } from 'vitest';
import { extractCweIds, normalize, searchFindings } from './findings';
import { FINDINGS } from '../data/findings';
import { FINDING_EN } from '../data/findingsI18n';

describe('normalize / extractCweIds', () => {
  it('全角英数字と区切り記号を畳む', () => {
    expect(normalize('ＣＷＥ－７９')).toBe('cwe79');
    expect(normalize('Same-Site Cookie')).toBe('samesitecookie');
  });

  it('CWE 表記の揺れを吸収する', () => {
    expect(extractCweIds('CWE-79')).toEqual(['CWE-79']);
    expect(extractCweIds('cwe 79')).toEqual(['CWE-79']);
    expect(extractCweIds('CWE-079')).toEqual(['CWE-79']);
    expect(extractCweIds('ＣＷＥ－０７９')).toEqual(['CWE-79']);
    expect(extractCweIds('CVE-2024-1234')).toEqual([]);
  });
});

describe('searchFindings', () => {
  it('空のクエリでは全件を返す', () => {
    expect(searchFindings(FINDINGS, '')).toHaveLength(FINDINGS.length);
    expect(searchFindings(FINDINGS, '   ')).toHaveLength(FINDINGS.length);
  });

  it('日本語の代表名で引ける', () => {
    const [first] = searchFindings(FINDINGS, 'クロスサイトスクリプティング');
    expect(first?.lessonSlug).toBe('xss');
  });

  it('英語名で引ける', () => {
    const [first] = searchFindings(FINDINGS, 'Cross-Site Request Forgery');
    expect(first?.lessonSlug).toBe('csrf');
  });

  it('別名・略語で引ける', () => {
    expect(searchFindings(FINDINGS, 'SQLi')[0]?.lessonSlug).toBe('sql-injection');
    expect(searchFindings(FINDINGS, 'BOLA')[0]?.lessonSlug).toBe('session-idor');
    expect(searchFindings(FINDINGS, 'ワンクリック攻撃')[0]?.lessonSlug).toBe('csrf');
  });

  it('CWE 番号で引ける（表記揺れを含む）', () => {
    for (const query of ['CWE-79', 'cwe 79', 'ＣＷＥ－０７９']) {
      const results = searchFindings(FINDINGS, query);
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((finding) => finding.cwes.some((item) => item.id === 'CWE-79'))).toBe(true);
    }
  });

  it('CVE 番号は CWE として扱わない', () => {
    expect(searchFindings(FINDINGS, 'CVE-2024-1234')).toHaveLength(0);
  });

  it('該当が無ければ空を返す', () => {
    expect(searchFindings(FINDINGS, 'zzzz-not-a-finding')).toHaveLength(0);
  });

  it('CWE を含むクエリは CWE 一致だけに絞る', () => {
    const results = searchFindings(FINDINGS, 'CWE-79 XSS');
    expect(results.every((finding) => finding.cwes.some((item) => item.id === 'CWE-79'))).toBe(true);
  });
});
describe('searchFindings（英語）', () => {
  it('全ての指摘に英語の名前・説明・別名がある', () => {
    for (const finding of FINDINGS) {
      const en = FINDING_EN[finding.id];
      expect(en, finding.id).toBeTruthy();
      expect(en.title.length).toBeGreaterThan(0);
      expect(en.summary.length).toBeGreaterThan(0);
      expect(en.aliases.length).toBeGreaterThan(0);
    }
  });

  it('英語の表示名・説明に日本語を含めない', () => {
    const japanese = /[\u3040-\u30ff\u4e00-\u9fff]/;
    for (const en of Object.values(FINDING_EN)) {
      expect(en.title).not.toMatch(japanese);
      expect(en.summary).not.toMatch(japanese);
      for (const alias of en.aliases) expect(alias).not.toMatch(japanese);
    }
  });

  it('英語の代表名・別名・説明で引ける', () => {
    expect(searchFindings(FINDINGS, 'Cookie without the Secure attribute', FINDING_EN)[0]?.id).toBe(
      'cookie-secure-missing',
    );
    expect(searchFindings(FINDINGS, 'Secure flag missing', FINDING_EN)[0]?.id).toBe('cookie-secure-missing');
    expect(searchFindings(FINDINGS, 'transparent overlay', FINDING_EN)[0]?.id).toBe('clickjacking');
    expect(searchFindings(FINDINGS, 'Authorization code interception', FINDING_EN)[0]?.id).toBe(
      'oauth-pkce-missing',
    );
  });

  it('CWE 検索は英語の有無で結果が変わらない', () => {
    expect(searchFindings(FINDINGS, 'CWE-79', FINDING_EN).map((item) => item.id)).toEqual(
      searchFindings(FINDINGS, 'CWE-79').map((item) => item.id),
    );
  });
});
