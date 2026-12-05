import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'network',
    label: '通信の保護',
    short: '通信',
    description: 'HTTP と HTTPS、TLS の役割、盗聴と改ざんの起きる場所を扱います。',
  },
  {
    id: 'crypto',
    label: '暗号技術',
    short: '暗号',
    description: '共通鍵・公開鍵・電子署名・ハッシュの違いを、実際の計算で確かめます。',
  },
  {
    id: 'browser',
    label: 'ブラウザの防御',
    short: 'ブラウザ',
    description: '同一オリジンポリシー、CORS、CSP、iframe による埋め込み制限を扱います。',
  },
  {
    id: 'cookie',
    label: 'Cookie と状態',
    short: 'Cookie',
    description: 'Secure・HttpOnly・SameSite が、どの場面で Cookie を守るのかを整理します。',
  },
  {
    id: 'appsec',
    label: 'Web アプリの脆弱性',
    short: '脆弱性',
    description: 'XSS・CSRF・SQLインジェクション・SSRF の成立条件と、対策の考え方を扱います。',
  },
  {
    id: 'auth',
    label: '認証と認可',
    short: '認証',
    description: 'セッション、JWT、OAuth 2.0 と PKCE、オブジェクト単位の認可を扱います。',
  },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

export function categoryOf(id: Category['id']): Category {
  const category = CATEGORY_MAP.get(id);
  if (!category) throw new Error(`unknown category: ${id}`);
  return category;
}
