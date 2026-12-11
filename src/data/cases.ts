/**
 * 公開情報をもとにした事故ケースの要約。
 *
 * ルール:
 * - 特定の組織・個人・時期を断定しない（公開資料から読み取れる範囲だけを書く）。
 * - 「何が起きたか」「なぜ起きたか」「どの教材に対応するか」を分けて書く。
 * - 推測は unknown として残し、事実と混ぜない。
 * - 実際の攻撃手順・再現コードは載せない。
 * - 英語文は同じ事実関係を保ち、断定を強めない。
 */

export interface CaseText {
  title: string;
  whatHappened: string;
  whyItHappened: string;
  confirmed: string;
  unknown: string;
  takeaway: string;
}

export interface CaseStudy extends CaseText {
  id: string;
  lessonSlug: string;
  sources: { label: string; url: string }[];
  en: CaseText;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'sql-leak',
    title: '入力値の組み立てミスから、DB 全体が読まれた事例',
    whatHappened:
      '検索画面の入力が SQL 文にそのまま連結され、攻撃者が条件を書き換えて別テーブルの内容を取得できたと報告されている事例。',
    whyItHappened: 'SQL 文の組み立てに文字列連結を使い、入力値を「データ」ではなく「命令の一部」として扱っていた。',
    lessonSlug: 'sql-injection',
    sources: [{ label: 'OWASP: SQL Injection', url: 'https://owasp.org/www-community/attacks/SQL_Injection' }],
    confirmed: 'OWASP の公開資料で、文字列連結による SQLi の成立条件と対策が説明されている。',
    unknown: '個別事例の被害件数・原因コードの詳細は、この要約では確認していない。',
    takeaway: 'プレースホルダを使い、DB の権限も最小にする。WAF だけでは原因は消えない。',
    en: {
      title: 'A flaw in building input values let an attacker read the whole database',
      whatHappened:
        'A reported case where input from a search screen was concatenated straight into SQL, so an attacker could rewrite the condition and read another table.',
      whyItHappened:
        'The query was assembled with string concatenation, treating input as part of the command rather than as data.',
      confirmed: 'OWASP public material explains how concatenation causes SQL injection and how to prevent it.',
      unknown: 'The number of affected records and the exact faulty code are not confirmed in this summary.',
      takeaway: 'Use placeholders and keep database privileges minimal. A WAF alone does not remove the cause.',
    },
  },
  {
    id: 'idor-docs',
    title: 'URL の ID を変えるだけで他人の書類が見えた事例',
    whatHappened: '書類の参照 URL に連番の ID が使われ、ログイン済みの利用者が ID を変えると他人の書類を取得できたという報告。',
    whyItHappened: 'ログイン確認はあったが、その資源を触ってよいかの所有者確認が無かった。',
    lessonSlug: 'session-idor',
    sources: [{ label: 'OWASP: Insecure Direct Object Reference', url: 'https://owasp.org/www-project-top-ten/' }],
    confirmed: 'OWASP Top 10 で、認可の欠如として IDOR が扱われている。',
    unknown: '個別の実装・修正内容の詳細は確認していない。',
    takeaway: '認証と認可は別。資源ごとに所有者と権限を確認する。',
    en: {
      title: 'Changing an ID in the URL exposed other people’s documents',
      whatHappened:
        'A report that document URLs used sequential IDs, so a signed-in user could change the ID and retrieve someone else’s document.',
      whyItHappened: 'The app checked sign-in but not whether the user was allowed to touch that particular resource.',
      confirmed: 'OWASP Top 10 treats IDOR as a failure of authorization.',
      unknown: 'The implementation details and the fix are not confirmed.',
      takeaway: 'Authentication and authorization are separate. Check ownership and permissions per resource.',
    },
  },
  {
    id: 'ssrf-metadata',
    title: '画像 URL の取得機能から、クラウドの内部情報に到達した事例',
    whatHappened: '外部 URL を取得する機能に任意の URL を渡せ、クラウドのメタデータサービスへ到達できたと報告されている事例。',
    whyItHappened: '取得先 URL の検証が弱く、内部向けアドレスやリダイレクト先を制限していなかった。',
    lessonSlug: 'ssrf',
    sources: [{ label: 'OWASP: Server Side Request Forgery', url: 'https://owasp.org/www-community/attacks/Server_Side_Request_Forgery' }],
    confirmed: 'OWASP の公開資料で、内部サービスへの到達が SSRF の本質と説明されている。',
    unknown: '個別クラウドの設定や被害範囲は確認していない。',
    takeaway: '取得先を許可リスト化し、内部レンジとリダイレクトを塞ぐ。検知だけでは原因は残る。',
    en: {
      title: 'An image-fetch feature reached cloud instance metadata',
      whatHappened:
        'A reported case where a feature that fetches external URLs accepted any URL and could reach the cloud metadata service.',
      whyItHappened: 'The destination URL was weakly validated, and internal addresses and redirect targets were not restricted.',
      confirmed: 'OWASP public material describes reaching internal services as the essence of SSRF.',
      unknown: 'The specific cloud configuration and the extent of exposure are not confirmed.',
      takeaway: 'Allowlist destinations and close off internal ranges and redirects. Detection alone leaves the cause.',
    },
  },
  {
    id: 'redirect-phish',
    title: '正規サイトのリダイレクトが、偽ログイン画面への踏み台に使われた事例',
    whatHappened: '戻り先 URL を自由に指定できるリダイレクト機能が、攻撃者の用意した偽サイトへ利用者を送るために使われたという報告。',
    whyItHappened: '遷移先の検証が無く、正規ドメインから出発するため利用者が偽サイトだと気づきにくかった。',
    lessonSlug: 'open-redirect',
    sources: [{ label: 'OWASP: Unvalidated Redirects and Forwards', url: 'https://owasp.org/www-community/vulnerabilities/Unvalidated_Redirects_and_Forwards_Cheat_Sheet' }],
    confirmed: 'OWASP の Cheat Sheet で、遷移先の許可リスト化が対策として示されている。',
    unknown: '個別のフィッシング被害数は確認していない。',
    takeaway: '遷移先は固定か許可リストで選ぶ。相対パスだけを許可するのも有効。',
    en: {
      title: 'A redirect on a legitimate site became a stepping stone to a fake login page',
      whatHappened:
        'A report that a redirect feature accepted an arbitrary return URL and was used to send users to an attacker-controlled site.',
      whyItHappened: 'The destination was not validated, and starting from the legitimate domain made the fake site harder to spot.',
      confirmed: 'The OWASP Cheat Sheet lists allowlisting destinations as the control.',
      unknown: 'The number of phishing victims is not confirmed.',
      takeaway: 'Fix the destination or choose it from an allowlist. Allowing only relative paths also works.',
    },
  },
  {
    id: 'session-fixation',
    title: 'ログイン後もセッション ID が変わらず、乗っ取りが成立した事例',
    whatHappened: 'ログイン前後に同じセッション ID を使い続けたため、攻撃者が用意した ID を利用者に使わせることでログイン後の権限を奪えたという報告。',
    whyItHappened: 'ログイン成功時にセッション ID を再発行していなかった。',
    lessonSlug: 'session-fixation',
    sources: [{ label: 'OWASP: Session Fixation', url: 'https://owasp.org/www-community/attacks/Session_fixation' }],
    confirmed: 'OWASP の公開資料で、ログイン時の ID 再発行が対策とされている。',
    unknown: '個別の実装・検知の有無は確認していない。',
    takeaway: 'ログイン成功時に ID を再発行し、Cookie の属性も合わせて設定する。',
    en: {
      title: 'The session ID survived sign-in, which enabled session hijacking',
      whatHappened:
        'A report that the same session ID was kept before and after sign-in, so an attacker who made a user use a chosen ID could take over the signed-in session.',
      whyItHappened: 'A new session ID was not issued when sign-in succeeded.',
      confirmed: 'OWASP public material lists re-issuing the ID at sign-in as the control.',
      unknown: 'The implementation and whether detection existed are not confirmed.',
      takeaway: 'Re-issue the ID on successful sign-in and set the cookie attributes at the same time.',
    },
  },
  {
    id: 'cors-credentials',
    title: 'CORS の設定ミスで、別サイトから認証済み API を読まれた事例',
    whatHappened: '任意のオリジンを許可し、資格情報付きのリクエストを許したため、別サイトのスクリプトが利用者の代わりに API の応答を読めたという報告。',
    whyItHappened: 'オリジンの反射と資格情報の許可を組み合わせていた。',
    lessonSlug: 'same-origin-cors',
    sources: [{ label: 'OWASP: CORS', url: 'https://owasp.org/www-community/attacks/CORS_OriginHeaderScrutiny' }],
    confirmed: 'OWASP の公開資料で、オリジンの許可リスト化と資格情報の扱いが説明されている。',
    unknown: '個別のブラウザ実装差異や被害範囲は確認していない。',
    takeaway: '許可するオリジンを列挙し、資格情報付きのワイルドカード許可を避ける。',
    en: {
      title: 'A CORS misconfiguration let another site read an authenticated API',
      whatHappened:
        'A report that any origin was allowed together with credentialed requests, so a script on another site could read API responses as the user.',
      whyItHappened: 'Reflecting the origin was combined with allowing credentials.',
      confirmed: 'OWASP public material explains origin allowlisting and the handling of credentials.',
      unknown: 'Browser implementation differences and the extent of exposure are not confirmed.',
      takeaway: 'Enumerate the allowed origins and avoid wildcard allowances with credentials.',
    },
  },
];

export function caseById(id: string): CaseStudy | undefined {
  return CASE_STUDIES.find((entry) => entry.id === id);
}
