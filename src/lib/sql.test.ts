import { describe, expect, it } from 'vitest';
import { DOCUMENTS, buildSql, runQuery } from './sql';

describe('buildSql', () => {
  it('文字列連結では入力がそのまま SQL に埋め込まれる', () => {
    expect(buildSql('concat', "1 OR 1=1")).toContain("'1 OR 1=1'");
  });

  it('プレースホルダでは入力が SQL に現れない', () => {
    const sql = buildSql('param', "1 OR 1=1");
    expect(sql).toContain('?');
    expect(sql).not.toContain('1 OR 1=1');
  });
});

describe('runQuery（文字列連結）', () => {
  it('数値の ID では 1 行だけ返る', () => {
    const result = runQuery('concat', '1');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.title).toBe('四半期の売上メモ');
    expect(result.leaked).toBe(true);
  });

  it("' OR '1'='1 で全行が返り、非公開文書が漏れる", () => {
    const result = runQuery('concat', "' OR '1'='1");
    expect(result.rows).toHaveLength(DOCUMENTS.length);
    expect(result.leaked).toBe(true);
    expect(result.notes.join(' ')).toContain('常に真');
  });

  it('UNION SELECT で別テーブルの行が混ざる', () => {
    const result = runQuery('concat', "1' UNION SELECT id, owner, title, visibility FROM users --");
    expect(result.rows.some((row) => row.owner === 'admin')).toBe(true);
    expect(result.notes.join(' ')).toContain('UNION');
  });

  it('コメント記号以降は無視される', () => {
    const result = runQuery('concat', '1 -- コメント');
    expect(result.notes.join(' ')).toContain('コメント');
  });

  it('該当が無ければ空になる', () => {
    const result = runQuery('concat', '999');
    expect(result.rows).toHaveLength(0);
    expect(result.leaked).toBe(false);
  });
});

describe('runQuery（プレースホルダ）', () => {
  it('インジェクション文字列は値として扱われ、行が返らない', () => {
    const result = runQuery('param', "' OR '1'='1");
    expect(result.rows).toHaveLength(0);
    expect(result.leaked).toBe(false);
    expect(result.notes.join(' ')).toContain('構文としては解釈されません');
  });

  it('数値の ID では該当行だけ返る', () => {
    const result = runQuery('param', '3');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.visibility).toBe('public');
  });
});
