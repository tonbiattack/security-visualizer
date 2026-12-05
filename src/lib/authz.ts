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
): AuthzResult {
  const record = RECORDS.find((r) => r.id === docId);
  if (!record) {
    return { status: 404, reason: '指定された文書は存在しません。', leaked: false };
  }

  const user = USERS.find((u) => u.id === userId);
  if (!user) {
    return { status: 403, reason: 'ログインしていません。', leaked: false };
  }

  if (!options.objectLevelCheck) {
    return {
      status: 200,
      record,
      reason: 'ログイン済みであれば、所有者でなくても本文を返しています。',
      leaked: record.ownerId !== userId && record.visibility === 'private',
    };
  }

  if (record.visibility === 'public' || record.ownerId === userId || user.role === 'admin') {
    return { status: 200, record, reason: '所有者・公開設定・管理者権限のいずれかを満たしています。', leaked: false };
  }

  return {
    status: 404,
    reason: '他人の非公開文書は「存在しない」ものとして扱います（403 だと存在が分かるため）。',
    leaked: false,
  };
}

export function isLeakingPrivate(result: AuthzResult): boolean {
  return result.leaked;
}
