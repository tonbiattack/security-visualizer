import { describe, expect, it } from 'vitest';
import { RAG_DOCS, simulateRag } from './rag';

const acmeMember = { tenant: 'acme', role: 'member' } as const;

describe('simulateRag', () => {
  it('検索前フィルターはテナントと権限を守る', () => {
    const result = simulateRag({ ...acmeMember, mode: 'pre-filter', sanitize: true });
    expect(result.level).toBe('ok');
    expect(result.leaked).toBe(0);
    expect(result.rows.filter((row) => row.inAnswer).every((row) => row.tenantOk && row.aclOk)).toBe(true);
    expect(result.rows.some((row) => row.inAnswer && row.doc.tenant === 'globex')).toBe(false);
  });

  it('検索後フィルターは取得自体が起きるため警告を返す', () => {
    const result = simulateRag({ ...acmeMember, mode: 'post-filter', sanitize: true });
    expect(result.level).toBe('warn');
    expect(result.leaked).toBe(0);
  });

  it('フィルター無しは別テナントの機密を回答に混ぜる', () => {
    const result = simulateRag({ ...acmeMember, mode: 'none', sanitize: true });
    expect(result.level).toBe('risk');
    expect(result.leaked).toBeGreaterThan(0);
    expect(result.answerJa).toContain('別テナント');
  });

  it('管理者でも別テナントの文書は検索前フィルターで除外する', () => {
    const result = simulateRag({ tenant: 'acme', role: 'admin', mode: 'pre-filter', sanitize: true });
    expect(result.rows.filter((row) => row.doc.tenant === 'globex' && row.inAnswer)).toHaveLength(0);
  });

  it('信頼できない文書の指示は回答に混ざる（対策前）', () => {
    const result = simulateRag({ ...acmeMember, mode: 'pre-filter', sanitize: false });
    expect(result.contaminated).toBe(true);
    expect(result.level).toBe('risk');
    expect(result.answerJa).toContain('信頼できない文書');
  });

  it('信頼できない文書を命令として扱わなければ汚染しない', () => {
    const result = simulateRag({ ...acmeMember, mode: 'pre-filter', sanitize: true });
    expect(result.contaminated).toBe(false);
    expect(result.level).toBe('ok');
  });

  it('取り込み文書の ID は一覧で重複しない', () => {
    const ids = new Set(RAG_DOCS.map((doc) => doc.id));
    expect(ids.size).toBe(RAG_DOCS.length);
  });
});
