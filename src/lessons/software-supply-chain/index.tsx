import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import {
  DEFAULT_SPEC,
  assessSupplyChain,
  type SupplyChainSpec,
} from '../../lib/supplyChain';

interface Switches {
  pinning: boolean;
  signature: boolean;
  provenance: boolean;
  lockfile: boolean;
  sbom: boolean;
  isolated: boolean;
}

const DEFAULTS: Switches = {
  pinning: false,
  signature: false,
  provenance: false,
  lockfile: false,
  sbom: false,
  isolated: false,
};

function buildSpec(switches: Switches): SupplyChainSpec {
  return {
    ...DEFAULT_SPEC,
    dependencies: DEFAULT_SPEC.dependencies.map((dep) =>
      dep.lookalikeOf
        ? { ...dep, signature: switches.signature, provenance: switches.provenance }
        : { ...dep, pinned: switches.pinning && dep.name !== 'left-pad-utils', signature: switches.signature, provenance: switches.provenance },
    ),
    lockfileCommitted: switches.lockfile,
    sbomGenerated: switches.sbom,
    buildIsolated: switches.isolated,
  };
}

export function SupplyChainDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [switches, setSwitches] = useState<Switches>(DEFAULTS);
  const result = useMemo(() => assessSupplyChain(buildSpec(switches)), [switches]);

  const labels: Record<keyof Switches, [string, string]> = {
    pinning: ['バージョンを固定（^ を使わない）', 'Pin versions (no ^ ranges)'],
    signature: ['依存の署名を検証', 'Verify dependency signatures'],
    provenance: ['来歴（attestation）を検証', 'Verify provenance attestations'],
    lockfile: ['ロックファイルをコミット', 'Commit the lockfile'],
    sbom: ['SBOM を生成', 'Generate an SBOM'],
    isolated: ['ビルドを隔離', 'Isolate the build'],
  };

  return (
    <DemoFrame
      title={en ? 'See which supply-chain checks still fail' : '何を確認しても、まだ残る弱点を見る'}
      intro={
        en
          ? 'The dependency graph is fixed and fictional. Toggle pinning, signatures, provenance, lockfile, SBOM and build isolation to see what remains unverified.'
          : '依存グラフは架空の固定データです。固定・署名・来歴・ロックファイル・SBOM・ビルド隔離を切り替えて、未確認のまま残るものを確かめます。'
      }
    >
      <div className="demo-grid">
        <div>
          <div className="field-grid">
            {(Object.keys(labels) as (keyof Switches)[]).map((key) => (
              <label key={key} className="check">
                <input
                  type="checkbox"
                  checked={switches[key]}
                  onChange={(event) => setSwitches((prev) => ({ ...prev, [key]: event.target.checked }))}
                />
                <span>{labels[key][en ? 1 : 0]}</span>
              </label>
            ))}
          </div>
        </div>
        <Verdict
          tone={result.level === 'ok' ? 'ok' : result.level === 'warn' ? 'warn' : 'bad'}
          tag={en ? 'Supply chain' : 'サプライチェーン'}
          title={
            result.level === 'risk'
              ? en ? 'High-severity findings remain' : '高重要度の指摘が残っています'
              : result.level === 'warn'
                ? en ? 'Only medium findings remain' : '中重要度の指摘だけが残っています'
                : en ? 'The listed checks pass' : '列挙した確認は満たされています'
          }
        >
          {result.findings.length === 0 ? (
            <p className="case-muted">{en ? 'No findings for these switches.' : 'この切り替えでは指摘はありません。'}</p>
          ) : (
            <ul className="stack">
              {result.findings.map((finding) => (
                <li key={finding.id}>
                  <strong style={{ color: finding.severity === 'high' ? 'var(--risk)' : 'var(--warn)' }}>
                    {finding.severity === 'high' ? (en ? 'High' : '高') : en ? 'Medium' : '中'}
                  </strong>{' '}
                  {en ? finding.titleEn : finding.titleJa}
                </li>
              ))}
            </ul>
          )}
        </Verdict>
      </div>
    </DemoFrame>
  );
}



const ja: Lesson = {
  slug: 'software-supply-chain',
  title: 'サプライチェーン攻撃・SBOM・来歴検証',
  category: 'appsec',
  summary:
    '依存とビルドの経路を、固定・署名・来歴・SBOM・隔離でどこまで確認できるかを、架空の依存グラフで確かめる教材です。',
  tags: ['サプライチェーン', 'SBOM', 'SLSA', '来歴', '依存', 'lockfile'],
  overview: [
    'アプリが直接書いたコードより、取り込んだ依存とビルドの経路の方が大きく、見えにくくなっています。',
    '依存は「動くから」採用されますが、配布元の乗っ取り・似た名前の偽物・ビルド時の差し替えは、アプリのコードを一行も変えずに成立します。',
    '誰が何を作り、どの版が入り、どこまで影響するのかを、署名・来歴・SBOM・ロックファイルで確かめます。',
  ],
  conditions: [
    'lockfile をコミットしておらず、CI と手元で別の版が解決される。',
    '`^1.2.0` のような範囲指定で、レビューされない更新がそのまま入る。',
    '`lodahs` のような似た名前のパッケージを、正規のものと同様に取り込む。',
    '依存の署名や来歴（誰が・どのソースから・どのビルドで作ったか）を検証していない。',
    'SBOM を生成・保存しておらず、影響範囲を後から追えない。',
    'ビルドが隔離されておらず、依存のインストールスクリプトがビルド環境の資格情報に触れる。',
  ],
  impact: [
    '侵害された依存が、アプリの認証情報や利用者のデータに到達します。',
    '似た名前の偽パッケージが、正規のものと同じように動きながら情報を送ります。',
    'ビルド時の差し替えで、配布物だけが改ざんされます（ソースは無傷に見えます）。',
    '影響範囲が分からず、どの版からどの顧客に影響したかを説明できません。',
  ],
  mechanism: {
    caption: '依存の選択 → レジストリ → ロックファイル → ビルド → 配布',
    steps: [
      { from: 'user', to: 'client', label: '依存を選ぶ', detail: '名前・配布元・メンテナ・来歴を確認する。' },
      { from: 'client', to: 'server', label: '取得', detail: 'レジストリから取得する。署名と来歴を検証する地点。' },
      { from: 'server', to: 'attacker', label: '偽の依存', detail: '似た名前・乗っ取られた配布元だと、ここで別物が入る。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'ビルド', detail: '差し替え・スクリプト実行で、成果物や資格情報に触れる。', tone: 'bad' },
      { from: 'network', to: 'user', label: '配布', detail: 'SBOM と来歴が無いと、影響範囲を追えない。', tone: 'bad' },
    ],
  },
  demo: {
    title: '何を確認しても、まだ残る弱点を見る',
    intro: '固定・署名・来歴・ロックファイル・SBOM・ビルド隔離を切り替えて、未確認のまま残るものを確かめます。',
    Component: SupplyChainDemo,
  },
  badCode: {
    title: '範囲指定のまま、確認なしで取り込む',
    lang: 'json',
    code: `{\n  "dependencies": {\n    "left-pad-utils": "^1.2.0",\n    "lodahs": "4.17.21"\n  }\n}\n// lockfile はコミットしていない`,
    note: '再ビルドのたびに別の版が入り、似た名前の依存が紛れても気づきません。',
  },
  goodCode: {
    title: '固定・検証・来歴をセットにする',
    lang: 'bash',
    code: `# 依存の導入時に確認する\nnpm view left-pad-utils dist.integrity\ncosign verify-blob --signature left-pad-utils.sig left-pad-utils.tgz\nslsa-verifier verify-artifact left-pad-utils.tgz \\\n  --provenance-path provenance.intoto.jsonl \\\n  --source-uri github.com/example/left-pad-utils\n\n# 生成と保存\nsyft . -o spdx-json > sbom.spdx.json`,
    note: '版の固定に加え、署名・来歴・SBOM を CI で確認します。',
  },
  limits: [
    '固定・署名・来歴・SBOM を満たしても、依存自体の脆弱性やロジックの誤りは残ります。',
    '来歴は「誰が作ったか」を保証しますが、その人が信頼できるかは別の判断です。',
    'SBOM は部品表であり、安全であることの証明ではありません。',
    '許可リストは運用が重くなると形骸化します。更新と例外の手順を決めておきます。',
  ],
  references: [
    { title: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/', source: 'その他' },
    { title: 'SPDX', url: 'https://spdx.dev/', source: 'その他' },
    { title: 'CycloneDX', url: 'https://cyclonedx.org/', source: 'その他' },
    { title: 'OWASP SCVS (Software Component Verification Standard)', url: 'https://owasp.org/www-project-software-component-verification-standard/', source: 'OWASP' },
  ],
  related: ['dependency-risk', 'defense-in-depth', 'secrets-management'],
  issue: 72,
  minutes: 15,
};

const en: Lesson = {
  slug: 'software-supply-chain',
  title: 'Supply chain attacks, SBOMs and provenance',
  category: 'appsec',
  summary:
    'Check how far pinning, signatures, provenance, SBOMs and isolation protect the dependency and build path, using a fixed fictional dependency graph.',
  tags: ['supply chain', 'SBOM', 'SLSA', 'provenance', 'dependencies', 'lockfile'],
  overview: [
    'More code arrives through dependencies and build paths than through the app itself, and it is harder to see.',
    'Dependencies are adopted because they work, but a compromised publisher, a lookalike name or a build-time swap needs no change to your code.',
    'Use signatures, provenance, SBOMs and lockfiles to check who built what, which version is present and how far impact reaches.',
  ],
  conditions: [
    'The lockfile is not committed, so CI and local machines resolve different versions.',
    'Ranges such as `^1.2.0` pull non-breaking updates that review never sees.',
    'A lookalike package such as `lodahs` is adopted like the real one.',
    'Dependency signatures and provenance (who built the artifact, from which source, in which build) are not verified.',
    'No SBOM is generated or stored, so impact cannot be traced later.',
    'The build is not isolated, so install scripts reach build credentials.',
  ],
  impact: [
    'A compromised dependency reaches application credentials and user data.',
    'A lookalike package behaves like the real one while sending data elsewhere.',
    'A build-time swap tampers with the artifact while the source looks untouched.',
    'Without impact data, you cannot say which versions affected which customers.',
  ],
  mechanism: {
    caption: 'Choose a dependency → registry → lockfile → build → distribution',
    steps: [
      { from: 'user', to: 'client', label: 'Choose', detail: 'Check name, publisher, maintainers and provenance.' },
      { from: 'client', to: 'server', label: 'Fetch', detail: 'Pull from the registry — the point to verify signatures and provenance.' },
      { from: 'server', to: 'attacker', label: 'Fake dependency', detail: 'A lookalike name or a compromised publisher substitutes a different package.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Build', detail: 'A swap or install script touches artifacts and credentials.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Distribute', detail: 'Without SBOMs and provenance, impact cannot be traced.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'See which supply-chain checks still fail',
    intro: 'Toggle pinning, signatures, provenance, lockfile, SBOM and build isolation to see what remains unverified.',
    Component: SupplyChainDemo,
  },
  badCode: {
    title: 'Ranges and no verification',
    lang: 'json',
    code: `{\n  "dependencies": {\n    "left-pad-utils": "^1.2.0",\n    "lodahs": "4.17.21"\n  }\n}\n// the lockfile is not committed`,
    note: 'Every rebuild can bring a different version, and a lookalike dependency goes unnoticed.',
  },
  goodCode: {
    title: 'Pin, verify and record provenance together',
    lang: 'bash',
    code: `# check when adding a dependency\nnpm view left-pad-utils dist.integrity\ncosign verify-blob --signature left-pad-utils.sig left-pad-utils.tgz\nslsa-verifier verify-artifact left-pad-utils.tgz \\\n  --provenance-path provenance.intoto.jsonl \\\n  --source-uri github.com/example/left-pad-utils\n\n# generate and store\nsyft . -o spdx-json > sbom.spdx.json`,
    note: 'Pin versions and check signatures, provenance and SBOMs in CI.',
  },
  limits: [
    'Pinning, signatures, provenance and SBOMs do not remove vulnerabilities or logic errors in the dependency.',
    'Provenance proves who built the artifact, not whether that party is trustworthy.',
    'An SBOM is a parts list, not a safety proof.',
    'Allowlists decay when upkeep is heavy. Define update and exception procedures.',
  ],
  references: [
    { title: 'SLSA — Supply-chain Levels for Software Artifacts', url: 'https://slsa.dev/', source: 'その他' },
    { title: 'SPDX', url: 'https://spdx.dev/', source: 'その他' },
    { title: 'CycloneDX', url: 'https://cyclonedx.org/', source: 'その他' },
    { title: 'OWASP SCVS (Software Component Verification Standard)', url: 'https://owasp.org/www-project-software-component-verification-standard/', source: 'OWASP' },
  ],
  related: ['dependency-risk', 'defense-in-depth', 'secrets-management'],
  issue: 72,
  minutes: 15,
};

export const lessonJa = ja;
export const lessonEn = en;

export default ja;
