import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { ATTACKS, AUTH_METHODS, evaluateMethod, type AttackId, type AuthMethodId } from '../../lib/mfa';

function MfaDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [methodId, setMethodId] = useState<AuthMethodId>('totp');
  const [attackId, setAttackId] = useState<AttackId>('phish');
  const method = AUTH_METHODS.find((m) => m.id === methodId)!;
  const attack = ATTACKS.find((a) => a.id === attackId)!;
  const result = useMemo(() => evaluateMethod(method, attack), [method, attack]);
  return (
    <DemoFrame
      title={en ? 'Compare what each method actually stops' : 'それぞれの方式が、何を止められるか'}
      intro={
        en
          ? 'Pick an authentication method and an attack. The flows are simulated locally with fixed data.'
          : '認証方式と攻撃を選び、止められる範囲と残るリスクを比べます。処理はブラウザ内の固定データだけで行います。'
      }
    >
      <div className="demo-grid">
        <div className="stack">
          <label className="field">
            <span className="field__label">{en ? 'Authentication method' : '認証方式'}</span>
            <select className="input" value={methodId} onChange={(e) => setMethodId(e.target.value as AuthMethodId)}>
              {AUTH_METHODS.map((m) => <option key={m.id} value={m.id}>{en ? m.nameEn : m.nameJa}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field__label">{en ? 'Attack' : '攻撃'}</span>
            <select className="input" value={attackId} onChange={(e) => setAttackId(e.target.value as AttackId)}>
              {ATTACKS.map((a) => <option key={a.id} value={a.id}>{en ? a.nameEn : a.nameJa}</option>)}
            </select>
          </label>
          <p className="field__hint">{en ? attack.gainsWhatEn : attack.gainsWhatJa}</p>
        </div>
        <Verdict
          tone={result.blocked ? 'ok' : 'bad'}
          tag={en ? 'Outcome' : '結果'}
          title={result.blocked ? (en ? 'This method stops the attack' : 'この方式は攻撃を止められます') : en ? 'The attack still succeeds' : 'この攻撃は成立します'}
        >
          <p>{en ? result.reasonEn : result.reasonJa}</p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'mfa-passkeys',
  title: 'MFA・パスキー・WebAuthn',
  category: 'auth',
  summary:
    '知識・所持・生体の要素、TOTP、パスキーのフィッシング耐性、RP ID とオリジン、回復手続きを、架空の認証フローで比較します。',
  tags: ['MFA', 'パスキー', 'WebAuthn', 'FIDO2', 'TOTP', 'フィッシング'],
  overview: [
    '認証は「知識（パスワード）」「所持（端末・鍵）」「生体」を組み合わせて強くしますが、組み合わせ方で止められる攻撃が変わります。',
    'TOTP はコードを入力する方式で、偽サイトに入力するとそのまま使われます。パスキー（WebAuthn）は RP ID とオリジンに結び付き、偽サイトでは署名できません。',
    '回復手続きは認証の一部です。どれだけ強くても、回復が弱ければ迂回されます。',
  ],
  conditions: [
    'パスワードのみ、または TOTP のみで、フィッシング耐性が無い。',
    'ワンタイムコードを偽サイトに入力してしまう導線がある（SMS・メール・TOTP）。',
    'パスキーを使っていても、RP ID・オリジンの検証やチャレンジの設計を誤っている。',
    '回復手続きがパスワードや秘密の質問だけで、認証の強さと揃っていない。',
    '共用端末にセッションやコード生成の秘密が残る。',
  ],
  impact: [
    '偽サイトに認証情報を渡し、そのまま本物のサービスへ侵入されます。',
    'TOTP のコードが短時間だけ有効でも、偽サイト経由で即座に使われます。',
    '回復手続きから侵入され、MFA の強さが無意味になります。',
    '退職者・委託先の回復手段が残り、使われ続けます。',
  ],
  mechanism: {
    caption: '認証 → 要素の確認 → チャレンジと署名 → 回復手続き',
    steps: [
      { from: 'user', to: 'client', label: '認証開始', detail: '利用者がログインを始める。' },
      { from: 'client', to: 'server', label: 'チャレンジ', detail: 'サーバーが一度きりのチャレンジを発行する。' },
      { from: 'server', to: 'attacker', label: '偽サイト', detail: '偽サイトに入力させると、パスワードとコードが渡る。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'なりすまし', detail: '盗んだ情報で本物のサービスへログインする。', tone: 'bad' },
      { from: 'network', to: 'user', label: '署名で防ぐ', detail: 'パスキーはオリジンに結び付き、偽サイトでは署名できない。', tone: 'ok' },
    ],
  },
  demo: {
    title: 'それぞれの方式が、何を止められるか',
    intro: '認証方式と攻撃を選び、止められる範囲と残るリスクを比べます。',
    Component: MfaDemo,
  },
  badCode: {
    title: 'TOTP のコードを、どこでも入力させる',
    lang: 'text',
    code: `POST /login\n  password=...\n  code=123456   # 偽サイトでも同じ入力欄\n\n# サーバーはコードの一致だけを見る`,
    note: '偽サイトに入力されたコードは、そのまま本物のサイトで使えます。',
  },
  goodCode: {
    title: 'パスキーで、オリジンに結び付いた署名を検証する',
    lang: 'text',
    code: `navigator.credentials.get({\n  publicKey: {\n    challenge: serverChallenge,   // 毎回変える\n    rpId: 'example.com',          // オリジンに結び付く\n    allowCredentials: [...]\n  }\n})`,
    note: '偽サイトでは RP ID が一致せず署名が作れないため、フィッシングが成立しません。',
  },
  limits: [
    'パスキーはフィッシングに強い一方、端末の紛失・同期アカウントの乗っ取り・回復手続きの弱さは残ります。',
    'TOTP にも役割はあります（パスキー非対応の環境、補助手段）。ただしフィッシング耐性はありません。',
    '本教材は方式の比較であり、特定製品の導入や設定の保証ではありません。',
  ],
  references: [
    { title: 'W3C — Web Authentication (WebAuthn) Level 2', url: 'https://www.w3.org/TR/webauthn-2/', source: 'W3C' },
    { title: 'FIDO Alliance — Passkeys', url: 'https://fidoalliance.org/passkeys/', source: 'その他' },
    { title: 'NIST SP 800-63B — Digital Identity Guidelines', url: 'https://doi.org/10.6028/NIST.SP.800-63b', source: 'NIST' },
    { title: 'OWASP — Multifactor Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['jwt', 'oauth-pkce', 'zero-trust'],
  issue: 74,
  minutes: 14,
};

const en: Lesson = {
  slug: 'mfa-passkeys',
  title: 'MFA, passkeys and WebAuthn',
  category: 'auth',
  summary:
    'Compare knowledge, possession and inherence factors, TOTP, passkey phishing resistance, RP ID and origin binding, and recovery flows using a simulated authentication flow.',
  tags: ['MFA', 'passkeys', 'WebAuthn', 'FIDO2', 'TOTP', 'phishing'],
  overview: [
    'Authentication gets stronger by combining knowledge (password), possession (device or key) and inherence (biometrics), but which attacks are stopped depends on how they are combined.',
    'TOTP asks users to type a code, so a phishing site can collect it. A passkey (WebAuthn) is bound to the RP ID and origin and cannot sign on a fake site.',
    'Recovery is part of authentication. However strong the method, a weak recovery flow bypasses it.',
  ],
  conditions: [
    'Password-only or TOTP-only authentication without phishing resistance.',
    'One-time codes can be typed into a phishing page (SMS, email, TOTP).',
    'Passkeys are used but RP ID/origin checking or challenge design is wrong.',
    'Recovery relies on passwords or security questions and is weaker than authentication.',
    'Sessions or code-generation secrets remain on shared devices.',
  ],
  impact: [
    'Credentials entered on a fake site are used against the real service.',
    'Even a short-lived TOTP code is used immediately through the phishing page.',
    'Recovery becomes the way in, making MFA strength irrelevant.',
    'Leavers and contractors keep recovery paths that stay usable.',
  ],
  mechanism: {
    caption: 'Authenticate → check factors → challenge and signature → recovery',
    steps: [
      { from: 'user', to: 'client', label: 'Start', detail: 'The user begins logging in.' },
      { from: 'client', to: 'server', label: 'Challenge', detail: 'The server issues a one-time challenge.' },
      { from: 'server', to: 'attacker', label: 'Phishing site', detail: 'Typing the password and code into a fake site hands them over.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Impersonation', detail: 'The stolen data is used to sign in to the real service.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Signing stops it', detail: 'A passkey is bound to the origin and cannot sign on a fake site.', tone: 'ok' },
    ],
  },
  demo: {
    title: 'Compare what each method actually stops',
    intro: 'Pick an authentication method and an attack to compare what is blocked and what remains.',
    Component: MfaDemo,
  },
  badCode: {
    title: 'Ask for a TOTP code anywhere',
    lang: 'text',
    code: `POST /login\n  password=...\n  code=123456   # the same field on a phishing site\n\n# the server only checks that the code matches`,
    note: 'A code entered on the fake site works on the real one.',
  },
  goodCode: {
    title: 'Verify an origin-bound signature with a passkey',
    lang: 'text',
    code: `navigator.credentials.get({\n  publicKey: {\n    challenge: serverChallenge,   // changes every time\n    rpId: 'example.com',          // bound to the origin\n    allowCredentials: [...]\n  }\n})`,
    note: 'A fake site cannot satisfy the RP ID, so no signature is produced and phishing fails.',
  },
  limits: [
    'Passkeys resist phishing, but device loss, synced-account takeover and weak recovery remain.',
    'TOTP still has a role (environments without passkeys, fallback), but it is not phishing-resistant.',
    'This lesson compares methods; it does not guarantee a product or configuration.',
  ],
  references: [
    { title: 'W3C — Web Authentication (WebAuthn) Level 2', url: 'https://www.w3.org/TR/webauthn-2/', source: 'W3C' },
    { title: 'FIDO Alliance — Passkeys', url: 'https://fidoalliance.org/passkeys/', source: 'その他' },
    { title: 'NIST SP 800-63B — Digital Identity Guidelines', url: 'https://doi.org/10.6028/NIST.SP.800-63b', source: 'NIST' },
    { title: 'OWASP — Multifactor Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['jwt', 'oauth-pkce', 'zero-trust'],
  issue: 74,
  minutes: 14,
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
