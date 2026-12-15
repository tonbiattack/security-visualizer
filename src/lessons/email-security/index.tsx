import { useMemo, useState } from 'react';
import type { Lesson } from '../../types';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { EMAIL_DEFAULTS, sendMail, type EmailSettings } from '../../lib/emailAuth';

function EmailDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const [settings, setSettings] = useState<EmailSettings>(EMAIL_DEFAULTS);
  const result = useMemo(() => sendMail(settings), [settings]);
  return (
    <DemoFrame
      title={en ? 'Will the message be delivered?' : 'このメールは届くか'}
      intro={
        en
          ? 'The domain and mail flow are fictional. Toggle SPF, DKIM, DMARC enforcement and a lookalike domain.'
          : 'ドメインと配送経路は架空の固定データです。SPF・DKIM・DMARC の強制と、似たドメインを切り替えます。'
      }
    >
      <div className="demo-grid">
        <div className="field-grid">
          <label className="check"><input type="checkbox" checked={settings.spf} onChange={(e) => setSettings((p) => ({ ...p, spf: e.target.checked }))} /><span>{en ? 'SPF (authorised sender IPs)' : 'SPF（送信元 IP の許可）'}</span></label>
          <label className="check"><input type="checkbox" checked={settings.dkim} onChange={(e) => setSettings((p) => ({ ...p, dkim: e.target.checked }))} /><span>{en ? 'DKIM (signature)' : 'DKIM（署名）'}</span></label>
          <label className="check"><input type="checkbox" checked={settings.lookalikeDomain} onChange={(e) => setSettings((p) => ({ ...p, lookalikeDomain: e.target.checked }))} /><span>{en ? 'Send from a lookalike domain' : '似たドメインから送る'}</span></label>
          <div className="field">
            <label htmlFor="dmarc">DMARC</label>
            <select id="dmarc" value={settings.dmarc} onChange={(e) => setSettings((p) => ({ ...p, dmarc: e.target.value as EmailSettings['dmarc'] }))}>
              <option value="none">{en ? 'none (do nothing)' : 'none（何もしない）'}</option>
              <option value="quarantine">{en ? 'quarantine (mark as spam)' : 'quarantine（迷惑メール扱い）'}</option>
              <option value="reject">{en ? 'reject (block)' : 'reject（拒否）'}</option>
            </select>
          </div>
        </div>
        <Verdict
          tone={result.level === 'ok' ? 'ok' : result.delivered ? 'warn' : 'bad'}
          tag={en ? 'Delivery' : '配送結果'}
          title={`${result.displayDomain} → ${en ? (result.delivered ? 'delivered' : 'rejected') : result.delivered ? '配送される' : '拒否される'}`}
        >
          <p>
            {result.lookalikeDomain
              ? en
                ? 'The message comes from a different domain, so the real domain\'s SPF/DKIM/DMARC do not apply. Users must judge by the domain, not the display name.'
                : '別ドメインからの送信なので、正規ドメインの SPF/DKIM/DMARC は適用されません。表示名ではなくドメインで判断する必要があります。'
              : result.delivered
                ? en
                  ? 'Authentication and policy allow delivery, but that says nothing about content or intent.'
                  : '認証とポリシーは配送を許しますが、内容や意図の正しさは別です。'
                : en
                  ? 'DMARC rejected the message because SPF/DKIM did not authenticate the domain.'
                  : 'SPF/DKIM がドメインを認証できないため、DMARC が拒否しました。'}
          </p>
          <ul className="stack">
            {result.findings.map((f) => <li key={f.id}>{en ? f.en : f.ja}</li>)}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const base = {
  slug: 'email-security',
  category: 'appsec' as const,
  tags: ['メール', 'SPF', 'DKIM', 'DMARC', 'フィッシング', 'なりすまし'],
  related: ['zero-trust', 'mfa-passkeys'],
  issue: 76,
  minutes: 14,
  demo: {
    title: 'このメールは届くか',
    intro: 'SPF・DKIM・DMARC と似たドメインの組合せで、配送されるかと残るリスクを見ます。',
    Component: EmailDemo,
  },
};

const ja: Lesson = {
  ...base,
  title: 'メールのなりすまし対策 — SPF・DKIM・DMARC は何を守るか',
  summary: 'メールの送信元を認証する 3 つの仕組み（SPF・DKIM・DMARC）と、似たドメイン・表示名・転送が残す穴を、架空の配送フローで確認します。',
  overview: [
    'メールの「From」は自称であり、送信者を認証する仕組みが別に必要です。SPF は送信元 IP、DKIM は署名、DMARC は SPF または DKIM の整合と失敗時の扱いを定めます。',
    'DMARC が reject でも、似たドメイン・表示名の偽装・正規アカウントの乗っ取り・添付ファイルは防げません。',
    '受信者側の判断（リンク先・添付・依頼内容）と、送信側の設定の両方が必要です。',
  ],
  conditions: [
    'SPF が無い、または include が過剰で許可範囲が広い。',
    'DKIM の署名が無い、鍵が短い、または selector が失効している。',
    'DMARC が none で、失敗しても受信側が扱いを決められない。',
    '似たドメイン（examp1e.test など）や表示名の偽装を使っている。',
    '転送やメーリングリストで認証が壊れ、なりすましと区別できない。',
  ],
  impact: [
    '取引先・経理・委託先を装った振込先変更の依頼が届きます。',
    '認証情報の再設定を装い、偽サイトへ誘導されます。',
    '添付ファイルや共有リンクからマルウェアに感染します。',
    '正規アカウントが乗っ取られ、社内からのメールとして信頼されます。',
  ],
  mechanism: {
    caption: '送信者 → 送信サーバー → SPF/DKIM → DMARC → 受信箱',
    steps: [
      { from: 'user', to: 'client', label: '作成', detail: '差出人アドレスは本文と同様に自称でしかない。' },
      { from: 'client', to: 'server', label: '送信', detail: '送信サーバーが SPF の IP と DKIM 署名を付ける。' },
      { from: 'server', to: 'attacker', label: 'なりすまし', detail: '似たドメインや表示名で別サーバーから送る。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '認証', detail: '受信側が SPF/DKIM を検証し、DMARC の整合を見る。' },
      { from: 'network', to: 'user', label: '判断', detail: 'ポリシーと人間の確認で受け入れるか決める。', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'SPF も DMARC も無いドメイン',
    lang: 'text',
    code: 'example.test.  IN  TXT  "v=spf1 +all"\n; DMARC レコード無し\n; DKIM 署名無し',
    note: '+all はすべての送信元を許可し、DMARC が無いため失敗時の扱いも決まりません。',
  },
  goodCode: {
    title: 'SPF・DKIM・DMARC を揃える',
    lang: 'text',
    code: 'example.test.  IN  TXT  "v=spf1 include:_spf.example.net -all"\nselector1._domainkey.example.test. IN TXT "v=DKIM1; k=rsa; p=..."\n_dmarc.example.test. IN TXT "v=DMARC1; p=reject; rua=mailto:dmarc@example.test"',
    note: '-all で許可外を失敗にし、DKIM の公開鍵を置き、DMARC で reject と報告先を指定します。',
  },
  limits: [
    'DMARC は「そのドメインから正当に送られたか」を扱い、内容の安全や意図の正しさは扱いません。',
    '似たドメイン・表示名・正規アカウントの乗っ取りは、送信ドメインの認証では防げません。',
    '転送・メーリングリスト・委託配信では認証が壊れることがあり、運用で補う必要があります。',
    '添付ファイルやリンクの安全性は別の対策（サンドボックス、EDR、教育）が必要です。',
  ],
  references: [
    { title: 'RFC 7208 — Sender Policy Framework (SPF)', url: 'https://www.rfc-editor.org/rfc/rfc7208', source: 'RFC' },
    { title: 'RFC 6376 — DomainKeys Identified Mail (DKIM)', url: 'https://www.rfc-editor.org/rfc/rfc6376', source: 'RFC' },
    { title: 'RFC 7489 — DMARC', url: 'https://www.rfc-editor.org/rfc/rfc7489', source: 'RFC' },
    { title: 'JPCERT/CC — メールのなりすまし対策', url: 'https://www.jpcert.or.jp/', source: 'その他' },
  ],
};

const en: Lesson = {
  ...base,
  title: 'Email spoofing defense — what SPF, DKIM and DMARC actually protect',
  summary: 'Walk through the three sender-authentication mechanisms (SPF, DKIM, DMARC) and the gaps left by lookalike domains, display names and forwarding in a fictional delivery flow.',
  overview: [
    'The From header is a claim; a separate mechanism must authenticate the sender. SPF checks sending IPs, DKIM signs the message, and DMARC aligns SPF or DKIM and defines what to do on failure.',
    'Even with DMARC reject, lookalike domains, display-name spoofing, compromised real accounts and attachments are not stopped.',
    'Both sender-side configuration and receiver-side judgment (links, attachments, requests) are required.',
  ],
  conditions: [
    'No SPF, or an include set so broad that it allows too much.',
    'No DKIM signature, a weak key, or an expired selector.',
    'DMARC set to none, so receivers cannot act on failures.',
    'Lookalike domains (such as examp1e.test) or display-name spoofing.',
    'Forwarding and mailing lists break authentication and blur spoofing.',
  ],
  impact: [
    'Payment-destination changes impersonating partners, finance or suppliers.',
    'Credential-reset prompts leading to phishing sites.',
    'Attachments and shared links delivering malware.',
    'A compromised real account is trusted because it comes from inside.',
  ],
  mechanism: {
    caption: 'Sender → sending server → SPF/DKIM → DMARC → inbox',
    steps: [
      { from: 'user', to: 'client', label: 'Compose', detail: 'The From address is a claim, like the body.' },
      { from: 'client', to: 'server', label: 'Send', detail: 'The sending server adds SPF-aligned IPs and a DKIM signature.' },
      { from: 'server', to: 'attacker', label: 'Spoof', detail: 'A lookalike domain or display name is sent from another server.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Authenticate', detail: 'The receiver validates SPF/DKIM and checks DMARC alignment.' },
      { from: 'network', to: 'user', label: 'Decide', detail: 'Policy and human review decide whether to accept it.', tone: 'ok' },
    ],
  },
  badCode: {
    title: 'A domain with neither SPF nor DMARC',
    lang: 'text',
    code: 'example.test.  IN  TXT  "v=spf1 +all"\n; no DMARC record\n; no DKIM signature',
    note: '+all permits every sender, and without DMARC there is no failure policy.',
  },
  goodCode: {
    title: 'SPF, DKIM and DMARC together',
    lang: 'text',
    code: 'example.test.  IN  TXT  "v=spf1 include:_spf.example.net -all"\nselector1._domainkey.example.test. IN TXT "v=DKIM1; k=rsa; p=..."\n_dmarc.example.test. IN TXT "v=DMARC1; p=reject; rua=mailto:dmarc@example.test"',
    note: '-all fails unauthorized senders, DKIM publishes the key, and DMARC sets reject plus a reporting address.',
  },
  limits: [
    'DMARC covers whether the domain legitimately sent the message, not whether the content or intent is safe.',
    'Lookalike domains, display names and compromised real accounts are not stopped by sender-domain authentication.',
    'Forwarding, mailing lists and outsourced delivery can break authentication and need operational care.',
    'Attachment and link safety need separate controls (sandboxing, EDR, awareness).',
  ],
  references: [
    { title: 'RFC 7208 — Sender Policy Framework (SPF)', url: 'https://www.rfc-editor.org/rfc/rfc7208', source: 'RFC' },
    { title: 'RFC 6376 — DomainKeys Identified Mail (DKIM)', url: 'https://www.rfc-editor.org/rfc/rfc6376', source: 'RFC' },
    { title: 'RFC 7489 — DMARC', url: 'https://www.rfc-editor.org/rfc/rfc7489', source: 'RFC' },
    { title: 'JPCERT/CC — countermeasures against email spoofing', url: 'https://www.jpcert.or.jp/english/', source: 'その他' },
  ],
};

export const lessonJa = ja;
export const lessonEn = en;
export default ja;
