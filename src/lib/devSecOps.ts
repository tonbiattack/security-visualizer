export const PIPELINE_STAGES = ['code', 'build', 'artifact', 'deploy', 'runtime', 'monitor'] as const;
export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export interface PipelineControls {
  secretScan: boolean;
  dependencyScan: boolean;
  signedArtifact: boolean;
  leastPrivilegeDeploy: boolean;
  runtimeDetection: boolean;
  alerting: boolean;
}

export const PIPELINE_DEFAULTS: PipelineControls = {
  secretScan: false,
  dependencyScan: false,
  signedArtifact: false,
  leastPrivilegeDeploy: false,
  runtimeDetection: false,
  alerting: false,
};

export interface PipelineFinding {
  stage: PipelineStage;
  id: string;
  severity: 'high' | 'medium' | 'low';
  ja: string;
  en: string;
}

export function reviewPipeline(controls: PipelineControls): { findings: PipelineFinding[]; level: 'ok' | 'warn' | 'risk' } {
  const findings: PipelineFinding[] = [];
  if (!controls.secretScan) findings.push({ stage: 'code', id: 'secret', severity: 'high', ja: 'コードと履歴の秘密情報検査が無く、鍵の混入に気づけません。', en: 'No secret scanning in code or history, so leaked keys go unnoticed.' });
  if (!controls.dependencyScan) findings.push({ stage: 'build', id: 'deps', severity: 'high', ja: '依存の既知脆弱性とライセンスを検査していません。', en: 'Known vulnerabilities and licences in dependencies are not checked.' });
  if (!controls.signedArtifact) findings.push({ stage: 'artifact', id: 'signature', severity: 'medium', ja: '成果物に署名が無く、改ざんと差し替えを検出できません。', en: 'Artifacts are unsigned, so tampering and substitution go undetected.' });
  if (!controls.leastPrivilegeDeploy) findings.push({ stage: 'deploy', id: 'deploy', severity: 'high', ja: 'デプロイ権限が広く、CI から本番へ何でも変更できます。', en: 'Deploy permissions are broad, so CI can change anything in production.' });
  if (!controls.runtimeDetection) findings.push({ stage: 'runtime', id: 'runtime', severity: 'high', ja: '実行時の検知が無く、侵害後の挙動を把握できません。', en: 'No runtime detection, so post-compromise behaviour is invisible.' });
  if (!controls.alerting) findings.push({ stage: 'monitor', id: 'alert', severity: 'medium', ja: '検知しても通知・対応の経路がありません。', en: 'Even when detected, there is no alerting or response path.' });
  const high = findings.some((f) => f.severity === 'high');
  return { findings, level: high ? 'risk' : findings.length ? 'warn' : 'ok' };
}

export const STAGE_LABELS_JA: Record<PipelineStage, string> = {
  code: 'コード',
  build: 'ビルド',
  artifact: '成果物',
  deploy: 'デプロイ',
  runtime: '実行時',
  monitor: '監視',
};
export const STAGE_LABELS_EN: Record<PipelineStage, string> = {
  code: 'Code',
  build: 'Build',
  artifact: 'Artifact',
  deploy: 'Deploy',
  runtime: 'Runtime',
  monitor: 'Monitor',
};
