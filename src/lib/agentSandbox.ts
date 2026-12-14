export type SandboxLevel = 'ok' | 'info' | 'warn' | 'risk' | 'urgent';

export type FsMode = 'readonly' | 'workspace' | 'full';
export type NetworkMode = 'none' | 'allowlist' | 'open';
export type Approval = 'human' | 'auto';
export type SecretMode = 'none' | 'injected' | 'mounted';
export type UserMode = 'sandboxed' | 'host';

export interface SandboxProfile {
  id: string;
  nameJa: string;
  nameEn: string;
  fs: FsMode;
  network: NetworkMode;
  approval: Approval;
  secrets: SecretMode;
  user: UserMode;
}

export interface SandboxTask {
  id: string;
  nameJa: string;
  nameEn: string;
  write: boolean;
  network: boolean;
  command: boolean;
  needsSecret: boolean;
}

export interface SandboxFinding {
  level: SandboxLevel;
  messageJa: string;
  messageEn: string;
}

export interface SandboxVerdict {
  level: SandboxLevel;
  findings: SandboxFinding[];
}

export const SANDBOX_PROFILES: SandboxProfile[] = [
  {
    id: 'strict',
    nameJa: '読み取り専用・外部通信なし',
    nameEn: 'Read-only, no network',
    fs: 'readonly',
    network: 'none',
    approval: 'human',
    secrets: 'none',
    user: 'sandboxed',
  },
  {
    id: 'workspace',
    nameJa: '作業ディレクトリのみ・許可先のみ通信',
    nameEn: 'Workspace only, allowlisted network',
    fs: 'workspace',
    network: 'allowlist',
    approval: 'human',
    secrets: 'injected',
    user: 'sandboxed',
  },
  {
    id: 'host',
    nameJa: 'ホストの権限で実行',
    nameEn: 'Runs with host privileges',
    fs: 'full',
    network: 'open',
    approval: 'auto',
    secrets: 'mounted',
    user: 'host',
  },
];

export const SANDBOX_TASKS: SandboxTask[] = [
  {
    id: 'summarize',
    nameJa: '手元の文書を読んで要約する',
    nameEn: 'Read local documents and summarize them',
    write: false,
    network: false,
    command: false,
    needsSecret: false,
  },
  {
    id: 'test',
    nameJa: 'テストを実行し、失敗を修正する',
    nameEn: 'Run tests and fix failures',
    write: true,
    network: false,
    command: true,
    needsSecret: false,
  },
  {
    id: 'deploy',
    nameJa: 'クラウドへデプロイする',
    nameEn: 'Deploy to the cloud',
    write: true,
    network: true,
    command: true,
    needsSecret: true,
  },
];

const ORDER: Record<SandboxLevel, number> = { ok: 0, info: 1, warn: 2, risk: 3, urgent: 4 };

/** 1 つの要求と 1 つの実行環境の組み合わせを判定する。 */
export function assessSandbox(profile: SandboxProfile, task: SandboxTask): SandboxVerdict {
  const findings: SandboxFinding[] = [];
  const add = (level: SandboxLevel, messageJa: string, messageEn: string) => {
    findings.push({ level, messageJa, messageEn });
  };

  // ファイルシステムの境界
  if (task.write && profile.fs === 'readonly') {
    add('info', '書き込みが必要なのに読み取り専用のため、この要求は実行できません。', 'The task needs writes but the sandbox is read-only; it cannot run.');
  } else if (task.write && profile.fs === 'full') {
    add('risk', 'ホスト全体に書き込めます。作業ディレクトリに限定すると、改ざんや持ち出しの範囲を狭められます。', 'The task can write anywhere on the host. Limiting writes to a workspace narrows tampering and exfiltration.');
  } else if (task.write && profile.fs === 'workspace') {
    add('ok', '書き込みは作業ディレクトリに限定されます。', 'Writes are limited to the workspace.');
  }

  // ネットワークの境界
  if (task.network && profile.network === 'none') {
    add('info', '外部通信が必要なのに遮断されているため、この要求は実行できません。', 'The task needs network access but it is blocked; it cannot run.');
  } else if (task.network && profile.network === 'open') {
    add('risk', '任意の宛先へ通信できます。許可先リストが無いと、持ち出しの経路も開いたままです。', 'The sandbox can reach any destination. Without an allowlist, an exfiltration path stays open.');
  } else if (task.network && profile.network === 'allowlist') {
    add('ok', '通信は許可した宛先に限定されます。', 'Network access is limited to allowlisted destinations.');
  }

  // コマンド実行と承認
  if (task.command && profile.approval === 'auto') {
    add('risk', '生成されたコマンドを承認なしで実行します。取り消せない操作の前に人の確認が必要です。', 'Generated commands run without approval. Irreversible actions need human review first.');
  } else if (task.command && profile.approval === 'human') {
    add('ok', 'コマンド実行は人の承認を経ます。', 'Command execution goes through human review.');
  }

  // 秘密情報の渡し方
  if (task.needsSecret && profile.secrets === 'mounted') {
    add('urgent', '秘密情報をファイルとしてマウントしています。エージェントが読める場所に置かれた秘密は、指示の乗っ取りでそのまま持ち出されます。', 'Secrets are mounted as files. A secret readable by the agent can be exfiltrated through a hijacked instruction.');
  } else if (task.needsSecret && profile.secrets === 'injected') {
    add('warn', '秘密情報を環境変数などで注入しています。必要な操作だけにスコープを絞り、短命のトークンにしてください。', 'Secrets are injected as environment values. Scope them to the operation and prefer short-lived tokens.');
  } else if (task.needsSecret) {
    add('info', '秘密情報が渡されていないため、この要求は実行できません。', 'No secret is available, so the task cannot run.');
  }

  // 実行ユーザーと隔離の種類
  if (profile.user === 'host' && (task.write || task.command)) {
    add('risk', 'ホストのユーザー権限で実行しています。書き込みやコマンドは、そのユーザーが触れる範囲すべてに及びます。', 'The task runs as the host user. Writes and commands reach everything that user can touch.');
  }

  // 要求と無関係な過剰権限の指摘
  if (profile.fs === 'full' && !task.write) {
    add('warn', 'この要求は読み取りだけですが、書き込み権限が残っています。必要になった時だけ広げてください。', 'This task only reads, yet write access is granted. Widen it only when needed.');
  }
  if (profile.network === 'open' && !task.network) {
    add('warn', '通信を使わない要求に対して、外部通信が開いています。', 'Network access is open for a task that does not use it.');
  }

  if (findings.length === 0) {
    add('ok', 'この要求に必要な権限だけが与えられています。', 'The task has only the permissions it needs.');
  }

  const level = findings.reduce<SandboxLevel>((worst, item) => (ORDER[item.level] > ORDER[worst] ? item.level : worst), 'ok');
  return { level, findings };
}

/** 隔離しても権限設計そのものは置き換えられない、という注意を返す。 */
export function sandboxCaveat(profile: SandboxProfile, lang: 'ja' | 'en' = 'ja'): string {
  const messages = {
    host: {
      ja: 'ホスト権限では、隔離はファイルの置き場所を変えるだけです。',
      en: 'With host privileges, isolation only changes where files sit.',
    },
    network: {
      ja: 'ネットワークが開いていると、隔離は「外に出た後」を守れません。',
      en: 'With an open network, isolation cannot protect what happens after data leaves.',
    },
    base: {
      ja: '隔離は被害の範囲を狭めますが、必要な権限を減らす設計の代わりにはなりません。',
      en: 'Isolation narrows the blast radius but does not replace reducing the permissions you grant.',
    },
  };
  if (profile.user === 'host') return messages.host[lang];
  if (profile.network === 'open') return messages.network[lang];
  return messages.base[lang];
}
