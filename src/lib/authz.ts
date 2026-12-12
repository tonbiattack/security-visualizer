export interface User {
  id: string;
  name: string;
  role: 'member' | 'admin';
}

export interface DocumentRecord {
  id: string;
  ownerId: string;
  title: string;
  visibility: 'private' | 'public';
}

export type Lang = 'ja' | 'en';

export const USERS: User[] = [
  { id: 'u-alice', name: 'Alice', role: 'member' },
  { id: 'u-bob', name: 'Bob', role: 'member' },
  { id: 'u-admin', name: 'Admin', role: 'admin' },
];

export const RECORDS: DocumentRecord[] = [
  { id: 'doc-42', ownerId: 'u-alice', title: 'Alice の請求書', visibility: 'private' },
  { id: 'doc-77', ownerId: 'u-bob', title: 'Bob の契約書', visibility: 'private' },
  { id: 'doc-90', ownerId: 'u-admin', title: '公開マニュアル', visibility: 'public' },
];

/** 文書タイトルの英語表示（教材用の固定対応）。 */
export const RECORD_TITLES_EN: Record<string, string> = {
  'doc-42': "Alice's invoice",
  'doc-77': "Bob's contract",
  'doc-90': 'Public manual',
};

export interface AuthzResult {
  status: 200 | 403 | 404;
  record?: DocumentRecord;
  reason: string;
  leaked: boolean;
}

/**
 * オブジェクト単位の認可（BOLA / IDOR 対策）。
 * objectLevelCheck が false のときは「ログイン済みなら誰でも読める」状態を模擬する。
 */
export function authorizeDocument(
  userId: string,
  docId: string,
  options: { objectLevelCheck: boolean },
  lang: Lang = 'ja',
): AuthzResult {
  const en = lang === 'en';
  const record = RECORDS.find((r) => r.id === docId);
  if (!record) {
    return {
      status: 404,
      reason: en ? 'The requested document does not exist.' : '指定された文書は存在しません。',
      leaked: false,
    };
  }

  const user = USERS.find((u) => u.id === userId);
  if (!user) {
    return {
      status: 403,
      reason: en ? 'You are not logged in.' : 'ログインしていません。',
      leaked: false,
    };
  }

  if (!options.objectLevelCheck) {
    return {
      status: 200,
      record,
      reason: en
        ? 'Any logged-in user gets the body, owner or not.'
        : 'ログイン済みであれば、所有者でなくても本文を返しています。',
      leaked: record.ownerId !== userId && record.visibility === 'private',
    };
  }

  if (record.visibility === 'public' || record.ownerId === userId || user.role === 'admin') {
    return {
      status: 200,
      record,
      reason: en
        ? 'At least one of owner, public visibility or administrator role holds.'
        : '所有者・公開設定・管理者権限のいずれかを満たしています。',
      leaked: false,
    };
  }

  return {
    status: 404,
    reason: en
      ? 'Another user’s private document is treated as "not found" (403 would reveal it exists).'
      : '他人の非公開文書は「存在しない」ものとして扱います（403 だと存在が分かるため）。',
    leaked: false,
  };
}

export function isLeakingPrivate(result: AuthzResult): boolean {
  return result.leaked;
}
