import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../data/practice/glossary';
import { GLOSSARY_EN } from '../data/practice/glossaryEn';
import { allGlossaryEntries, searchGlossary } from './glossary';

describe('glossary', () => {
  it('すべての用語に英語表示がある', () => {
    for (const term of GLOSSARY) {
      const en = GLOSSARY_EN[term.term];
      expect(en, term.term).toBeDefined();
      expect(en?.term.length).toBeGreaterThan(0);
      expect(en?.summary.length).toBeGreaterThan(0);
    }
  });

  it('用語の数だけ項目があり、読み順に並ぶ', () => {
    const entries = allGlossaryEntries();
    expect(entries).toHaveLength(GLOSSARY.length);
    const readings = entries.map((entry) => entry.reading ?? entry.key);
    expect(readings).toEqual([...readings].sort(new Intl.Collator('ja').compare));
  });

  it('用語・別名・英語名で検索できる', () => {
    expect(searchGlossary('xss').map((entry) => entry.key)).toContain('XSS');
    expect(searchGlossary('SQLi').map((entry) => entry.key)).toContain('SQL インジェクション');
    expect(searchGlossary('clickjacking').map((entry) => entry.key)).toContain('クリックジャッキング');
    expect(searchGlossary('Content Security Policy').map((entry) => entry.key)).toContain('CSP');
  });

  it('全角・大文字小文字・空白の揺れを吸収する', () => {
    expect(searchGlossary('  ＳＳＲＦ ').map((entry) => entry.key)).toContain('SSRF');
    expect(searchGlossary('多層防御').map((entry) => entry.key)).toContain('多層防御');
  });

  it('該当が無ければ空になる', () => {
    expect(searchGlossary('存在しない用語')).toEqual([]);
  });
});
