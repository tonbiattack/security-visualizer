export interface PodSpec {
  privileged: boolean;
  runAsNonRoot: boolean;
  allowPrivilegeEscalation: boolean;
  capabilities: Array<'SYS_ADMIN' | 'NET_RAW' | 'NET_ADMIN'>;
  readOnlyRootFilesystem: boolean;
  hostPath: boolean;
  hostNetwork: boolean;
  networkPolicy: boolean;
  clusterAdmin: boolean;
  secretsInEnv: boolean;
}

export const POD_PRESETS: Record<'privileged' | 'baseline' | 'restricted', PodSpec> = {
  privileged: {
    privileged: true,
    runAsNonRoot: false,
    allowPrivilegeEscalation: true,
    capabilities: ['SYS_ADMIN', 'NET_RAW'],
    readOnlyRootFilesystem: false,
    hostPath: true,
    hostNetwork: true,
    networkPolicy: false,
    clusterAdmin: true,
    secretsInEnv: true,
  },
  baseline: {
    privileged: false,
    runAsNonRoot: false,
    allowPrivilegeEscalation: false,
    capabilities: [],
    readOnlyRootFilesystem: false,
    hostPath: false,
    hostNetwork: false,
    networkPolicy: false,
    clusterAdmin: false,
    secretsInEnv: true,
  },
  restricted: {
    privileged: false,
    runAsNonRoot: true,
    allowPrivilegeEscalation: false,
    capabilities: [],
    readOnlyRootFilesystem: true,
    hostPath: false,
    hostNetwork: false,
    networkPolicy: true,
    clusterAdmin: false,
    secretsInEnv: false,
  },
};

export interface PodFinding {
  id: string;
  severity: 'critical' | 'high' | 'medium';
  titleJa: string;
  titleEn: string;
}

export interface PodAssessment {
  findings: PodFinding[];
  level: 'ok' | 'warn' | 'risk';
}

const FINDINGS: Array<{ test: (spec: PodSpec) => boolean; finding: PodFinding }> = [
  {
    test: (s) => s.privileged,
    finding: {
      id: 'privileged',
      severity: 'critical',
      titleJa: '特権コンテナ: ホストのデバイスとカーネル機能に触れます',
      titleEn: 'Privileged container: reaches host devices and kernel capabilities',
    },
  },
  {
    test: (s) => s.clusterAdmin,
    finding: {
      id: 'cluster-admin',
      severity: 'critical',
      titleJa: 'cluster-admin 相当の RBAC: クラスタ全体を変更できます',
      titleEn: 'cluster-admin RBAC: can change the whole cluster',
    },
  },
  {
    test: (s) => s.hostPath,
    finding: {
      id: 'host-path',
      severity: 'high',
      titleJa: 'hostPath マウント: ホストのファイルシステムに触れます',
      titleEn: 'hostPath mount: reaches the host filesystem',
    },
  },
  {
    test: (s) => s.hostNetwork,
    finding: {
      id: 'host-network',
      severity: 'high',
      titleJa: 'hostNetwork: ホストのネットワーク名前空間を共有します',
      titleEn: 'hostNetwork: shares the host network namespace',
    },
  },
  {
    test: (s) => s.allowPrivilegeEscalation,
    finding: {
      id: 'privilege-escalation',
      severity: 'high',
      titleJa: '権限昇格が許可されています（setuid などで root になれます）',
      titleEn: 'Privilege escalation is allowed (setuid and similar can reach root)',
    },
  },
  {
    test: (s) => s.capabilities.length > 0,
    finding: {
      id: 'capabilities',
      severity: 'medium',
      titleJa: '追加 capabilities が残っています（最小限に落とすべきです）',
      titleEn: 'Extra capabilities remain; drop them to the minimum',
    },
  },
  {
    test: (s) => !s.runAsNonRoot,
    finding: {
      id: 'root',
      severity: 'medium',
      titleJa: 'root で動作する可能性があります',
      titleEn: 'The container may run as root',
    },
  },
  {
    test: (s) => !s.readOnlyRootFilesystem,
    finding: {
      id: 'writable-fs',
      severity: 'medium',
      titleJa: 'ルートファイルシステムが書き込み可能です',
      titleEn: 'The root filesystem is writable',
    },
  },
  {
    test: (s) => !s.networkPolicy,
    finding: {
      id: 'network-policy',
      severity: 'medium',
      titleJa: 'NetworkPolicy がなく、Pod 間の通信が制限されていません',
      titleEn: 'No NetworkPolicy; pod-to-pod traffic is unrestricted',
    },
  },
  {
    test: (s) => s.secretsInEnv,
    finding: {
      id: 'secrets-env',
      severity: 'medium',
      titleJa: 'Secret を環境変数で渡しています（プロセス一覧や子プロセスへ漏れます）',
      titleEn: 'Secrets are passed as environment variables (leak to process lists and child processes)',
    },
  },
];

export function assessPod(spec: PodSpec): PodAssessment {
  const findings = FINDINGS.filter((entry) => entry.test(spec)).map((entry) => entry.finding);
  const critical = findings.some((finding) => finding.severity === 'critical');
  const level = critical || findings.some((f) => f.severity === 'high') ? 'risk' : findings.length > 0 ? 'warn' : 'ok';
  return { findings, level };
}
