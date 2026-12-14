import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { PIPELINE_DEFAULTS, PIPELINE_STAGES, STAGE_LABELS_EN, STAGE_LABELS_JA, reviewPipeline, type PipelineControls } from '../../lib/devSecOps';

const CONTROLS: [keyof PipelineControls, string, string][] = [
  ['secretScan', '秘密情報スキャン', 'Secret scanning'],
  ['dependencyScan', '依存の脆弱性検査', 'Dependency scanning'],
  ['signedArtifact', '成果物の署名', 'Artifact signing'],
  ['leastPrivilegeDeploy', 'デプロイ権限の最小化', 'Least-privilege deploy'],
  ['runtimeDetection', '実行時の検知', 'Runtime detection'],
  ['alerting', '通知と対応', 'Alerting and response'],
];

function DevSecOpsDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [controls, setControls] = useState<PipelineControls>(PIPELINE_DEFAULTS);
  const result = useMemo(() => reviewPipeline(controls), [controls]);
  return (
    <DemoFrame
      title={en ? 'Where does a failure get caught?' : 'どこで失敗を捕まえるか'}
      intro={en ? 'The pipeline and findings are fictional. Toggle each control and see which stage reports it.' : 'パイプラインと指摘は架空の固定データです。各対策の有無で、どの段階が指摘するかを切り替えます。'}
    >
      <div className="demo-grid">
        <div className="field-grid">
          {CONTROLS.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={controls[key]} onChange={(e) => setControls((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
        </div>
        <Verdict tone={result.level === 'risk' ? 'bad' : result.level === 'warn' ? 'warn' : 'ok'} tag={en ? 'Pipeline' : 'パイプライン'} title={en ? `${result.findings.length} findings` : `${result.findings.length} 件の指摘`}>
          <ol className="stack">
            {PIPELINE_STAGES.map((stage) => {
              const hits = result.findings.filter((f) => f.stage === stage);
              return (
                <li key={stage}>
                  <strong>{en ? STAGE_LABELS_EN[stage] : STAGE_LABELS_JA[stage]}</strong>
                  {hits.length === 0 ? <span className="muted"> — {en ? 'no finding' : '指摘なし'}</span> : (
                    <ul className="stack">
                      {hits.map((h) => <li key={h.id} style={{ color: h.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>{en ? h.en : h.ja}</li>)}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'devsecops-ci',
  category: 'appsec' as const,
  tags: ['CI/CD', 'DevSecOps', 'SBOM', '署名', 'SBOM', 'パイプライン'],
  related: ['software-supply-chain', 'container-kubernetes-security', 'secrets-management'],
  issue: 78,
  minutes: 14,
  demo: { title: 'どこで失敗を捕まえるか', intro: '各対策の有無で、指摘される段階と深刻度が変わります。', Component: DevSecOpsDemo },
};

const ja: Lesson = {
  ...base,
  title: 'CI/CD のセキュリティ — パイプラインのどこで止めるか',
  summary: 'コード・ビルド・成果物・デプロイ・実行時・監視の各段階で、何を検査し、どこで止めるかを、架空のパイプラインで確認します。',
  overview: [
    'セキュリティは本番の直前だけでなく、コードを書いた瞬間から監視まで、各段階に置けます。早く見つけるほど修正費は下がります。',
    'CI/CD 自体が攻撃対象です。CI の権限が広いと、1 つの侵害で本番まで変更されます。',
    '検査は「失敗させる」「記録する」「通知する」を決めて初めて機能します。',
  ],
  conditions: [
    '秘密情報・依存・コンテナの検査が無い、または失敗しても先へ進む。',
    '成果物が署名されておらず、ビルドと配布の間に差し替えられる。',
    'CI のデプロイ権限が広く、ブランチ保護やレビューを迂回できる。',
    '実行時の検知や通知が無く、侵害後も気づけない。',
    '検査結果が誰にも届かず、対応の担当が決まっていない。',
  ],
  impact: [
    '鍵やトークンがリポジトリ・ビルドログから漏れます。',
    '既知の脆弱性を含む依存やイメージが本番に出ます。',
    '改ざんされた成果物が正規の配布経路で配られます。',
    'CI の侵害が本番の変更権限に直結します。',
  ],
  mechanism: {
    caption: 'コード → ビルド → 成果物 → デプロイ → 実行時 → 監視',
    steps: [
      { from: 'user', to: 'client', label: 'コード', detail: 'コミット時に秘密情報と危険なパターンを検査する。', tone: 'ok' },
      { from: 'client', to: 'server', label: 'ビルド', detail: '依存・コンテナ・SBOM を生成し、失敗で止める。', tone: 'ok' },
      { from: 'server', to: 'attacker', label: '差し替え', detail: '署名が無いと、成果物を差し替えられる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'デプロイ', detail: '広い権限の CI から本番へ変更される。', tone: 'bad' },
      { from: 'network', to: 'user', label: '監視', detail: '実行時の検知と通知で、侵害後の動きを捉える。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '検査しても失敗させない',
    lang: 'yaml',
    code: 'steps:\n  - run: npm audit || true\n  - run: docker build -t app .\n  - run: kubectl apply -f k8s/ # 広い権限のトークンで実行',
    note: '|| true で失敗を無視し、権限も絞っていません。',
  },
  goodCode: {
    title: '段階ごとに止め、権限を絞る',
    lang: 'yaml',
    code: 'permissions:\n  contents: read\n  id-token: write\nsteps:\n  - run: gitleaks detect --no-git\n  - run: npm audit --audit-level=high\n  - run: cosign sign --yes $IMAGE\n  - run: kubectl apply -f k8s/ # 承認済みの環境トークン',
    note: '検査は失敗で止め、成果物は署名し、デプロイは短命の権限で行います。',
  },
  limits: [
    '検査ツールは既知のパターンに強く、設計上の欠陥や未知の攻撃には弱いです。',
    'SBOM は可視性を上げますが、対応（更新・隔離）が無ければ意味がありません。',
    'CI の権限を絞っても、ビルドスクリプトや依存の侵害は残ります。',
    '通知が多すぎると無視されます。優先度と担当を決める必要があります。',
  ],
  references: [
    { title: 'NIST SP 800-218 — Secure Software Development Framework', url: 'https://csrc.nist.gov/pubs/sp/800/218/final', source: 'NIST' },
    { title: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/', source: 'その他' },
    { title: 'OWASP — CI/CD Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'CI/CD security — where in the pipeline do you stop a failure?',
  summary: 'What to check and where to stop across code, build, artifact, deploy, runtime and monitoring, using a fictional pipeline.',
  overview: [
    'Security belongs at every stage, from the first commit to monitoring, not only just before production. Earlier detection is cheaper.',
    'The CI/CD system itself is an attack surface. Broad CI permissions turn one compromise into production changes.',
    'A check only works when you decide whether to fail, record and notify.',
  ],
  conditions: [
    'No secret, dependency or container checks, or failures that do not stop the pipeline.',
    'Unsigned artifacts that can be swapped between build and distribution.',
    'Broad CI deploy permissions that bypass branch protection and review.',
    'No runtime detection or alerting, so compromise goes unnoticed.',
    'Findings reach nobody and no owner is assigned.',
  ],
  impact: [
    'Keys and tokens leak from repositories and build logs.',
    'Dependencies and images with known vulnerabilities reach production.',
    'Tampered artifacts ship through the official distribution path.',
    'A CI compromise becomes production change authority.',
  ],
  mechanism: {
    caption: 'Code → build → artifact → deploy → runtime → monitor',
    steps: [
      { from: 'user', to: 'client', label: 'Code', detail: 'Scan commits for secrets and dangerous patterns.', tone: 'ok' },
      { from: 'client', to: 'server', label: 'Build', detail: 'Check dependencies and images, produce an SBOM, fail on findings.', tone: 'ok' },
      { from: 'server', to: 'attacker', label: 'Swap', detail: 'Without signatures, artifacts can be replaced.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Deploy', detail: 'Broad CI permissions push changes to production.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Monitor', detail: 'Runtime detection and alerts catch post-compromise activity.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Checks that never fail the build',
    lang: 'yaml',
    code: 'steps:\n  - run: npm audit || true\n  - run: docker build -t app .\n  - run: kubectl apply -f k8s/ # runs with a broad token',
    note: '|| true ignores failures and the token is not scoped.',
  },
  goodCode: {
    title: 'Stop at each stage and scope permissions',
    lang: 'yaml',
    code: 'permissions:\n  contents: read\n  id-token: write\nsteps:\n  - run: gitleaks detect --no-git\n  - run: npm audit --audit-level=high\n  - run: cosign sign --yes $IMAGE\n  - run: kubectl apply -f k8s/ # approved environment token',
    note: 'Checks fail the build, artifacts are signed, and deploys use short-lived scoped credentials.',
  },
  limits: [
    'Scanners are strong on known patterns and weak on design flaws and novel attacks.',
    'An SBOM improves visibility but is useless without remediation (update or isolate).',
    'Scoped CI permissions still leave build scripts and dependencies exposed.',
    'Too many alerts get ignored; priority and ownership must be assigned.',
  ],
  references: [
    { title: 'NIST SP 800-218 — Secure Software Development Framework', url: 'https://csrc.nist.gov/pubs/sp/800/218/final', source: 'NIST' },
    { title: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/', source: 'その他' },
    { title: 'OWASP — CI/CD Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
