export interface Dependency {
  name: string;
  version: string;
  pinned: boolean;
  signature: boolean;
  provenance: boolean;
  lookalikeOf?: string;
}

export interface SupplyChainSpec {
  dependencies: Dependency[];
  lockfileCommitted: boolean;
  sbomGenerated: boolean;
  buildIsolated: boolean;
}

export const DEPENDENCIES: Dependency[] = [
  { name: 'left-pad-utils', version: '^1.2.0', pinned: false, signature: false, provenance: false },
  { name: 'lodahs', version: '4.17.21', pinned: true, signature: false, provenance: false, lookalikeOf: 'lodash' },
  { name: 'express', version: '4.19.2', pinned: true, signature: true, provenance: true },
  { name: 'internal-auth-sdk', version: '2.0.1', pinned: true, signature: true, provenance: false },
];

export const DEFAULT_SPEC: SupplyChainSpec = {
  dependencies: DEPENDENCIES,
  lockfileCommitted: false,
  sbomGenerated: false,
  buildIsolated: false,
};

export interface SupplyFinding {
  id: string;
  severity: 'high' | 'medium';
  titleJa: string;
  titleEn: string;
}

export function assessSupplyChain(spec: SupplyChainSpec): { findings: SupplyFinding[]; level: 'ok' | 'warn' | 'risk' } {
  const findings: SupplyFinding[] = [];
  for (const dep of spec.dependencies) {
    if (!dep.pinned) {
      findings.push({
        id: `unpinned-${dep.name}`,
        severity: 'high',
        titleJa: `${dep.name} のバージョンが固定されていません（^ など。再ビルドで別の版が入ります）`,
        titleEn: `${dep.name} is not pinned (^ and similar let a rebuild pick another version)`,
      });
    }
    if (!dep.signature) {
      findings.push({
        id: `unsigned-${dep.name}`,
        severity: 'medium',
        titleJa: `${dep.name} の署名を検証していません`,
        titleEn: `${dep.name} has no verified signature`,
      });
    }
    if (!dep.provenance) {
      findings.push({
        id: `provenance-${dep.name}`,
        severity: 'medium',
        titleJa: `${dep.name} の来歴（誰がどのソースから作ったか）を確認していません`,
        titleEn: `${dep.name} has no verified provenance`,
      });
    }
    if (dep.lookalikeOf) {
      findings.push({
        id: `lookalike-${dep.name}`,
        severity: 'high',
        titleJa: `${dep.name} は ${dep.lookalikeOf} と紛らわしい名前です（タイポスクワットの可能性）`,
        titleEn: `${dep.name} looks like ${dep.lookalikeOf} (possible typosquat)`,
      });
    }
  }
  if (!spec.lockfileCommitted) {
    findings.push({
      id: 'lockfile',
      severity: 'high',
      titleJa: 'ロックファイルがコミットされていません',
      titleEn: 'The lockfile is not committed',
    });
  }
  if (!spec.sbomGenerated) {
    findings.push({
      id: 'sbom',
      severity: 'medium',
      titleJa: 'SBOM を生成していません（部品表が無く、影響範囲を追えません）',
      titleEn: 'No SBOM is generated, so the component list and impact are unknown',
    });
  }
  if (!spec.buildIsolated) {
    findings.push({
      id: 'build',
      severity: 'medium',
      titleJa: 'ビルドが隔離されておらず、ビルド環境の資格情報に依存が触れます',
      titleEn: 'The build is not isolated, so dependencies can reach build credentials',
    });
  }
  const level = findings.some((f) => f.severity === 'high') ? 'risk' : findings.length > 0 ? 'warn' : 'ok';
  return { findings, level };
}
