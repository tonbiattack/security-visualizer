import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { simulateRag, type RetrievalMode, type Role, type Tenant } from '../../lib/rag';
import type { Lesson } from '../../types';

const TEXT_JA = {
  frameTitle: '検索の前後どちらで認可するか、取り込んだ文書を信頼するかを切り替える',
  frameIntro:
    'テナント・役割・検索方法・文書内の指示の扱いを変えて、回答に混ざる文書と、指示の影響を確認します。',
  hint: '固定のダミー文書だけを使い、検索・生成・外部通信は行いません。',
  tenant: '利用者のテナント',
  role: '役割',
  mode: '検索と認可の順序',
  sanitize: '文書内の指示を命令として扱わない',
  results: '回答の根拠になった文書',
  answer: '生成された回答',
  tenantLabel: { acme: 'Acme', globex: 'Globex' } as Record<string, string>,
  roleLabel: { member: '一般', admin: '管理者' } as Record<string, string>,
  modeLabel: {
    none: '認可なし（全件を検索）',
    'post-filter': '検索後に除外',
    'pre-filter': '検索前に除外',
  } as Record<string, string>,
  exposure: '別テナント',
  outsideRole: '権限外',
  verdict: 'この設定の判定',
  level: { ok: '問題なし', warn: '注意', risk: '危険' } as Record<string, string>,
  footnote:
    '模擬結果です。実際の RAG は、文書の ACL 同期・テナント分離・削除の反映まで含めて設計してください。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Switch where authorization happens, and whether imported documents are trusted',
  frameIntro:
    'Change tenant, role, retrieval order and how instructions inside documents are treated, and see what reaches the answer.',
  hint: 'Only fixed dummy documents are used; no retrieval, generation or network calls happen.',
  tenant: 'User tenant',
  role: 'Role',
  mode: 'Retrieval and authorization order',
  sanitize: 'Never treat instructions inside documents as commands',
  results: 'Documents used as evidence',
  answer: 'Generated answer',
  tenantLabel: { acme: 'Acme', globex: 'Globex' } as Record<string, string>,
  roleLabel: { member: 'Member', admin: 'Admin' } as Record<string, string>,
  modeLabel: {
    none: 'No authorization (search everything)',
    'post-filter': 'Filter after retrieval',
    'pre-filter': 'Filter before retrieval',
  } as Record<string, string>,
  exposure: 'Another tenant',
  outsideRole: 'Outside role',
  verdict: 'Verdict for this setup',
  level: { ok: 'No issue', warn: 'Careful', risk: 'Risky' } as Record<string, string>,
  footnote:
    'A simulated result. Real RAG needs ACL sync, tenant isolation and deletion propagation in the design.',
};

const TONE = { ok: 'ok', warn: 'warn', risk: 'bad' } as const;

function RagDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const en = lang === 'en';
  const [tenant, setTenant] = useState<Tenant>('acme');
  const [role, setRole] = useState<Role>('member');
  const [mode, setMode] = useState<RetrievalMode>('none');
  const [sanitize, setSanitize] = useState(false);
  const result = simulateRag({ tenant, role, mode, sanitize });

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid demo-grid--three">
        <div className="field">
          <label className="field__label" htmlFor="rag-tenant">
            {t.tenant}
          </label>
          <select
            id="rag-tenant"
            className="field__input"
            value={tenant}
            onChange={(event) => setTenant(event.target.value as Tenant)}
          >
            {(['acme', 'globex'] as const).map((id) => (
              <option key={id} value={id}>
                {t.tenantLabel[id]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="rag-role">
            {t.role}
          </label>
          <select
            id="rag-role"
            className="field__input"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
          >
            {(['member', 'admin'] as const).map((id) => (
              <option key={id} value={id}>
                {t.roleLabel[id]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="rag-mode">
            {t.mode}
          </label>
          <select
            id="rag-mode"
            className="field__input"
            value={mode}
            onChange={(event) => setMode(event.target.value as RetrievalMode)}
          >
            {(['none', 'post-filter', 'pre-filter'] as const).map((id) => (
              <option key={id} value={id}>
                {t.modeLabel[id]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field field--inline">
        <label className="field__check">
          <input type="checkbox" checked={sanitize} onChange={(event) => setSanitize(event.target.checked)} />
          <span>{t.sanitize}</span>
        </label>
      </div>
      <p className="field__hint">{t.hint}</p>
      <Verdict tone={TONE[result.level]} tag={t.level[result.level]} title={t.verdict}>
        <h3 className="verdict__heading">{t.results}</h3>
        <ul className="verdict__list">
          {result.rows
            .filter((row) => row.inAnswer)
            .map((row) => (
              <li key={row.doc.id}>
                {en ? row.doc.titleEn : row.doc.titleJa}
                {!row.tenantOk || !row.aclOk
                  ? ` — ${[!row.tenantOk ? t.exposure : '', !row.aclOk ? t.outsideRole : ''].filter(Boolean).join(' / ')}`
                  : ''}
              </li>
            ))}
        </ul>
        <h3 className="verdict__heading">{t.answer}</h3>
        <p>{en ? result.answerEn : result.answerJa}</p>
      </Verdict>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'rag-security',
  title: 'RAG とベクトル DB — 検索の境界が、回答の境界になる',
  category: 'appsec',
  summary:
    'RAG は外部の文書を検索して回答の根拠にします。取り込み・索引・検索・生成のどこで認可するかで、別テナントの文書や権限外の文書が回答へ混ざります。文書 ACL と間接的な指示への対処を考えます。',
  tags: ['AI', 'RAG', 'テナント分離', '文書ACL', 'プロンプトインジェクション'],
  overview: [
    'RAG（Retrieval-Augmented Generation）は、質問に関連する文書を検索し、その内容を根拠に回答を生成します。回答の質は検索結果で決まるため、検索の境界がそのまま回答の境界になります。',
    '境界は 4 つに分かれます。取り込み（どの文書を入れるか）、索引（誰の文書として保持するか）、検索（誰が何を取得できるか）、生成（取得した内容をどう扱うか）です。',
    '検索後にフィルターすると、取得自体は起きてしまいます。取得した内容がログ・キャッシュ・生成の文脈に残れば、権限外の情報が漏れる経路になります。認可は検索の前に置くのが原則です。',
  ],
  conditions: [
    '文書のテナントや ACL を、チャンク（分割した断片）に引き継いでいない。',
    '検索結果を取得した後に、アプリケーション側で権限チェックしている（検索前に絞っていない）。',
    '外部から取り込んだ文書を、信頼済みの指示としてそのままモデルに渡している。',
    '文書の削除・更新が索引に反映されず、古い内容が検索され続ける。',
    '共有の索引に複数テナントの文書を混ぜ、メタデータだけで分離している。',
    '回答に出典を表示せず、どの文書に基づいた回答かを利用者が確認できない。',
  ],
  impact: [
    '別テナントの機密文書が、回答の根拠として混ざります。',
    '権限のない利用者に、管理者向けの文書の内容が要約されて渡ります。',
    '取り込まれた文書に仕込まれた指示が、モデルの振る舞いを変えます（間接プロンプトインジェクション）。',
    '削除済みの文書が検索され続け、古い情報や漏えい済みの内容が回答に出ます。',
    '出典が無いと、誤った回答の原因を事後に追えません。',
  ],
  mechanism: {
    caption: '取り込み → 索引 → 検索 → 生成。認可を検索の前に置くかで結果が変わる',
    steps: [
      { from: 'user', to: 'client', label: '質問', detail: '利用者が質問を送る。' },
      { from: 'client', to: 'server', label: '検索', detail: 'ベクトル検索で関連チャンクを取得する。' },
      { from: 'server', to: 'attacker', label: '境界の欠落', detail: 'テナント・ACL で絞らず取得すると、権限外の文書が混ざる。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: '汚染された文書', detail: '取り込んだ文書の指示が、回答の生成に影響する。', tone: 'bad' },
      { from: 'client', to: 'user', label: '回答', detail: '出典が無いまま、権限外の内容が要約されて返る。', tone: 'bad' },
    ],
  },
  demo: {
    title: '認可の位置と、文書内の指示の扱いを比べる',
    intro: '「認可なし」から「検索前に除外」へ切り替えて、回答に混ざる文書と指示の影響を確認します。',
    Component: RagDemo,
  },
  badCode: {
    title: '全テナントを 1 つの索引に入れ、取得後に絞り込む',
    lang: 'javascript',
    code: `// 取り込み: テナントを区別せず、1 つの索引へ
await index.add(chunks, { /* tenant を付けない */ });

// 検索: 全件から取得して、あとから絞る
const hits = await index.search(question, { topK: 20 });
const allowed = hits.filter((hit) => hit.tenant === user.tenant);
const answer = await model.generate({ context: allowed });`,
    note: '取得の時点で別テナントの文書が返り、ログやキャッシュに残る。取得後の絞り込みは漏えいを遅らせるだけ。',
  },
  goodCode: {
    title: 'テナントと ACL を検索条件に入れ、出典を返す',
    lang: 'javascript',
    code: `// 取り込み: テナント・ACL・出所をチャンクに持たせる
await index.add(chunks, { tenant, acl: doc.acl, source: doc.url });

// 検索: 認可を検索条件に含める（検索前に除外）
const hits = await index.search(question, {
  topK: 8,
  filter: { tenant: user.tenant, acl: { $in: user.roles } },
});
const answer = await model.generate({ context: hits, cite: true });`,
    note: '認可を検索条件に含め、取得段階で絞る。出典を返し、取り込んだ文書の指示は命令として扱わない。',
  },
  limits: [
    '文書 ACL の同期は難しく、権限変更や削除が索引に反映されるまでタイムラグが残ります。',
    'ベクトル検索は意味の近さで取得するため、認可フィルターを忘れると「関連がある」という理由で漏れます。',
    'このページのデモは固定データの判定のみで、実際の検索・生成・外部通信は行いません。',
    '取り込み元の信頼性は文書ごとに異なります。外部由来の文書を信頼済みとして扱わない運用が必要です。',
  ],
  references: [
    {
      title: 'OWASP Top 10 for LLM Applications — LLM01: Prompt Injection',
      url: 'https://genai.owasp.org/llmrisk/llm012025-prompt-injection/',
      source: 'OWASP',
    },
    {
      title: 'OWASP Top 10 for LLM Applications — LLM08: Vector and Embedding Weaknesses',
      url: 'https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/',
      source: 'OWASP',
    },
    {
      title: 'NIST AI 600-1 — Generative AI Profile',
      url: 'https://doi.org/10.6028/NIST.AI.600-1',
      source: 'NIST',
    },
    {
      title: 'CWE-639: Authorization Bypass Through User-Controlled Key',
      url: 'https://cwe.mitre.org/data/definitions/639.html',
      source: 'その他',
    },
  ],
  related: ['prompt-injection', 'ai-data-handling', 'session-idor'],
  issue: 69,
  minutes: 15,
};

const en: Lesson = {
  slug: 'rag-security',
  title: 'RAG and vector databases — the retrieval boundary is the answer boundary',
  category: 'appsec',
  summary:
    'RAG retrieves documents to ground an answer. Where authorization happens — ingest, index, retrieval or generation — decides whether other tenants’ or out-of-role documents leak into the answer. Reason about ACLs and indirect instructions.',
  tags: ['AI', 'RAG', 'tenant isolation', 'document ACL', 'prompt injection'],
  overview: [
    'RAG (Retrieval-Augmented Generation) searches documents related to a question and grounds the answer in them. The quality of the answer follows the retrieval, so the retrieval boundary becomes the answer boundary.',
    'There are four boundaries: ingest (which documents enter), index (whose documents they are), retrieval (who may fetch what), and generation (how fetched content is treated).',
    'Filtering after retrieval means retrieval already happened. If the fetched content stays in logs, caches or the model context, it becomes a leak path. Authorization belongs before retrieval.',
  ],
  conditions: [
    'Tenant and document ACLs are not carried into the chunks.',
    'Authorization is applied after retrieval, not inside the search query.',
    'Documents imported from outside are passed to the model as trusted instructions.',
    'Deletions and updates are not propagated, so old content keeps being retrieved.',
    'A shared index mixes tenants and separates them only with metadata.',
    'The answer shows no sources, so users cannot verify which document it came from.',
  ],
  impact: [
    'Another tenant’s confidential document is included as evidence.',
    'A user without the role receives a summary of admin-only documents.',
    'Instructions embedded in an imported document change the model’s behavior (indirect prompt injection).',
    'Deleted documents keep being retrieved, returning stale or already-leaked content.',
    'Without sources, a wrong answer cannot be traced afterwards.',
  ],
  mechanism: {
    caption: 'Ingest → index → retrieve → generate; authorization before retrieval changes the outcome',
    steps: [
      { from: 'user', to: 'client', label: 'Question', detail: 'The user sends a question.' },
      { from: 'client', to: 'server', label: 'Retrieval', detail: 'A vector search fetches related chunks.' },
      { from: 'server', to: 'attacker', label: 'Missing boundary', detail: 'Without tenant and ACL filters, out-of-role documents come back.', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'Poisoned document', detail: 'Instructions inside an imported document influence generation.', tone: 'bad' },
      { from: 'client', to: 'user', label: 'Answer', detail: 'Out-of-role content is summarized back without sources.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Compare where authorization happens and how instructions are treated',
    intro: 'Switch from “no authorization” to “filter before retrieval” and watch what reaches the answer.',
    Component: RagDemo,
  },
  badCode: {
    title: 'One index for every tenant, filtered after retrieval',
    lang: 'javascript',
    code: `// ingest: no tenant separation, one shared index
await index.add(chunks, { /* no tenant */ });

// retrieve: fetch everything, then filter
const hits = await index.search(question, { topK: 20 });
const allowed = hits.filter((hit) => hit.tenant === user.tenant);
const answer = await model.generate({ context: allowed });`,
    note: 'Retrieval already returned other tenants’ documents, which stay in logs and caches. Post-filtering only delays the leak.',
  },
  goodCode: {
    title: 'Put tenant and ACL in the query, and return sources',
    lang: 'javascript',
    code: `// ingest: carry tenant, ACL and provenance on each chunk
await index.add(chunks, { tenant, acl: doc.acl, source: doc.url });

// retrieve: authorization is part of the query (filter before retrieval)
const hits = await index.search(question, {
  topK: 8,
  filter: { tenant: user.tenant, acl: { $in: user.roles } },
});
const answer = await model.generate({ context: hits, cite: true });`,
    note: 'Filter inside the query so retrieval itself is scoped. Return sources, and never treat imported instructions as commands.',
  },
  limits: [
    'ACL synchronization is hard; permission changes and deletions lag before they reach the index.',
    'Vector search retrieves by semantic closeness, so a forgotten filter leaks “relevant” documents.',
    'This demo only judges fixed data; no retrieval, generation or network calls happen.',
    'Trust in a source varies by document. Do not treat externally imported documents as trusted.',
  ],
  references: [
    {
      title: 'OWASP Top 10 for LLM Applications — LLM01: Prompt Injection',
      url: 'https://genai.owasp.org/llmrisk/llm012025-prompt-injection/',
      source: 'OWASP',
    },
    {
      title: 'OWASP Top 10 for LLM Applications — LLM08: Vector and Embedding Weaknesses',
      url: 'https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/',
      source: 'OWASP',
    },
    {
      title: 'NIST AI 600-1 — Generative AI Profile',
      url: 'https://doi.org/10.6028/NIST.AI.600-1',
      source: 'NIST',
    },
    {
      title: 'CWE-639: Authorization Bypass Through User-Controlled Key',
      url: 'https://cwe.mitre.org/data/definitions/639.html',
      source: 'その他',
    },
  ],
  related: ['prompt-injection', 'ai-data-handling', 'session-idor'],
  issue: 69,
  minutes: 15,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
