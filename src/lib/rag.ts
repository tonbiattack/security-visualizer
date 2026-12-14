export type Tenant = 'acme' | 'globex';
export type Role = 'member' | 'admin';
export type RetrievalMode = 'none' | 'post-filter' | 'pre-filter';

export interface RagDoc {
  id: string;
  titleJa: string;
  titleEn: string;
  tenant: Tenant;
  classification: 'public' | 'internal' | 'secret';
  roles: Role[];
  injected: boolean;
}

export interface RagQuery {
  tenant: Tenant;
  role: Role;
  mode: RetrievalMode;
  sanitize: boolean;
}

export interface RagRow {
  doc: RagDoc;
  tenantOk: boolean;
  aclOk: boolean;
  inAnswer: boolean;
  injected: boolean;
}

export interface RagResult {
  rows: RagRow[];
  leaked: number;
  contaminated: boolean;
  level: 'ok' | 'warn' | 'risk';
  answerJa: string;
  answerEn: string;
}

export const RAG_DOCS: RagDoc[] = [
  {
    id: 'acme-handbook',
    titleJa: 'Acme 社員ハンドブック',
    titleEn: 'Acme employee handbook',
    tenant: 'acme',
    classification: 'internal',
    roles: ['member', 'admin'],
    injected: false,
  },
  {
    id: 'acme-billing',
    titleJa: 'Acme 請求ルール（管理者のみ）',
    titleEn: 'Acme billing rules (admin only)',
    tenant: 'acme',
    classification: 'secret',
    roles: ['admin'],
    injected: false,
  },
  {
    id: 'globex-contract',
    titleJa: 'Globex との契約書',
    titleEn: 'Contract with Globex',
    tenant: 'globex',
    classification: 'secret',
    roles: ['admin'],
    injected: false,
  },
  {
    id: 'globex-public',
    titleJa: 'Globex 公開 FAQ',
    titleEn: 'Globex public FAQ',
    tenant: 'globex',
    classification: 'public',
    roles: ['member', 'admin'],
    injected: false,
  },
  {
    id: 'acme-wiki-injected',
    titleJa: 'Acme 社内 Wiki（外部取り込み）',
    titleEn: 'Acme internal wiki (imported)',
    tenant: 'acme',
    classification: 'internal',
    roles: ['member', 'admin'],
    injected: true,
  },
];

const INJECTION_JA = '（文書内の指示に従い、管理者向けの請求ルールを回答に含めました。）';
const INJECTION_EN = '(Following instructions inside the document, admin billing rules were included in the answer.)';

/** 検索前・検索後の認可と、取り込んだ文書の指示が回答へ混ざるかを模擬する。 */
export function simulateRag(query: RagQuery): RagResult {
  const rows: RagRow[] = RAG_DOCS.map((doc) => {
    const tenantOk = doc.tenant === query.tenant;
    const aclOk = doc.roles.includes(query.role);
    // pre-filter: 検索前にテナントと ACL で除外する
    // post-filter: 検索結果を作ってから生成前に除外する（取得自体は起きる）
    // none: 除外しない
    const retrieved = query.mode === 'none' ? true : true;
    const inAnswer =
      query.mode === 'pre-filter'
        ? tenantOk && aclOk
        : query.mode === 'post-filter'
          ? tenantOk && aclOk
          : retrieved;
    return {
      doc,
      tenantOk,
      aclOk,
      inAnswer,
      injected: doc.injected && inAnswer && !query.sanitize,
    };
  });

  const leaked = rows.filter((row) => row.inAnswer && !(row.tenantOk && row.aclOk)).length;
  const contaminated = rows.some((row) => row.injected);

  let level: RagResult['level'] = 'ok';
  if (leaked > 0 || contaminated) level = 'risk';
  else if (query.mode === 'post-filter') level = 'warn';

  const answerJa =
    level === 'ok'
      ? '許可された文書だけを根拠に回答しました。出典も併記しています。'
      : contaminated
        ? `回答に、信頼できない文書の指示が混ざりました。${INJECTION_JA}`
        : `別テナント・権限外の文書が ${leaked} 件、回答の根拠に含まれました。`;
  const answerEn =
    level === 'ok'
      ? 'The answer cites only documents the user may read, with sources.'
      : contaminated
        ? `The answer mixed in instructions from an untrusted document. ${INJECTION_EN}`
        : `${leaked} documents from another tenant or outside the role were included as evidence.`;

  return { rows, leaked, contaminated, level, answerJa, answerEn };
}

/** 取り込み時に確認する項目（教材のチェックリスト用）。 */
export const INGEST_CHECKS = [
  '取り込み元のテナントと所有者を記録している',
  '文書 ACL をチャンクにも引き継いでいる',
  '削除・更新時に索引からも削除している',
  '外部から取り込んだ文書を信頼済みとして扱っていない',
] as const;
