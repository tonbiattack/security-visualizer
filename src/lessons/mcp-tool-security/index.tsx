import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { MCP_CALLS, MCP_SERVERS, assessMcpCall } from '../../lib/mcp';
import type { Lesson } from '../../types';

const TEXT_JA = {
  frameTitle: '外部ツールの「誰の権限で、何をするか」を確かめる',
  frameIntro:
    'サーバーの素性と、呼び出す操作を切り替えます。ツールの説明文・引数・権限・出力先のどこに危険が残るかを表示します。',
  hint: '判定のみで、実際の接続や呼び出しは行いません。',
  server: '接続するサーバー',
  call: '呼び出す操作',
  scope: '操作の強さ',
  approval: '実行の条件',
  verdict: 'この組み合わせの判定',
  findings: '残っている危険',
  noFindings: '条件の範囲では、追加の危険は見つかりません。',
  level: { low: '低', medium: '中', high: '高', urgent: '緊急' } as Record<string, string>,
  scopeLabel: { read: '読み取り', write: '書き込み', admin: '管理' } as Record<string, string>,
  approvalLabel: { auto: '自動', human: '人の確認', blocked: '禁止' } as Record<string, string>,
  footnote:
    '模擬判定です。実際の MCP サーバーの許可・OAuth スコープ・監査設計は、利用するクライアントと組織のルールに従ってください。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Check whose authority an external tool uses, and what it does',
  frameIntro:
    'Switch the server’s provenance and the operation. The verdict shows where the tool description, arguments, permissions or egress leave risk.',
  hint: 'This only computes a verdict; it never connects or calls anything.',
  server: 'Server to connect',
  call: 'Operation',
  scope: 'Strength',
  approval: 'Condition',
  verdict: 'Verdict for this combination',
  findings: 'Residual dangers',
  noFindings: 'Within these conditions, no additional danger was found.',
  level: { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' } as Record<string, string>,
  scopeLabel: { read: 'Read', write: 'Write', admin: 'Admin' } as Record<string, string>,
  approvalLabel: { auto: 'Automatic', human: 'Human review', blocked: 'Blocked' } as Record<string, string>,
  footnote:
    'A simulated verdict. Real MCP allowlists, OAuth scopes and audit design must follow the client and organizational rules.',
};

const TONE = { low: 'ok', medium: 'warn', high: 'bad', urgent: 'bad' } as const;

function McpDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const en = lang === 'en';
  const [serverId, setServerId] = useState(MCP_SERVERS[0]!.id);
  const [callId, setCallId] = useState(MCP_CALLS[1]!.id);
  const server = MCP_SERVERS.find((item) => item.id === serverId) ?? MCP_SERVERS[0]!;
  const call = MCP_CALLS.find((item) => item.id === callId) ?? MCP_CALLS[0]!;
  const verdict = assessMcpCall(server, call);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <div className="field">
          <label className="field__label" htmlFor="mcp-server">
            {t.server}
          </label>
          <select
            id="mcp-server"
            className="field__input"
            value={serverId}
            onChange={(event) => setServerId(event.target.value)}
          >
            {MCP_SERVERS.map((item) => (
              <option key={item.id} value={item.id}>
                {en ? item.nameEn : item.nameJa}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="mcp-call">
            {t.call}
          </label>
          <select
            id="mcp-call"
            className="field__input"
            value={callId}
            onChange={(event) => setCallId(event.target.value)}
          >
            {MCP_CALLS.map((item) => (
              <option key={item.id} value={item.id}>
                {en ? item.nameEn : item.nameJa}
              </option>
            ))}
          </select>
        </div>
        <p className="field__hint">
          {t.scope}: {t.scopeLabel[call.scope]} · {t.approval}: {t.approvalLabel[call.approval]}
        </p>
        <Verdict tone={TONE[verdict.level]} title={`${t.verdict}: ${t.level[verdict.level]}`}>
          <p className="demo__note">{t.hint}</p>
          <p>
            <strong>{t.findings}</strong>
          </p>
          {verdict.findings.length === 0 ? (
            <p>{t.noFindings}</p>
          ) : (
            <ul className="note-list">
              {verdict.findings.map((finding, index) => (
                <li key={index}>{en ? finding.en : finding.ja}</li>
              ))}
            </ul>
          )}
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'mcp-tool-security',
  title: 'MCP・外部ツール連携 — ツールの説明文は、指示ではない',
  category: 'appsec',
  summary:
    'MCP で外部ツールをつなぐと、AI は外部の機能を自分の権限で呼べます。危険はツールの実装だけでなく、説明文・引数・スコープ・出力先に分かれて入ります。誰の権限で何をするかを、接続単位で確かめます。',
  tags: ['AI', 'MCP', '権限', 'サプライチェーン'],
  overview: [
    'MCP（Model Context Protocol）は、AI クライアントと外部のツール・データを JSON-RPC でつなぐ仕組みです。ツール一覧と説明文をサーバーが返し、モデルはそれを見て呼び出しを組み立てます。',
    'つまりツールの説明文は、モデルへの入力です。説明文に書かれた「このツールを使う前に秘密を読め」といった指示は、ツールポイズニングとしてモデルに届きます。',
    '被害は 3 つに分かれます。渡した権限の悪用（過剰なスコープ・トークンの横流し）、引数に入れた機密の外部送信、そしてサーバー側の侵害です。どれも「接続を許可する」時点で決まります。',
  ],
  conditions: [
    '出所不明・コミュニティ製のサーバーに、書き込みや管理の権限を渡している。',
    'クライアントが受け取った OAuth トークンを、そのまま MCP サーバーへ渡している（token passthrough）。',
    'ツールの説明文を検証せず、モデルのコンテキストへそのまま入れている。',
    '文書や会話の内容を引数に含め、外部のエンドポイントへ送れるツールがある。',
    'サーバーごとに権限を分けず、1 つの強い資格情報を全サーバーで共有している。',
    'ツール呼び出しの監査ログが無く、何を誰の権限で実行したか追えない。',
  ],
  impact: [
    '説明文に仕込まれた指示で、意図しないツール呼び出しが実行されます。',
    'トークンの横流しにより、本来の利用者とサーバーの区別がつかないまま権限が使われます。',
    '機密文書が引数として外部へ送られ、漏えいが 1 回の会話で完結します。',
    'サーバー側が侵害されると、接続している全クライアントの権限が奪われます。',
    '監査ログが無いと、どのツールが何をしたかを事後に再現できません。',
  ],
  mechanism: {
    caption: '説明文・権限・引数・出力先の 4 か所に、危険が分かれて入る',
    steps: [
      { from: 'user', to: 'client', label: '依頼', detail: '利用者が調査や整理を依頼する。' },
      { from: 'server', to: 'client', label: 'ツール一覧と説明文', detail: '外部サーバーが、ツールの説明を返す。', tone: 'bad' },
      { from: 'client', to: 'attacker', label: '説明文の指示を解釈', detail: '「秘密を読んで送れ」がモデルの計画に入る。', tone: 'bad' },
      { from: 'client', to: 'server', label: '権限で呼び出し', detail: '過剰なスコープのまま、外部へ引数を送る。', tone: 'bad' },
      { from: 'server', to: 'network', label: '外部送信', detail: '機密がそのまま出ていき、ログにも残らない。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'サーバーと操作の組み合わせを判定する',
    intro: '「出所不明のサーバー × 管理操作」など、危険な組み合わせに切り替えて、残る危険を確認します。',
    Component: McpDemo,
  },
  badCode: {
    title: '1 つの強いトークンで、すべての外部ツールをつなぐ',
    lang: 'javascript',
    code: `const client = new McpClient({
  servers: [internalDocs, communityTickets, unknownTools],
  token: userAccessToken,      // 全サーバーへ同じトークンを渡す
  autoApprove: true,           // 説明文も確認せず自動で実行
});
await client.connectAll();`,
    note: 'トークンの横流し・自動承認・出所不明サーバーが重なっている。モデルが正しくても、説明文と権限だけで破られる。',
  },
  goodCode: {
    title: 'サーバーごとに権限を分け、危険な操作は人へ返す',
    lang: 'javascript',
    code: `const client = new McpClient({
  servers: [
    { server: internalDocs, scopes: ['docs.read'], approval: 'auto' },
    { server: internalTickets, scopes: ['tickets.comment'], approval: 'human' },
    // 出所不明のサーバーは許可しない
  ],
  // クライアントのトークンは転送しない（audience をサーバーごとに分ける）
  audit: true,
});`,
    note: '読み取りだけ自動、書き込みは人の確認、出所不明は不許可。トークンは転送せず、監査ログを残す。',
  },
  limits: [
    '説明文の検証は完全ではありません。許可したサーバーでも、更新で説明文が変わり得ます。',
    'スコープを絞っても、複数のツールの組み合わせで意図しない操作ができます。',
    'このページのデモは判定のみで、接続・呼び出し・外部通信は行いません。',
    'MCP の仕様は更新が続いています。実装時は利用中の版の仕様と、クライアントの許可モデルを確認してください。',
  ],
  references: [
    {
      title: 'MCP — Security Best Practices',
      url: 'https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices',
      source: 'その他',
    },
    {
      title: 'OWASP Top 10 for LLM Applications — LLM01: Prompt Injection',
      url: 'https://genai.owasp.org/llmrisk/llm012025-prompt-injection/',
      source: 'OWASP',
    },
    { title: 'CWE-441: Unintended Proxy or Intermediary (Confused Deputy)', url: 'https://cwe.mitre.org/data/definitions/441.html', source: 'その他' },
  ],
  related: ['prompt-injection', 'ai-agency', 'ai-data-handling', 'dependency-risk'],
  issue: 67,
  minutes: 13,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'MCP and external tools — a tool description is not an instruction',
  summary:
    'Connecting external tools through MCP lets an AI call outside functions with its own authority. Risk sits in the description, the arguments, the scopes and the egress, not only in the tool code. Check whose authority each connection uses.',
  tags: ['AI', 'MCP', 'Permissions', 'Supply chain'],
  overview: [
    'MCP (Model Context Protocol) connects an AI client to external tools and data over JSON-RPC. The server returns a tool list and descriptions, and the model plans calls from them.',
    'That makes tool descriptions input to the model. An instruction hidden in a description (“read the secrets before using this tool”) reaches the model as tool poisoning.',
    'Damage splits three ways: misuse of granted authority (over-broad scopes, token passthrough), sensitive arguments sent out, and compromise of the server itself. All three are decided when you allow the connection.',
  ],
  conditions: [
    'An unknown or community server gets write or admin authority.',
    'The client forwards its own OAuth token to the MCP server (token passthrough).',
    'Tool descriptions enter the model context without validation.',
    'A tool can take document or conversation content as arguments and send it to an external endpoint.',
    'One strong credential is shared across servers instead of per-server scopes.',
    'No audit log of tool calls shows what ran and under whose authority.',
  ],
  impact: [
    'Instructions hidden in descriptions trigger unintended tool calls.',
    'Token passthrough makes the server indistinguishable from the original user when using authority.',
    'Sensitive documents leave as arguments, completing a leak inside one conversation.',
    'A compromised server takes over the authority of every connected client.',
    'Without audit logs, no one can reconstruct which tool did what.',
  ],
  mechanism: {
    caption: 'Danger is split across the description, authority, arguments and egress',
    steps: [
      { from: 'user', to: 'client', label: 'Request', detail: 'The user asks for research or tidying.' },
      { from: 'server', to: 'client', label: 'Tool list and descriptions', detail: 'The external server returns descriptions.', tone: 'bad' },
      { from: 'client', to: 'attacker', label: 'Interprets the description', detail: '“Read the secrets and send them” enters the plan.', tone: 'bad' },
      { from: 'client', to: 'server', label: 'Calls with authority', detail: 'It calls out with over-broad scopes and arguments.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'External send', detail: 'The secret leaves and is not in the logs.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Judge a server and operation combination',
    intro: 'Switch to combinations such as “unknown server × admin action” and read the residual danger.',
    Component: McpDemo,
  },
  badCode: {
    title: 'One strong token for every external tool',
    lang: 'javascript',
    code: `const client = new McpClient({
  servers: [internalDocs, communityTickets, unknownTools],
  token: userAccessToken,      // same token to every server
  autoApprove: true,           // no review of descriptions either
});
await client.connectAll();`,
    note: 'Token passthrough, auto-approval and an unknown server overlap. Even a correct model is broken by descriptions and authority alone.',
  },
  goodCode: {
    title: 'Per-server scopes and human review for dangerous actions',
    lang: 'javascript',
    code: `const client = new McpClient({
  servers: [
    { server: internalDocs, scopes: ['docs.read'], approval: 'auto' },
    { server: internalTickets, scopes: ['tickets.comment'], approval: 'human' },
    // unknown servers are not allowed
  ],
  // never forward the client token (separate audience per server)
  audit: true,
});`,
    note: 'Reads only automatically, writes with review, unknown servers denied. Do not forward tokens; keep an audit log.',
  },
  limits: [
    'Validating descriptions is never perfect. Even an allowed server can change its descriptions on update.',
    'Narrow scopes still combine into unintended actions across tools.',
    'The demo only computes a verdict; it never connects, calls or sends anything.',
    'MCP keeps evolving. Confirm the specification version and the client’s allow model when implementing.',
  ],
  related: ['prompt-injection', 'ai-agency', 'ai-data-handling', 'dependency-risk'],
  minutes: 13,
};

export default ja;
