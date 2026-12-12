export type SameSite = 'Strict' | 'Lax' | 'None';

export interface CookieAttributes {
  secure: boolean;
  httpOnly: boolean;
  sameSite: SameSite;
}

export type AccessMode = 'document.cookie' | 'link' | 'fetch' | 'img' | 'form-post';

export interface CookieContext {
  scheme: 'http' | 'https';
  /** リクエストが同一サイトかクロスサイトか。 */
  relation: 'same-site' | 'cross-site';
  access: AccessMode;
}

export interface CookieEvaluation {
  /** ブラウザが Cookie を保存したか。 */
  stored: boolean;
  /** そのリクエストで Cookie が送信されたか。 */
  sent: boolean;
  /** JavaScript から読めるか。 */
  jsReadable: boolean;
  severity: 'ok' | 'warn' | 'bad';
  summary: string;
  notes: string[];
}

export type Lang = 'ja' | 'en';

const NOTES_EN = {
  secureOnHttp:
    'A cookie with the Secure attribute is stored only over HTTPS (localhost is an exception in some browsers).',
  sameSiteNoneNeedsSecure:
    'SameSite=None requires Secure. Without Secure, recent browsers do not store the cookie.',
  sameSiteNoneAllowsCrossSite:
    'SameSite=None allows the cookie to be sent cross-site. Limit it to the cases that need it.',
  noHttpOnly: 'Without HttpOnly, an XSS bug can read the value from document.cookie.',
  laxCrossSite:
    'SameSite=Lax sends the cookie on cross-site top-level GET (link navigation), but not on images, fetch or form POST.',
  strictCrossSite: 'SameSite=Strict never attaches the cookie to cross-site requests.',
  crossSiteSent:
    'The cookie is sent cross-site, so do not rely on SameSite alone as CSRF protection.',
  documentCookie: 'document.cookie is not a request, so no "send" happens.',
};

const SUMMARY_EN = {
  notStored: 'The cookie was not stored. The combination does not meet the browser requirements.',
  jsReadable: 'Stored, and the value is readable from JavaScript (no HttpOnly).',
  jsNotReadable: 'Stored, and the value is not readable from JavaScript (HttpOnly).',
  sent: 'Stored, and the cookie was sent with this request.',
  notSent: 'Stored, but the cookie was not sent with this request.',
};

export function evaluateCookie(
  attrs: CookieAttributes,
  ctx: CookieContext,
  lang: Lang = 'ja',
): CookieEvaluation {
  const notes: string[] = [];
  let stored = true;

  if (attrs.secure && ctx.scheme === 'http') {
    stored = false;
    notes.push(
      lang === 'en'
        ? NOTES_EN.secureOnHttp
        : 'Secure 属性の Cookie は HTTPS でのみ保存されます（localhost はブラウザによって例外）。',
    );
  }

  if (attrs.sameSite === 'None' && !attrs.secure) {
    stored = false;
    notes.push(
      lang === 'en'
        ? NOTES_EN.sameSiteNoneNeedsSecure
        : 'SameSite=None は Secure が必須です。Secure が無いと最近のブラウザは保存しません。',
    );
  }

  if (attrs.sameSite === 'None') {
    notes.push(
      lang === 'en'
        ? NOTES_EN.sameSiteNoneAllowsCrossSite
        : 'SameSite=None はクロスサイトの送信を許可します。必要な場面だけに限定します。',
    );
  }

  if (!attrs.httpOnly) {
    notes.push(
      lang === 'en'
        ? NOTES_EN.noHttpOnly
        : 'HttpOnly が無いため、XSS が成立すると document.cookie から値を読めます。',
    );
  }

  const jsReadable = stored && !attrs.httpOnly;

  let sent = false;
  if (stored && ctx.access !== 'document.cookie') {
    if (ctx.relation === 'same-site') {
      sent = true;
    } else if (attrs.sameSite === 'None') {
      sent = true;
    } else if (attrs.sameSite === 'Lax') {
      // Lax はクロスサイトのトップレベル GET ナビゲーションだけ送る。
      sent = ctx.access === 'link';
      if (!sent) {
        notes.push(
          lang === 'en'
            ? NOTES_EN.laxCrossSite
            : 'SameSite=Lax はクロスサイトのトップレベル GET（リンク遷移）では送信されますが、画像・fetch・フォーム POST では送信されません。',
        );
      }
    } else {
      notes.push(
        lang === 'en'
          ? NOTES_EN.strictCrossSite
          : 'SameSite=Strict はクロスサイトのリクエストに一切付与されません。',
      );
    }
  }

  if (sent && ctx.relation === 'cross-site') {
    notes.push(
      lang === 'en'
        ? NOTES_EN.crossSiteSent
        : 'クロスサイトへ送信されるため、CSRF 対策としては SameSite だけに依存しない構成が安全です。',
    );
  }

  let severity: CookieEvaluation['severity'] = 'ok';
  if (sent && ctx.relation === 'cross-site' && (ctx.access === 'form-post' || ctx.access === 'fetch')) {
    severity = 'bad';
  } else if (jsReadable || (sent && ctx.relation === 'cross-site')) {
    severity = 'warn';
  }

  let summary: string;
  if (!stored) {
    summary =
      lang === 'en'
        ? SUMMARY_EN.notStored
        : 'Cookie は保存されませんでした。設定の組み合わせがブラウザの要件を満たしていません。';
  } else if (ctx.access === 'document.cookie') {
    summary = jsReadable
      ? lang === 'en'
        ? SUMMARY_EN.jsReadable
        : '保存され、JavaScript から値が読めます（HttpOnly 無し）。'
      : lang === 'en'
        ? SUMMARY_EN.jsNotReadable
        : '保存され、JavaScript からは読めません（HttpOnly）。';
  } else if (sent) {
    summary = lang === 'en' ? SUMMARY_EN.sent : '保存され、このリクエストで Cookie が送信されました。';
  } else {
    summary =
      lang === 'en' ? SUMMARY_EN.notSent : '保存されていますが、このリクエストでは送信されませんでした。';
  }

  if (ctx.access === 'document.cookie') {
    notes.push(
      lang === 'en'
        ? NOTES_EN.documentCookie
        : 'document.cookie はリクエストではないため「送信」は発生しません。',
    );
  }

  return { stored, sent, jsReadable, severity, summary, notes };
}

export function buildSetCookie(
  name: string,
  value: string,
  attrs: CookieAttributes,
): string {
  const parts = [`${name}=${value}`, 'Path=/'];
  if (attrs.secure) parts.push('Secure');
  if (attrs.httpOnly) parts.push('HttpOnly');
  if (attrs.sameSite) parts.push(`SameSite=${attrs.sameSite}`);
  return parts.join('; ');
}
