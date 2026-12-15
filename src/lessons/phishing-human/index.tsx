import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { CHANNEL_LABELS_EN, CHANNEL_LABELS_JA, PHISHING_CHANNELS, PHISHING_DEFAULTS, scorePhishing, type PhishingSignals } from '../../lib/phishing';

const SIGNALS: [keyof PhishingSignals, string, string][] = [
  ['urgency', '今すぐ対応させる', 'Pushes for immediate action'],
  ['credentialRequest', 'パスワード・コードを聞く', 'Asks for a password or code'],
  ['lookalikeLink', '似たドメインのリンク', 'Lookalike-domain link'],
  ['unusualPayment', '振込先の変更を求める', 'Requests a payment change'],
  ['knownVendor', '普段の取引先を名乗る', 'Claims to be a regular vendor'],
];

function PhishingDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [signals, setSignals] = useState<PhishingSignals>(PHISHING_DEFAULTS);
  const result = useMemo(() => scorePhishing(signals), [signals]);
  return (
    <DemoFrame
      title={en ? 'Read the message, not just the sender name' : '差出人ではなく中身を読む'}
      intro={
        en
          ? 'The message is fictional. Add the clues you see and compare the risk score.'
          : 'メールは架空の固定データです。気づいた手がかりを足して、リスクの高さを比べます。'
      }
    >
      <div className="demo-grid">
        <div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="ch">{en ? 'Channel' : '経路'}</label>
              <select id="ch" value={signals.channel} onChange={(e) => setSignals((p) => ({ ...p, channel: e.target.value as PhishingSignals['channel'] }))}>
                {PHISHING_CHANNELS.map((c) => <option key={c} value={c}>{en ? CHANNEL_LABELS_EN[c] : CHANNEL_LABELS_JA[c]}</option>)}
              </select>
            </div>
            {SIGNALS.map(([key, ja, enLabel]) => (
              <label key={key} className="check">
                <input type="checkbox" checked={Boolean(signals[key])} onChange={(e) => setSignals((p) => ({ ...p, [key]: e.target.checked }))} />
                <span>{en ? enLabel : ja}</span>
              </label>
            ))}
          </div>
          <blockquote className="callout" style={{ marginTop: '1rem' }}>
            {en
              ? '“We detected unusual activity. Confirm your account and card details within 24 hours, or access will be suspended.” — billing@examp1e.test'
              : '「不正な利用を検知しました。24 時間以内にアカウントとカード情報を確認してください。応答が無い場合は利用を停止します」— billing@examp1e.test'}
          </blockquote>
        </div>
        <Verdict
          tone={result.level === 'high' ? 'bad' : result.level === 'medium' ? 'warn' : 'ok'}
          tag={en ? 'Risk' : 'リスク'}
          title={en ? `score ${result.score} / ${result.level}` : `スコア ${result.score} / ${result.level === 'high' ? '高い' : result.level === 'medium' ? '中' : '低い'}`}
        >
          <ul className="stack">
            {(en ? result.reasonsEn : result.reasons).map((r) => <li key={r}>{r}</li>)}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'phishing-human',
  category: 'appsec' as const,
  tags: ['フィッシング', 'ソーシャルエンジニアリング', 'SMS', '電話', 'QR'],
  related: ['email-security', 'mfa-passkeys', 'zero-trust'],
  issue: 77,
  minutes: 12,
  demo: {
    title: '差出人ではなく中身を読む',
    intro: '経路と手がかりを切り替えて、リスクの高さと理由を確認します。',
    Component: PhishingDemo,
  },
};

const ja: Lesson = {
  ...base,
  title: 'フィッシングとソーシャルエンジニアリング — 中身のどこを見るか',
  summary: 'メール・SMS・電話・QR の偽装で使われる手がかり（緊急・資格情報・似たドメイン・支払い変更）と、人間側の確認手順を、架空のメッセージで確認します。',
  overview: [
    'フィッシングは技術的な防御だけでなく、人間の判断を狙います。緊急性・権威・恐怖・損失回避を使い、確認を飛ばさせます。',
    'ドメインや SPF/DMARC は「送信元のドメインが本物か」を教えますが、本文の意図や内容の正しさは教えません。',
    '電話・SMS・QR はメールの認証の外側にあり、表示名や番号の偽装がしやすい経路です。',
  ],
  conditions: [
    '緊急の対応や支払いを求め、確認の時間を与えない。',
    'パスワード・ワンタイムコード・カード情報を直接聞く。',
    '正規と似たドメイン、短縮 URL、QR コードで別サイトへ誘導する。',
    '取引先・上司・行政を名乗り、いつもの手順を変えさせる。',
    '添付やリンクを開かせ、別の端末で認証させる。',
  ],
  impact: [
    'アカウントが乗っ取られ、パスワードの再設定や MFA の登録が書き換えられます。',
    '偽の振込先へ送金してしまいます。',
    'マルウェアに感染し、端末や認証情報が奪われます。',
    '正規アカウントから同僚へ二次被害が広がります。',
  ],
  mechanism: {
    caption: '手がかり → 緊急性 → 確認の省略 → 認証情報・送金',
    steps: [
      { from: 'attacker', to: 'user', label: '接触', detail: 'メール・SMS・電話・QR で連絡する。', tone: 'bad' },
      { from: 'user', to: 'client', label: '判断', detail: '緊急性と権威で、確認せず行動させる。', tone: 'bad' },
      { from: 'client', to: 'attacker', label: '入力', detail: '偽サイトに認証情報を入力・送金する。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '悪用', detail: '取得した資格情報で正規サービスへログインする。', tone: 'bad' },
      { from: 'network', to: 'user', label: '確認', detail: '別経路で相手に確認し、パスキーで突破を防ぐ。', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'メールの文面だけで判断する',
    lang: 'text',
    code: 'From: billing@examp1e.test\n件名: 【至急】カード情報の確認\n本文: 24 時間以内に下記リンクからカード情報を入力してください。\nリンク: https://examp1e.test/verify',
    note: '似たドメイン・緊急性・資格情報の要求が揃っています。',
  },
  goodCode: {
    title: '別経路で確認し、認証を強くする',
    lang: 'text',
    code: '1. 送信元のドメインとリンク先のホストを確認する\n2. 公式アプリ・台帳の番号からかけ直して確認する\n3. パスワードやコードは、その場では入力しない\n4. 重要操作はパスキーと承認で守る',
    note: '「本人に別経路で確認する」が最も効きます。',
  },
  limits: [
    '人間の確認は疲労・多忙・権威の圧力で失敗します。手順と訓練で補います。',
    'メール認証（SPF/DKIM/DMARC）は本文の意図を保証しません。',
    'QR コードは事前にリンク先を確認しにくく、モバイル端末が標的になりやすいです。',
    '訓練は「クリックした人を責める」形にすると報告が減ります。報告を歓迎する運用が必要です。',
  ],
  references: [
    { title: 'IPA — 情報セキュリティ10大脅威 2025', url: 'https://www.ipa.go.jp/security/10threats/10threats2025.html', source: 'その他' },
    { title: 'NIST SP 800-63B — Authentication and Lifecycle Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html', source: 'NIST' },
    { title: 'CISA — Phishing Guidance', url: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing', source: 'その他' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Phishing and social engineering — what to read in the message',
  summary: 'The clues used in email, SMS, phone and QR impersonation (urgency, credentials, lookalike domains, payment changes) and the human verification steps, using a fictional message.',
  overview: [
    'Phishing targets human judgment as much as technology. Urgency, authority, fear and loss aversion push people past verification.',
    'Domain checks and SPF/DMARC tell you whether the sending domain is genuine; they say nothing about the intent or correctness of the content.',
    'Phone, SMS and QR sit outside email authentication and make display-name or number spoofing easier.',
  ],
  conditions: [
    'Demands urgent action or payment, leaving no time to verify.',
    'Asks directly for passwords, one-time codes or card data.',
    'Uses lookalike domains, shortened URLs or QR codes to redirect.',
    'Impersonates a vendor, manager or authority and changes the usual process.',
    'Pressures the recipient to open an attachment or authenticate on another device.',
  ],
  impact: [
    'Account takeover, password resets and MFA re-registration.',
    'Money sent to a fraudulent bank account.',
    'Malware infection that steals devices or credentials.',
    'Secondary attacks from a genuine account to colleagues.',
  ],
  mechanism: {
    caption: 'Clue → urgency → skipped verification → credentials or payment',
    steps: [
      { from: 'attacker', to: 'user', label: 'Contact', detail: 'Reach out by email, SMS, phone or QR.', tone: 'bad' },
      { from: 'user', to: 'client', label: 'Decide', detail: 'Urgency and authority push action without verification.', tone: 'bad' },
      { from: 'client', to: 'attacker', label: 'Submit', detail: 'Enter credentials or send money to the fake site.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Abuse', detail: 'Use the credentials to sign in to the real service.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Verify', detail: 'Confirm through another channel and block with passkeys.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'Judging by the message text alone',
    lang: 'text',
    code: 'From: billing@examp1e.test\nSubject: [URGENT] Confirm your card details\nBody: Enter your card details via the link below within 24 hours.\nLink: https://examp1e.test/verify',
    note: 'A lookalike domain, urgency and a credential request all appear together.',
  },
  goodCode: {
    title: 'Verify through another channel and strengthen authentication',
    lang: 'text',
    code: '1. Check the sender domain and the host in every link\n2. Call back using the number in the official app or directory\n3. Never enter passwords or codes on the spot\n4. Protect critical actions with passkeys and approvals',
    note: '“Confirm with the person through another channel” is the most effective step.',
  },
  limits: [
    'Human verification fails under fatigue, time pressure and authority pressure; process and drills compensate.',
    'Email authentication (SPF/DKIM/DMARC) does not vouch for intent.',
    'QR codes hide destinations and make mobile devices prime targets.',
    'Awareness programs that shame clickers reduce reporting; reward reporting instead.',
  ],
  references: [
    { title: 'IPA — Information Security 10 Major Threats 2025', url: 'https://www.ipa.go.jp/security/10threats/10threats2025.html', source: 'その他' },
    { title: 'NIST SP 800-63B — Authentication and Lifecycle Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html', source: 'NIST' },
    { title: 'CISA — Phishing Guidance', url: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing', source: 'その他' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
