import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { POD_PRESETS, assessPod, type PodSpec } from '../../lib/containerSecurity';
import type { Lesson } from '../../types';

const TEXT_JA = {
  frameTitle: 'Pod の設定を変えて、権限・通信・侵害時の影響範囲を比べる',
  frameIntro:
    'プリセットを選び、特権・hostPath・NetworkPolicy・non-root・読み取り専用・Secret の渡し方を切り替えて、残る危険を確認します。',
  hint: '固定のダミー Pod 設定だけを判定します。クラスタへの接続やコンテナの実行は行いません。',
  preset: 'Pod 設定のプリセット',
  presetLabel: {
    privileged: '特権（全許可）',
    baseline: 'baseline（既定に近い）',
    restricted: 'restricted（制限済み）',
  } as Record<string, string>,
  privileged: '特権コンテナ',
  hostPath: 'hostPath マウント',
  networkPolicy: 'NetworkPolicy で通信を制限',
  nonRoot: 'non-root で実行',
  readOnlyFs: 'ルートファイルシステムを読み取り専用',
  secretsEnv: 'Secret を環境変数で渡す',
  rbac: 'cluster-admin 相当の RBAC',
  result: '検出された危険',
  none: '指摘はありません。',
  level: { ok: '問題なし', warn: '注意', risk: '危険' } as Record<string, string>,
  footnote:
    '模擬判定です。実際のクラスタでは、Pod Security Admission・RBAC・NetworkPolicy・Secret の到達範囲を組み合わせて評価してください。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Change the Pod spec and compare permissions, traffic and blast radius',
  frameIntro:
    'Pick a preset, then toggle privileged, hostPath, NetworkPolicy, non-root, read-only root and secret handling.',
  hint: 'Only a fixed dummy Pod spec is judged. No cluster connection or container execution happens.',
  preset: 'Pod preset',
  presetLabel: {
    privileged: 'Privileged (allow everything)',
    baseline: 'Baseline (near defaults)',
    restricted: 'Restricted',
  } as Record<string, string>,
  privileged: 'Privileged container',
  hostPath: 'hostPath mount',
  networkPolicy: 'NetworkPolicy restricts traffic',
  nonRoot: 'Run as non-root',
  readOnlyFs: 'Read-only root filesystem',
  secretsEnv: 'Secrets as environment variables',
  rbac: 'cluster-admin equivalent RBAC',
  result: 'Detected risks',
  none: 'No findings.',
  level: { ok: 'No issue', warn: 'Careful', risk: 'Risky' } as Record<string, string>,
  footnote:
    'A simulated verdict. Real clusters combine Pod Security Admission, RBAC, NetworkPolicy and the reach of Secrets.',
};

const TONE = { ok: 'ok', warn: 'warn', risk: 'bad' } as const;

function PodDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const en = lang === 'en';
  const [spec, setSpec] = useState<PodSpec>(POD_PRESETS.privileged);
  const result = assessPod(spec);
  const update = <K extends keyof PodSpec>(key: K, value: PodSpec[K]) =>
    setSpec((current) => ({ ...current, [key]: value }));

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="field">
        <label className="field__label" htmlFor="pod-preset">
          {t.preset}
        </label>
        <select
          id="pod-preset"
          className="field__input"
          value={spec.privileged ? 'privileged' : spec.runAsNonRoot ? 'restricted' : 'baseline'}
          onChange={(event) => setSpec(POD_PRESETS[event.target.value as keyof typeof POD_PRESETS])}
        >
          {(Object.keys(POD_PRESETS) as Array<keyof typeof POD_PRESETS>).map((key) => (
            <option key={key} value={key}>
              {t.presetLabel[key]}
            </option>
          ))}
        </select>
      </div>
      <div className="demo-grid">
        <label className="field__check">
          <input type="checkbox" checked={spec.privileged} onChange={(e) => update('privileged', e.target.checked)} />
          <span>{t.privileged}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.hostPath} onChange={(e) => update('hostPath', e.target.checked)} />
          <span>{t.hostPath}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.networkPolicy} onChange={(e) => update('networkPolicy', e.target.checked)} />
          <span>{t.networkPolicy}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.runAsNonRoot} onChange={(e) => update('runAsNonRoot', e.target.checked)} />
          <span>{t.nonRoot}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.readOnlyRootFilesystem} onChange={(e) => update('readOnlyRootFilesystem', e.target.checked)} />
          <span>{t.readOnlyFs}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.secretsInEnv} onChange={(e) => update('secretsInEnv', e.target.checked)} />
          <span>{t.secretsEnv}</span>
        </label>
        <label className="field__check">
          <input type="checkbox" checked={spec.clusterAdmin} onChange={(e) => update('clusterAdmin', e.target.checked)} />
          <span>{t.rbac}</span>
        </label>
      </div>
      <p className="field__hint">{t.hint}</p>
      <Verdict tone={TONE[result.level]} tag={t.level[result.level]} title={t.result}>
        {result.findings.length === 0 ? (
          <p>{t.none}</p>
        ) : (
          <ul className="verdict__list">
            {result.findings.map((finding) => (
              <li key={finding.id}>{en ? finding.titleEn : finding.titleJa}</li>
            ))}
          </ul>
        )}
      </Verdict>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'container-kubernetes-security',
  title: 'Docker と Kubernetes — 権限・通信・秘密の境界を絞る',
  category: 'appsec',
  summary:
    'コンテナは軽い実行単位ですが、設定を誤るとホストに近い権限を持ちます。非 root、capabilities、読み取り専用、Pod Security Standards、RBAC、NetworkPolicy、Secret の扱いを、架空の Pod 設定で比較します。',
  tags: ['コンテナ', 'Kubernetes', '最小権限', 'Pod Security', 'NetworkPolicy'],
  overview: [
    'コンテナはホストのカーネルを共有します。特権コンテナや hostPath マウントを使うと、コンテナ内の侵害がホストや他の Pod へ広がります。',
    'Kubernetes では、Pod の設定（securityContext）と、クラスタ側の制御（Pod Security Admission、RBAC、NetworkPolicy、Secret）を組み合わせて境界を作ります。',
    'non-root（rootless ではない）と rootless は別の概念です。non-root はコンテナ内のプロセスを非 root で動かす設定で、rootless はコンテナ実行基盤自体を非 root で動かす仕組みです。両方を混同すると、実際の権限を読み違えます。',
  ],
  conditions: [
    '特権コンテナ（`privileged: true`）や hostPath マウントで、ホストのリソースに触れられる。',
    'SecurityContext が未設定で、root のまま動作し、ルートファイルシステムが書き込み可能。',
    '追加 capabilities（SYS_ADMIN、NET_RAW など）を落としていない。',
    'cluster-admin 相当の RBAC を、アプリケーションの ServiceAccount に付与している。',
    'NetworkPolicy がなく、すべての Pod が相互に通信できる。',
    'Secret を環境変数で渡し、プロセス一覧や子プロセス、ログから読める状態にしている。',
  ],
  impact: [
    'コンテナ内の侵害から、ホストのファイルや他のワークロードへ横移動できます。',
    'ServiceAccount のトークンを使い、クラスタ全体のリソースを変更できます。',
    '認証情報が環境変数から漏れ、外部サービスへのアクセスに使われます。',
    '通信が制限されていないため、侵害された Pod が社内の別サービスへ到達します。',
  ],
  mechanism: {
    caption: 'コンテナ → securityContext → クラスタ側の制御（RBAC・NetworkPolicy・Secret）',
    steps: [
      { from: 'user', to: 'client', label: 'デプロイ', detail: 'Pod の設定（securityContext）を適用する。' },
      { from: 'client', to: 'server', label: 'スケジューリング', detail: 'Pod がノードで起動する。' },
      { from: 'server', to: 'attacker', label: '過剰な権限', detail: '特権・hostPath・cluster-admin が侵害の範囲を広げる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '横移動', detail: 'NetworkPolicy が無いと、他の Pod へ通信できる。', tone: 'bad' },
      { from: 'network', to: 'user', label: '影響', detail: 'ホスト・クラスタ・外部サービスへ影響が広がる。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Pod 設定のプリセットを変えて、残る危険を確認する',
    intro: '特権・hostPath・RBAC・NetworkPolicy・non-root・Secret を切り替えて判定を見ます。',
    Component: PodDemo,
  },
  badCode: {
    title: '特権コンテナと環境変数の Secret',
    lang: 'yaml',
    code: `securityContext:
  privileged: true
  runAsUser: 0
env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef: { name: db, key: password }`,
    note: 'ホストのデバイスに触れられ、root で動き、Secret が環境変数として子プロセスへ漏れる。',
  },
  goodCode: {
    title: 'restricted 相当の設定と Secret のマウント',
    lang: 'yaml',
    code: `securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
volumeMounts:
  - name: db-secret
    mountPath: /etc/db
    readOnly: true`,
    note: '非 root・権限昇格なし・読み取り専用・capabilities 全削除。Secret はファイルとしてマウントする。',
  },
  limits: [
    'このページのデモは固定の Pod 設定の判定のみで、クラスタには接続しません。',
    'Pod Security Admission のラベル（enforce/audit/warn）と、実際に適用される基準はクラスタの設定に依存します。',
    'OpenShift の SCC など製品固有の仕組みは、標準の Kubernetes とは評価が異なります。混同しないでください。',
    'NetworkPolicy は CNI の対応状況に依存し、適用されない環境もあります。',
  ],
  references: [
    {
      title: 'Kubernetes — Pod Security Standards',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/',
      source: 'その他',
    },
    {
      title: 'Kubernetes — Pod Security Admission',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-admission/',
      source: 'その他',
    },
    {
      title: 'NIST SP 800-190 — Application Container Security Guide',
      url: 'https://doi.org/10.6028/NIST.SP.800-190',
      source: 'NIST',
    },
    {
      title: 'CWE-250: Execution with Unnecessary Privileges',
      url: 'https://cwe.mitre.org/data/definitions/250.html',
      source: 'その他',
    },
  ],
  related: ['cloud-iam', 'agent-sandbox', 'defense-in-depth'],
  issue: 71,
  minutes: 15,
};

const en: Lesson = {
  slug: 'container-kubernetes-security',
  title: 'Docker and Kubernetes — tighten permissions, traffic and secrets',
  category: 'appsec',
  summary:
    'Containers are lightweight, but misconfiguration gives them host-level power. Compare non-root, capabilities, read-only filesystems, Pod Security Standards, RBAC, NetworkPolicy and Secret handling using dummy Pod specs.',
  tags: ['containers', 'Kubernetes', 'least privilege', 'Pod Security', 'NetworkPolicy'],
  overview: [
    'Containers share the host kernel. Privileged containers and hostPath mounts let a compromise inside the container spread to the host and other Pods.',
    'In Kubernetes, boundaries come from the Pod spec (securityContext) plus cluster controls: Pod Security Admission, RBAC, NetworkPolicy and Secrets.',
    'non-root and rootless are different. non-root runs the container process without root; rootless runs the container runtime itself without root. Confusing them misreads the actual permissions.',
  ],
  conditions: [
    'Privileged containers (`privileged: true`) or hostPath mounts reach host resources.',
    'No securityContext is set, so the container runs as root with a writable root filesystem.',
    'Extra capabilities (SYS_ADMIN, NET_RAW and others) are not dropped.',
    'The application ServiceAccount has cluster-admin equivalent RBAC.',
    'No NetworkPolicy exists, so every Pod can talk to every other Pod.',
    'Secrets are passed as environment variables, readable from process lists, child processes and logs.',
  ],
  impact: [
    'A compromise inside the container moves laterally to host files and other workloads.',
    'The ServiceAccount token can change cluster-wide resources.',
    'Credentials leak from environment variables and are used against external services.',
    'Without traffic restrictions, a compromised Pod reaches other internal services.',
  ],
  mechanism: {
    caption: 'Container → securityContext → cluster controls (RBAC, NetworkPolicy, Secrets)',
    steps: [
      { from: 'user', to: 'client', label: 'Deploy', detail: 'Apply the Pod spec (securityContext).' },
      { from: 'client', to: 'server', label: 'Scheduling', detail: 'The Pod starts on a node.' },
      { from: 'server', to: 'attacker', label: 'Excess permissions', detail: 'Privileged, hostPath or cluster-admin widen the blast radius.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Lateral movement', detail: 'Without NetworkPolicy, other Pods are reachable.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Impact', detail: 'The damage reaches the host, cluster and external services.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Switch Pod presets and see what risk remains',
    intro: 'Toggle privileged, hostPath, RBAC, NetworkPolicy, non-root and Secret handling.',
    Component: PodDemo,
  },
  badCode: {
    title: 'Privileged container with env-var secrets',
    lang: 'yaml',
    code: `securityContext:
  privileged: true
  runAsUser: 0
env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef: { name: db, key: password }`,
    note: 'Reaches host devices, runs as root, and leaks the secret as an environment variable to child processes.',
  },
  goodCode: {
    title: 'Restricted-style settings with a mounted secret',
    lang: 'yaml',
    code: `securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
volumeMounts:
  - name: db-secret
    mountPath: /etc/db
    readOnly: true`,
    note: 'Non-root, no privilege escalation, read-only root and all capabilities dropped. The Secret is mounted as a file.',
  },
  limits: [
    'This demo judges fixed Pod specs only; it never connects to a cluster.',
    'Which Pod Security Admission mode (enforce/audit/warn) applies depends on cluster configuration.',
    'Product-specific mechanisms such as OpenShift SCC evaluate differently from standard Kubernetes. Do not conflate them.',
    'NetworkPolicy depends on CNI support and may not be enforced in every environment.',
  ],
  references: [
    {
      title: 'Kubernetes — Pod Security Standards',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/',
      source: 'その他',
    },
    {
      title: 'Kubernetes — Pod Security Admission',
      url: 'https://kubernetes.io/docs/concepts/security/pod-security-admission/',
      source: 'その他',
    },
    {
      title: 'NIST SP 800-190 — Application Container Security Guide',
      url: 'https://doi.org/10.6028/NIST.SP.800-190',
      source: 'NIST',
    },
    {
      title: 'CWE-250: Execution with Unnecessary Privileges',
      url: 'https://cwe.mitre.org/data/definitions/250.html',
      source: 'その他',
    },
  ],
  related: ['cloud-iam', 'agent-sandbox', 'defense-in-depth'],
  issue: 71,
  minutes: 15,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
