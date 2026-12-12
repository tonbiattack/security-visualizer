const BASE = '/var/www/files';

export type Lang = 'ja' | 'en';

export interface SampleFile {
  path: string;
  visibility: 'public' | 'private';
  content: string;
}

export const SAMPLE_FILES: SampleFile[] = [
  {
    path: `${BASE}/readme.txt`,
    visibility: 'public',
    content: '社内マニュアルのサンプルです。\n- 経費精算の締め切りは毎月25日\n- 申請はポータルから',
  },
  {
    path: `${BASE}/guide.txt`,
    visibility: 'public',
    content: '公開用の利用ガイド（サンプル）。',
  },
  {
    path: `${BASE}/../app/config.yml`,
    visibility: 'private',
    content: 'database:\n  host: db.internal\n  user: app\n  password: demo-not-a-real-secret\n',
  },
  {
    path: '/etc/passwd',
    visibility: 'private',
    content: 'root:x:0:0:root:/root:/bin/sh\napp:x:1000:1000:app:/home/app:/bin/sh\n',
  },
  {
    path: `${BASE}/../private/customers.csv`,
    visibility: 'private',
    content: 'id,name,email\n1,山田, yamada@example.com\n2,佐藤, sato@example.com',
  },
];

export type PathPolicy = 'none' | 'normalize' | 'allowlist';

export interface TraversalResult {
  input: string;
  fullPath: string;
  canonicalPath: string | null;
  file: SampleFile | null;
  blocked: boolean;
  blockedBy: 'none' | 'normalization' | 'allowlist';
  explanation: string;
}

function normalizePath(path: string): string {
  const segments: string[] = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      segments.pop();
      continue;
    }
    segments.push(part);
  }
  return `/${segments.join('/')}`;
}

function lookup(canonical: string): SampleFile | null {
  const target = normalizePath(canonical);
  for (const file of SAMPLE_FILES) {
    const normalized = normalizePath(file.path);
    if (target === normalized) return file;
  }
  return null;
}

function message(lang: Lang, ja: string, en: string): string {
  return lang === 'en' ? en : ja;
}

export function evaluateTraversal(input: string, policy: PathPolicy, lang: Lang = 'ja'): TraversalResult {
  let decoded = input;
  try {
    decoded = decodeURIComponent(input);
  } catch {
    decoded = input;
  }
  const normalizedInput = decoded.replace(/\\/g, '/').replace(/^\/+/, '');
  const fullPath = `${BASE}/${normalizedInput}`;

  if (policy === 'none') {
    const file = lookup(fullPath);
    return {
      input,
      fullPath,
      canonicalPath: fullPath,
      file,
      blocked: file === null,
      blockedBy: 'none',
      explanation: file
        ? message(
            lang,
            '入力に `../` をそのまま連結しているため、基準ディレクトリの外にあるファイルへ到達しています。',
            'The input is concatenated as-is, so `../` reaches a file outside the base directory.',
          )
        : message(
            lang,
            'そのパスにはファイルがありません（基準ディレクトリの外へは解決されていません）。',
            'There is no file at that path (it does not resolve outside the base directory).',
          ),
    };
  }

  const canonicalPath = normalizePath(fullPath);

  if (policy === 'normalize') {
    const file = lookup(canonicalPath);
    return {
      input,
      fullPath,
      canonicalPath,
      file,
      blocked: !canonicalPath.startsWith(`${BASE}/`),
      blockedBy: canonicalPath.startsWith(`${BASE}/`) ? 'none' : 'normalization',
      explanation: canonicalPath.startsWith(`${BASE}/`)
        ? message(
            lang,
            'パスを正規化したうえで基準ディレクトリの内側であることを確認しています。',
            'The path is normalized and then checked to be inside the base directory.',
          )
        : message(
            lang,
            '正規化した結果、基準ディレクトリの外になったため読み込みを拒否しています。',
            'Normalization leaves the base directory, so the read is rejected.',
          ),
    };
  }

  if (!canonicalPath.startsWith(`${BASE}/`)) {
    return {
      input,
      fullPath,
      canonicalPath,
      file: null,
      blocked: true,
      blockedBy: 'allowlist',
      explanation: message(
        lang,
        '正規化後に基準ディレクトリの外に出たため拒否しています。',
        'Normalization moves the path outside the base directory, so it is rejected.',
      ),
    };
  }

  const allowedExtension = /\.(txt|md)$/i.test(canonicalPath);
  if (!allowedExtension) {
    return {
      input,
      fullPath,
      canonicalPath,
      file: null,
      blocked: true,
      blockedBy: 'allowlist',
      explanation: message(
        lang,
        '読み込める拡張子（.txt / .md）の許可リストに一致しないため拒否しています。',
        'The extension is not in the allowlist (.txt / .md), so the read is rejected.',
      ),
    };
  }

  const file = lookup(canonicalPath);
  return {
    input,
    fullPath,
    canonicalPath,
    file,
    blocked: file === null,
    blockedBy: 'none',
    explanation: file
      ? message(
          lang,
          '基準ディレクトリ内かつ許可された拡張子のファイルだけを返しています。',
          'Only files inside the base directory with an allowed extension are returned.',
        )
      : message(lang, '許可された範囲にファイルがありません。', 'There is no file inside the allowed range.'),
  };
}

export const TRAVERSAL_EXAMPLES = [
  { label: '通常のファイル', labelEn: 'A normal file', value: 'readme.txt' },
  { label: '1階層上へ', labelEn: 'One level up', value: '../app/config.yml' },
  { label: 'さらに上へ', labelEn: 'Further up', value: '../../../etc/passwd' },
  { label: 'URL エンコード', labelEn: 'URL encoded', value: '%2e%2e%2fapp%2fconfig.yml' },
  { label: '絶対パス風', labelEn: 'Absolute-looking', value: '....//....//etc/passwd' },
];
