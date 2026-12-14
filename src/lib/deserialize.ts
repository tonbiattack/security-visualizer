export interface DeserializeSettings {
  untrustedInput: boolean;
  classAllowlist: boolean;
  signedPayload: boolean;
  jsonOnly: boolean;
  sizeCap: boolean;
  versionPinned: boolean;
}

export type DeserializeSeverity = 'high' | 'medium' | 'low';

export interface DeserializeFinding {
  id: string;
  severity: DeserializeSeverity;
  ja: string;
  en: string;
}

export interface DeserializeResult {
  gadgetPossible: boolean;
  findings: DeserializeFinding[];
  level: 'risk' | 'warn' | 'ok';
}

export const DESERIALIZE_DEFAULTS: DeserializeSettings = {
  untrustedInput: true,
  classAllowlist: false,
  signedPayload: false,
  jsonOnly: false,
  sizeCap: false,
  versionPinned: false,
};

export function reviewDeserialization(s: DeserializeSettings): DeserializeResult {
  const findings: DeserializeFinding[] = [];
  const add = (id: string, severity: DeserializeSeverity, ja: string, en: string) => findings.push({ id, severity, ja, en });
  const gadgetPossible = s.untrustedInput && !s.classAllowlist && !s.jsonOnly;
  if (gadgetPossible) {
    add('gadget', 'high', '信頼できないデータを、任意のクラス・型で復元できる。ガジェット連鎖で任意コード実行につながります。', 'Untrusted data is rebuilt with arbitrary classes and types, enabling gadget chains that end in code execution.');
  }
  if (s.untrustedInput && !s.signedPayload) {
    add('integrity', 'medium', 'データの署名・整合性を確認せず、改ざんされた直列化データを受け入れます。', 'No signature or integrity check, so tampered payloads are accepted.');
  }
  if (!s.sizeCap) {
    add('size', 'low', 'サイズ上限が無く、巨大な入力でメモリを枯渇させられます。', 'No size cap, so huge inputs can exhaust memory.');
  }
  if (!s.versionPinned) {
    add('version', 'low', '形式のバージョンが固定されておらず、古い危険な形式も受け入れます。', 'The format version is not pinned, so old dangerous formats are accepted.');
  }
  const level: DeserializeResult['level'] = gadgetPossible ? 'risk' : findings.length ? 'warn' : 'ok';
  return { gadgetPossible, findings, level };
}
