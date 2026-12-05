import { describe, expect, it } from 'vitest';
import { RECORDS, USERS, authorizeDocument } from './authz';

const checked = { objectLevelCheck: true };
const unchecked = { objectLevelCheck: false };

describe('authorizeDocument', () => {
  it('所有者は自分の非公開文書を読める', () => {
    const result = authorizeDocument('u-alice', 'doc-42', checked);
    expect(result.status).toBe(200);
    expect(result.leaked).toBe(false);
  });

  it('認可チェックが無いと他人の非公開文書が漏れる（IDOR）', () => {
    const result = authorizeDocument('u-alice', 'doc-77', unchecked);
    expect(result.status).toBe(200);
    expect(result.leaked).toBe(true);
  });

  it('認可チェックがあれば他人の非公開文書は存在しない扱いになる', () => {
    const result = authorizeDocument('u-alice', 'doc-77', checked);
    expect(result.status).toBe(404);
    expect(result.record).toBeUndefined();
    expect(result.leaked).toBe(false);
  });

  it('公開文書は誰でも読める', () => {
    const result = authorizeDocument('u-bob', 'doc-90', checked);
    expect(result.status).toBe(200);
    expect(result.record?.visibility).toBe('public');
  });

  it('管理者は非公開文書も読める', () => {
    const result = authorizeDocument('u-admin', 'doc-77', checked);
    expect(result.status).toBe(200);
  });

  it('未ログインは 403 になる', () => {
    const result = authorizeDocument('u-unknown', 'doc-42', checked);
    expect(result.status).toBe(403);
  });

  it('存在しない文書は 404 になる', () => {
    const result = authorizeDocument('u-alice', 'doc-999', checked);
    expect(result.status).toBe(404);
  });

  it('教材データは 3 ユーザー・3 文書', () => {
    expect(USERS).toHaveLength(3);
    expect(RECORDS).toHaveLength(3);
  });
});
