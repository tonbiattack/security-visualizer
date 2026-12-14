import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { DESERIALIZE_DEFAULTS, reviewDeserialization, type DeserializeSettings } from '../../lib/deserialize';

const CHECKS: [keyof DeserializeSettings, string, string][] = [
  ['untrustedInput', '外部から届くデータを復元する', 'Deserialize untrusted input'],
  ['classAllowlist', '許可したクラスだけ復元する', 'Allowlist classes'],
  ['signedPayload', '署名・整合性を検証する', 'Verify signature/integrity'],
  ['jsonOnly', 'JSON などデータ形式に限定', 'Restrict to JSON-like data'],
  ['sizeCap', 'サイズ上限を設ける', 'Cap input size'],
  ['versionPinned', '形式のバージョンを固定', 'Pin the format version'],
];

function DeserializeDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<DeserializeSettings>(DESERIALIZE_DEFAULTS);
  const result = useMemo(() => reviewDeserialization(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'What can a payload instantiate?' : 'ペイロードは何を作れるか'}
      intro={en ? 'A fictional object reader. Toggle the controls and watch the gadget chain open or close.' : '架空のオブジェクト復元です。対策でガジェット連鎖が開くか閉じるかを確認します。'}
    >
      <div className="demo-grid">
        <div className="field-grid">
          {CHECKS.map(([key, ja, enLabel]) => (
            <label key={key} className="check">
              <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.checked }))} />
              <span>{en ? enLabel : ja}</span>
            </label>
          ))}
        </div>
        <Verdict tone={result.gadgetPossible ? 'bad' : result.level === 'warn' ? 'warn' : 'ok'} tag={en ? 'Object' : 'オブジェクト'} title={result.gadgetPossible ? (en ? 'Chain possible' : '連鎖が可能') : (en ? 'Chain blocked' : '連鎖を遮断')}>
          <pre className="code__pre" style={{ marginTop: 0 }}>
            <code>{result.gadgetPossible
              ? 'rO0ABXNyABFqYXZh...  // Serializable\n  → readObject()\n  → Runtime.exec("curl attacker")'
              : en ? '{ "user": "alice", "plan": "pro" }  // data only' : '{ "user": "alice", "plan": "pro" }  // データのみ'}</code>
          </pre>
          <ul className="stack">
            {result.findings.map((f) => (
              <li key={f.id} style={{ color: f.severity === 'high' ? 'var(--risk)' : f.severity === 'medium' ? 'var(--warn)' : 'var(--ink-2)' }}>{en ? f.en : f.ja}</li>
            ))}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'unsafe-deserialization',
  category: 'appsec' as const,
  tags: ['デシリアライゼーション', 'ガジェットチェーン', '許可リスト', '署名', 'JSON'],
  related: ['xss', 'ssrf', 'dependency-risk'],
  issue: 80,
  minutes: 12,
  demo: { title: 'ペイロードは何を作れるか', intro: '復元の設定を切り替えて、任意クラスの生成が可能かを確認します。', Component: DeserializeDemo },
};

const ja: Lesson = {
  ...base,
  title: '安全でないデシリアライゼーション — データがコードになる',
  summary: '信頼できないデータを任意のクラスで復元すると、ガジェット連鎖で任意コード実行につながります。許可リスト・署名・データ形式で閉じます。',
  overview: [
    'デシリアライゼーションは、バイト列からオブジェクトを復元する処理です。',
    '復元時にクラスを指定できると、アプリのクラスを組み合わせた「ガジェット連鎖」で任意の処理を実行されます。',
    '対策は「信頼できないデータを、許可した型だけで、データとして読む」ことです。',
  ],
  conditions: [
    '外部から届いたデータを、任意のクラス・型で復元している。',
    'deserialize の結果を、型や値を検証せずに使っている。',
    '署名や整合性の確認が無く、改ざんされたデータを受け入れる。',
    'サイズ上限が無く、巨大な入力でメモリを枯渇させられる。',
  ],
  impact: [
    'サーバー上で任意のコマンドが実行されます。',
    '認証情報やファイルが読み出されます。',
    '内部ネットワークへの足場にされます。',
  ],
  mechanism: {
    caption: '入力 → 復元 → クラス生成 → ガジェット → 実行',
    steps: [
      { from: 'attacker', to: 'user', label: '送信', detail: '直列化したペイロードを送る。' },
      { from: 'user', to: 'client', label: '復元', detail: 'デシリアライザに渡す。' },
      { from: 'client', to: 'attacker', label: 'クラス生成', detail: 'ペイロード中のクラスを復元する。', tone: 'bad' },
      { from: 'client', to: 'network', label: '連鎖', detail: 'ガジェットが外部通信や実行を行う。', tone: 'bad' },
      { from: 'user', to: 'client', label: '制限', detail: '許可リスト・署名・JSON で閉じる。', tone: 'ok' },
    ],
  },
  badCode: {
    title: '任意のクラスで復元する（Java / Python 相当）',
    lang: 'text',
    code: '// 外部から届いた bytes をそのまま復元\nObjectInputStream in = new ObjectInputStream(request.getInputStream());\nObject o = in.readObject();\n// => 任意のクラスが生成され、readObject が走る',
    note: '入力が「データ」ではなく「命令」として扱われます。',
  },
  goodCode: {
    title: '許可リストと署名で、データとして読む',
    lang: 'text',
    code: '// 署名とサイズを確認し、許可した型だけ復元\nverifyHmac(body, header);\nif (body.length > MAX) reject();\nPayload p = jsonMapper.readValue(body, Payload.class); // 固定の型',
    note: '型を固定し、改ざんと巨大入力を先に弾きます。',
  },
  limits: [
    '許可リストは、復元できるクラスの組み合わせまで安全とは限りません。',
    'JSON でも、巨大なネストやプロトタイプ汚染など別のリスクがあります。',
    'ライブラリの既知の脆弱性は、依存の更新で別途対応します。',
  ],
  references: [
    { title: 'CWE-502: Deserialization of Untrusted Data', url: 'https://cwe.mitre.org/data/definitions/502.html', source: 'その他' },
    { title: 'OWASP — Deserialization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Unsafe deserialization — when data becomes code',
  summary: 'Rebuilding untrusted data with arbitrary classes enables gadget chains and code execution. Close it with allowlists, signatures and data formats.',
  overview: [
    'Deserialization rebuilds objects from bytes.',
    'When the format can choose classes, an attacker chains application classes into a gadget that executes arbitrary work.',
    'Defend by reading untrusted input as data, with allowlisted types only.',
  ],
  conditions: [
    'Untrusted input is rebuilt with arbitrary classes or types.',
    'The restored object is used without validating type or values.',
    'No signature or integrity check, so tampered payloads are accepted.',
    'No size cap, so huge inputs exhaust memory.',
  ],
  impact: [
    'Arbitrary command execution on the server.',
    'Credentials and files are read out.',
    'The host becomes a foothold into the internal network.',
  ],
  mechanism: {
    caption: 'Input → restore → class → gadget → execute',
    steps: [
      { from: 'attacker', to: 'user', label: 'Send', detail: 'Send a serialized payload.' },
      { from: 'user', to: 'client', label: 'Restore', detail: 'Hand it to the deserializer.' },
      { from: 'client', to: 'attacker', label: 'Class', detail: 'Instantiate classes named in the payload.', tone: 'bad' },
      { from: 'client', to: 'network', label: 'Chain', detail: 'The gadget performs network or exec work.', tone: 'bad' },
      { from: 'user', to: 'client', label: 'Constrain', detail: 'Close it with allowlists, signatures and JSON.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Restore with arbitrary classes (Java / Python equivalent)',
    lang: 'text',
    code: '// Restore bytes straight from the request\nObjectInputStream in = new ObjectInputStream(request.getInputStream());\nObject o = in.readObject();\n// => arbitrary classes are created and readObject runs',
    note: 'Input is treated as instructions, not data.',
  },
  goodCode: {
    title: 'Allowlist and signature, read as data',
    lang: 'text',
    code: '// Verify signature and size, then restore only the allowed type\nverifyHmac(body, header);\nif (body.length > MAX) reject();\nPayload p = jsonMapper.readValue(body, Payload.class); // fixed type',
    note: 'Pin the type and reject tampering and huge inputs first.',
  },
  limits: [
    'Allowlists do not make arbitrary class combinations safe.',
    'JSON has its own risks, such as deep nesting and prototype pollution.',
    'Known library flaws still need dependency updates.',
  ],
  references: [
    { title: 'CWE-502: Deserialization of Untrusted Data', url: 'https://cwe.mitre.org/data/definitions/502.html', source: 'その他' },
    { title: 'OWASP — Deserialization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html', source: 'OWASP' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
