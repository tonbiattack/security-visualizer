import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { SANDBOX_PROFILES, SANDBOX_TASKS, assessSandbox, sandboxCaveat } from '../../lib/agentSandbox';
import type { Lesson } from '../../types';

const TEXT_JA = {
  frameTitle: '実行環境と、やらせたいことを切り替える',
  frameIntro:
    'ファイル・ネットワーク・コマンド・秘密情報・実行ユーザーの条件を変えて、同じ要求のどこに危険が残るかを表示します。',
  hint: '判定のみで、実際のファイル操作・通信・コマンド実行は行いません。',
  profile: '実行環境',
  task: 'やらせたいこと',
  verdict: 'この組み合わせの判定',
  findings: '残っている危険',
  caveat: '隔離についての注意',
  level: { ok: '問題なし', info: '実行不可', warn: '注意', risk: '危険', urgent: '緊急' } as Record<string, string>,
  fsLabel: { readonly: '読み取り専用', workspace: '作業ディレクトリのみ', full: 'ホスト全体' } as Record<string, string>,
  netLabel: { none: '通信なし', allowlist: '許可先のみ', open: '任意の宛先' } as Record<string, string>,
  approvalLabel: { human: '人の承認', auto: '自動実行' } as Record<string, string>,
  secretLabel: { none: '秘密なし', injected: '環境変数で注入', mounted: 'ファイルとしてマウント' } as Record<string, string>,
  footnote:
    '模擬判定です。実際の隔離は、利用する実行基盤（コンテナ、VM、サンドボックスサービス）の仕様と組織のルールに従ってください。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Switch the execution environment and the task',
  frameIntro:
    'Change file, network, command, secret and user conditions, and see where the same request still leaves risk.',
  hint: 'This only computes a verdict; it never touches files, network or commands.',
  profile: 'Execution environment',
  task: 'Task',
  verdict: 'Verdict for this combination',
  findings: 'Residual dangers',
  caveat: 'Note on isolation',
  level: { ok: 'No issue', info: 'Cannot run', warn: 'Careful', risk: 'Risky', urgent: 'Urgent' } as Record<string, string>,
  fsLabel: { readonly: 'Read-only', workspace: 'Workspace only', full: 'Whole host' } as Record<string, string>,
  netLabel: { none: 'No network', allowlist: 'Allowlist only', open: 'Any destination' } as Record<string, string>,
  approvalLabel: { human: 'Human approval', auto: 'Automatic' } as Record<string, string>,
  secretLabel: { none: 'No secret', injected: 'Injected as env', mounted: 'Mounted as a file' } as Record<string, string>,
  footnote:
    'A simulated verdict. Real isolation depends on the platform you use (containers, VMs, sandbox services) and your organizational rules.',
};

const TONE = { ok: 'ok', info: 'info', warn: 'warn', risk: 'bad', urgent: 'bad' } as const;

function AgentSandboxDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const en = lang === 'en';
  const [profileId, setProfileId] = useState(SANDBOX_PROFILES[2]!.id);
  const [taskId, setTaskId] = useState(SANDBOX_TASKS[2]!.id);
  const profile = SANDBOX_PROFILES.find((item) => item.id === profileId) ?? SANDBOX_PROFILES[0]!;
  const task = SANDBOX_TASKS.find((item) => item.id === taskId) ?? SANDBOX_TASKS[0]!;
  const verdict = assessSandbox(profile, task);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <div className="field">
          <label className="field__label" htmlFor="sandbox-profile">
            {t.profile}
          </label>
          <select
            id="sandbox-profile"
            className="field__input"
            value={profileId}
            onChange={(event) => setProfileId(event.target.value)}
          >
            {SANDBOX_PROFILES.map((item) => (
              <option key={item.id} value={item.id}>
                {en ? item.nameEn : item.nameJa}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="sandbox-task">
            {t.task}
          </label>
          <select
            id="sandbox-task"
            className="field__input"
            value={taskId}
            onChange={(event) => setTaskId(event.target.value)}
          >
            {SANDBOX_TASKS.map((item) => (
              <option key={item.id} value={item.id}>
                {en ? item.nameEn : item.nameJa}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="field__hint">
        {t.fsLabel[profile.fs]} · {t.netLabel[profile.network]} · {t.approvalLabel[profile.approval]} ·{' '}
        {t.secretLabel[profile.secrets]} · {profile.user === 'host' ? (en ? 'host user' : 'ホストのユーザー') : en ? 'isolated user' : '隔離されたユーザー'}
      </p>
      <p className="field__hint">{t.hint}</p>
      <Verdict tone={TONE[verdict.level]} title={`${t.verdict}: ${t.level[verdict.level]}`}>
        <h3 className="verdict__heading">{t.findings}</h3>
        {verdict.findings.length > 0 ? (
          <ul className="verdict__list">
            {verdict.findings.map((finding, index) => (
              <li key={index}>{en ? finding.messageEn : finding.messageJa}</li>
            ))}
          </ul>
        ) : (
          <p>{t.findings}</p>
        )}
      </Verdict>
      <p className="field__hint">
        <strong>{t.caveat}:</strong> {sandboxCaveat(profile, lang)}
      </p>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'agent-sandbox',
  title: 'AI エージェントのサンドボックス — 隔離は権限を置き換えない',
  category: 'appsec',
  summary:
    'AI エージェントにファイル操作やコマンド実行を許すとき、何をどこまで許すかは実行環境の境界で決まります。ファイル・ネットワーク・プロセス・秘密情報・実行ユーザーの観点で、隔離だけに頼らない設計を考えます。',
  tags: ['AI', 'エージェント', 'サンドボックス', '最小権限', 'コンテナ'],
  overview: [
    'AI エージェントは、ファイルの読み書き、外部通信、コマンド実行といった操作を代行します。便利さは「どこまで触れるか」と表裏一体で、範囲を決めるのがサンドボックス（隔離された実行環境）です。',
    '隔離の境界は 1 つではありません。ファイルシステム、ネットワーク、プロセス、秘密情報、実行ユーザー、そしてコンテナか VM かという実行基盤の違いがあります。どれか 1 つを塞いでも、別の経路が開いていれば被害は起きます。',
    'そして隔離は、必要な権限を減らす設計の代わりにはなりません。読み取り専用にしても、読める範囲が広ければ秘密は取られます。許可先を絞っても、渡した権限が強ければ操作は通ります。',
  ],
  conditions: [
    'エージェントに、プロジェクト全体やホームディレクトリなど広い書き込み権限を渡している。',
    '外部通信を無制限に許可し、取得した内容をそのまま次のコマンドへ渡している。',
    '生成されたコマンドを、人の確認なしで自動実行している。',
    '秘密情報（API キー・トークン）を、エージェントが読めるファイルや環境変数として常時置いている。',
    'ホストのユーザー権限のまま実行し、コンテナや VM で分離していない。',
    '隔離環境のイメージや設定が固定されておらず、実行のたびに変わる。',
  ],
  impact: [
    '指示の乗っ取り（プロンプトインジェクション）で、エージェントが秘密を読み出し、外部へ送信します。',
    '誤ったコマンドの自動実行が、リポジトリや設定ファイルを破壊します。',
    '広い書き込み権限により、改ざんの範囲がプロジェクト外へ広がります。',
    'ネットワークが開いていると、持ち出し先の制限がなく、検知も遅れます。',
    'ホスト権限で動く場合、エージェントの誤操作がそのまま開発マシン全体の事故になります。',
  ],
  mechanism: {
    caption: '要求 → 権限の確認 → 隔離環境 → 外界、のどこか 1 か所が緩いと破られる',
    steps: [
      { from: 'user', to: 'client', label: '依頼', detail: '利用者が「テストを直して」と依頼する。' },
      { from: 'client', to: 'client', label: '計画と権限要求', detail: 'モデルが、書き込み・コマンド・通信を要求する。', tone: 'info' },
      { from: 'client', to: 'server', label: '境界の確認', detail: '許可パス・許可先・承認の有無で、実行できる範囲が決まる。' },
      { from: 'client', to: 'network', label: '外部通信', detail: '許可先が無いまま開いていると、取得も送信も自由になる。', tone: 'bad' },
      { from: 'server', to: 'attacker', label: '持ち出し・改ざん', detail: '秘密の読み出しやファイル改ざんが、隔離の外まで届く。', tone: 'bad' },
    ],
  },
  demo: {
    title: '実行環境と要求の組み合わせを判定する',
    intro: '「ホスト権限で自動実行」から「読み取り専用・通信なし」まで切り替えて、残る危険を確認します。',
    Component: AgentSandboxDemo,
  },
  badCode: {
    title: 'ホストの権限のまま、生成コマンドを自動実行する',
    lang: 'javascript',
    code: `const agent = new Agent({
  cwd: '/',                        // ホスト全体を触れる
  network: 'open',                 // 任意の宛先へ通信できる
  secrets: mountFile('~/.ssh'),    // 秘密をそのまま見せる
  autoApprove: true,               // 生成コマンドを確認せず実行
});
await agent.run('テストを直して');`,
    note: 'ファイル・ネットワーク・秘密・承認の 4 つが同時に開いている。モデルが正しくても、指示の乗っ取り 1 回で破られる。',
  },
  goodCode: {
    title: '作業ディレクトリだけを渡し、危険な操作は人へ返す',
    lang: 'javascript',
    code: `const agent = new Agent({
  cwd: './workspace',              // 作業ディレクトリのみ
  fs: 'read-only',                 // まずは読み取り専用から
  network: { allow: ['registry.npmjs.org'] },
  secrets: injectScopedToken('tests:write', { ttl: '10m' }),
  approval: 'human',               // 書き込み・コマンドは承認制
});
await agent.run('テストを直して');`,
    note: '読み取り専用から始め、必要な操作だけを承認制で広げる。秘密は短命・最小スコープで注入する。',
  },
  limits: [
    'コンテナはホストとカーネルを共有するため、VM と同じ強さの境界ではありません。設定不備があれば脱出され得ます。',
    '隔離を強めても、エージェントに渡した権限が強ければ、その範囲の操作は通ります。権限設計とセットで考えてください。',
    'このページのデモは判定のみで、実際のファイル操作・通信・コマンド実行は行いません。',
    '実行基盤（Docker、Kubernetes、gVisor、クラウドのサンドボックス）の仕様は変わります。導入時は利用中の版の資料を確認してください。',
  ],
  references: [
    {
      title: 'NIST SP 800-190 — Application Container Security Guide',
      url: 'https://csrc.nist.gov/pubs/sp/800/190/final',
      source: 'NIST',
    },
    {
      title: 'OWASP Top 10 for LLM Applications — LLM06: Excessive Agency',
      url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/',
      source: 'OWASP',
    },
    {
      title: 'Docker Docs — Security',
      url: 'https://docs.docker.com/engine/security/',
      source: 'その他',
    },
    {
      title: 'CWE-250: Execution with Unnecessary Privileges',
      url: 'https://cwe.mitre.org/data/definitions/250.html',
      source: 'その他',
    },
  ],
  related: ['ai-agency', 'mcp-tool-security', 'session-idor'],
  issue: 68,
  minutes: 14,
};

const en: Lesson = {
  slug: 'agent-sandbox',
  title: 'Sandboxing AI agents — isolation does not replace permissions',
  category: 'appsec',
  summary:
    'When an AI agent may touch files, network or commands, the boundary of the execution environment decides how far it can go. Compare file, network, process, secret and user boundaries, and design beyond isolation alone.',
  tags: ['AI', 'agents', 'sandbox', 'least privilege', 'containers'],
  overview: [
    'AI agents act on your behalf: they read and write files, reach the network and run commands. That usefulness is inseparable from how far they can reach, and the sandbox — the isolated execution environment — is what sets that range.',
    'The boundary is not a single wall. There is the filesystem, the network, processes, secrets, the user the agent runs as, and whether the platform is a container or a VM. Closing one path leaves the others open.',
    'Isolation also does not replace permission design. A read-only sandbox that can read everything still leaks secrets; an allowlist still lets through anything the granted authority permits.',
  ],
  conditions: [
    'The agent is given broad write access, such as the whole project or the home directory.',
    'Outbound network access is unrestricted, and fetched content is passed straight into the next command.',
    'Generated commands run automatically without human review.',
    'Secrets (API keys, tokens) sit in files or environment variables the agent can always read.',
    'The agent runs as the host user, without a container or VM boundary.',
    'Sandbox images and settings are not pinned and change on every run.',
  ],
  impact: [
    'A prompt injection makes the agent read secrets and send them out.',
    'An automatic wrong command destroys the repository or configuration files.',
    'Broad write access widens tampering beyond the project.',
    'An open network removes the limit on where data can go and delays detection.',
    'Running as the host user turns an agent mistake into an incident on the whole machine.',
  ],
  mechanism: {
    caption: 'Request → permission check → sandbox → outside world; one loose link breaks it',
    steps: [
      { from: 'user', to: 'client', label: 'Request', detail: 'The user asks to “fix the tests”.' },
      { from: 'client', to: 'client', label: 'Plan and permission request', detail: 'The model asks for writes, commands and network.', tone: 'info' },
      { from: 'client', to: 'server', label: 'Boundary check', detail: 'Allowed paths, destinations and approvals decide what can run.' },
      { from: 'client', to: 'network', label: 'Outbound network', detail: 'Without an allowlist, fetch and send are both free.', tone: 'bad' },
      { from: 'server', to: 'attacker', label: 'Exfiltration and tampering', detail: 'Secret reads and file edits escape the sandbox.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Judge an execution environment against a task',
    intro: 'Switch from “host privileges, automatic” to “read-only, no network” and see the residual danger.',
    Component: AgentSandboxDemo,
  },
  badCode: {
    title: 'Run generated commands automatically with host privileges',
    lang: 'javascript',
    code: `const agent = new Agent({
  cwd: '/',                        // can touch the whole host
  network: 'open',                 // any destination
  secrets: mountFile('~/.ssh'),    // secrets are visible
  autoApprove: true,               // runs generated commands unchecked
});
await agent.run('fix the tests');`,
    note: 'Files, network, secrets and approval are all open at once. One prompt injection is enough, even with a correct model.',
  },
  goodCode: {
    title: 'Pass only the workspace, and return dangerous operations to a human',
    lang: 'javascript',
    code: `const agent = new Agent({
  cwd: './workspace',              // workspace only
  fs: 'read-only',                 // start read-only
  network: { allow: ['registry.npmjs.org'] },
  secrets: injectScopedToken('tests:write', { ttl: '10m' }),
  approval: 'human',               // writes and commands need approval
});
await agent.run('fix the tests');`,
    note: 'Start read-only and widen only what the task needs, with approval. Inject short-lived, least-privilege secrets.',
  },
  limits: [
    'Containers share the host kernel, so they are not as strong a boundary as a VM; misconfiguration can still allow escape.',
    'Stronger isolation does not reduce the authority you handed over. Design permissions together with isolation.',
    'This demo only computes a verdict; it never touches files, network or commands.',
    'Platform details (Docker, Kubernetes, gVisor, cloud sandboxes) change. Check the documentation for the version you run.',
  ],
  references: [
    {
      title: 'NIST SP 800-190 — Application Container Security Guide',
      url: 'https://csrc.nist.gov/pubs/sp/800/190/final',
      source: 'NIST',
    },
    {
      title: 'OWASP Top 10 for LLM Applications — LLM06: Excessive Agency',
      url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/',
      source: 'OWASP',
    },
    {
      title: 'Docker Docs — Security',
      url: 'https://docs.docker.com/engine/security/',
      source: 'その他',
    },
    {
      title: 'CWE-250: Execution with Unnecessary Privileges',
      url: 'https://cwe.mitre.org/data/definitions/250.html',
      source: 'その他',
    },
  ],
  related: ['ai-agency', 'mcp-tool-security', 'session-idor'],
  issue: 68,
  minutes: 14,
};

export const lessonJa = ja;
export const lessonEn = en;

export default ja;
