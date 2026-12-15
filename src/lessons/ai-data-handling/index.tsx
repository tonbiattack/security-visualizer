import { useMemo, useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { NoteList, Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import { scanSecrets } from '../../lib/secrets';
import type { Lesson } from '../../types';

const SAMPLE_JA = `お客様: 佐藤 花子（hanako.sato@example.co.jp / 090-1234-5678）
契約番号: EX-2026-4412
相談内容: 先月の請求が二重に引き落とされている。カード番号の下 4 桁は 4242。
社内メモ: 対応は B ランク。担当は鈴木。`;

const SAMPLE_EN = `Customer: Hanako Sato (hanako.sato@example.co.jp / 090-1234-5678)
Contract: EX-2026-4412
Issue: last month’s charge was taken twice. Card ending 4242.
Internal note: priority B. Owner: Suzuki.`;

function scanPersonal(text: string, en: boolean): { line: number; label: string }[] {
  const found: { line: number; label: string }[] = [];
  text.split('\n').forEach((line, index) => {
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(line)) found.push({ line: index + 1, label: en ? 'Email address' : 'メールアドレス' });
    if (/0\d{2,3}-\d{4}-\d{4}/.test(line)) found.push({ line: index + 1, label: en ? 'Phone number' : '電話番号' });
    if (/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/.test(line)) found.push({ line: index + 1, label: en ? 'Card-like number' : 'カード番号らしき数字' });
    if (/契約番号|contract/i.test(line) && /\d/.test(line)) found.push({ line: index + 1, label: en ? 'Contract / customer id' : '契約・顧客番号' });
  });
  return found;
}

const TEXT_JA = {
  frameTitle: '外部の AI に貼る前に、含まれる情報を確かめる',
  frameIntro: '下の問い合わせ文を編集すると、秘密情報と個人情報らしき箇所をその場で検出します。値は架空のサンプルです。',
  inputLabel: 'AI に貼ろうとしている文章',
  hint: '検出はパターンによる簡易チェックです。入力はこのページの外へ送信しません。',
  found: (count: number) => `${count} 件の候補`,
  clean: '明らかな秘密・個人情報は見つかりませんでした',
  empty: '文章を入力すると検査します',
  label: '見つかったもの',
  adviceLabel: '送る前にやること',
  advice: [
    '氏名・連絡先・顧客番号は、ダミー値に置き換えるか削除する。',
    'API キー・パスワードは、そもそも AI の入力に含めない。',
    'どうしても必要な場合は、契約・社内ルールで許可された範囲かを確認する。',
  ],
  footnote: '検査はブラウザ内で完結します。実際の個人情報や秘密情報を入力しないでください（サンプルを使ってください）。',
  personal: '個人情報らしきもの',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Check what is inside before pasting into an external AI',
  frameIntro: 'Edit the support text below and secret or personal data patterns are detected on the spot. The values are fictional samples.',
  inputLabel: 'Text you are about to paste into an AI',
  hint: 'Detection is a simple pattern check. Input never leaves this page.',
  found: (count: number) => `${count} finding${count === 1 ? '' : 's'}`,
  clean: 'No obvious secrets or personal data found',
  empty: 'Type text to check it',
  label: 'What was found',
  adviceLabel: 'Before you send',
  advice: [
    'Replace names, contact details and customer numbers with dummies, or remove them.',
    'Never put API keys or passwords into an AI input in the first place.',
    'If it is unavoidable, check whether policy and contracts allow it.',
  ],
  footnote: 'Checking runs entirely in the browser. Do not paste real personal or secret data; use the sample.',
  personal: 'Possible personal data',
};

function DataHandlingDemo() {
  const { lang } = useShell();
  const en = lang === 'en';
  const t = en ? TEXT_EN : TEXT_JA;
  const [text, setText] = useState(en ? SAMPLE_EN : SAMPLE_JA);
  const secrets = useMemo(() => scanSecrets(text, lang), [text, lang]);
  const personal = useMemo(() => scanPersonal(text, en), [text, en]);
  const count = secrets.findings.length + personal.length;
  const linePrefix = (line: number) => (en ? `Line ${line}: ` : `${line} 行目: `);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <label className="field" htmlFor="ai-data-input">
          <span className="field__label">{t.inputLabel}</span>
          <textarea
            id="ai-data-input"
            className="field__input mono"
            rows={9}
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
          />
          <span className="field__hint">{t.hint}</span>
        </label>
        <Verdict
          tone={count > 0 ? 'bad' : 'ok'}
          title={count === 0 ? (text.trim() ? t.clean : t.empty) : t.found(count)}
        >
          {secrets.findings.length > 0 ? (
            <NoteList
              label={t.label}
              items={secrets.findings.map((finding) => `${linePrefix(finding.line)}${finding.label}`)}
            />
          ) : null}
          {personal.length > 0 ? (
            <NoteList
              label={t.personal}
              items={personal.map((item) => `${linePrefix(item.line)}${item.label}`)}
            />
          ) : null}
          {count > 0 ? (
            <NoteList label={t.adviceLabel} items={t.advice} />
          ) : null}
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'ai-data-handling',
  title: 'AI への入力と機密 — 貼る前に、何が入っているかを確かめる',
  category: 'appsec',
  summary:
    '外部の AI サービスへ文章を貼ると、そこに含まれる個人情報・契約情報・秘密情報が、サービスの保存・学習・ログの対象になり得ます。入力の前に情報を減らし、送り先の条件を確認します。',
  tags: ['AI', '機密情報', 'データ管理'],
  overview: [
    '生成 AI への入力は「検索」ではなく「送信」です。ブラウザから送った内容は、サービスのログ・履歴・学習の対象になる可能性があります。',
    '問題になるのは、入力そのものだけではありません。依頼文に混ぜた顧客情報、スクリーンショット、添付ファイル、会話の履歴が、まとめて送られます。',
    '対策は、送る前に情報を減らすこと（最小化）、送り先の条件を確認すること（契約・設定・保存期間）、送った後の扱いを決めること（削除・権限・記録）の 3 つです。',
  ],
  conditions: [
    '顧客の氏名・連絡先・契約情報を、そのまま対話 AI に貼っている。',
    'API キーやパスワードを含むコードやログを、AI に貼って相談している。',
    '個人情報の取り扱いが、サービス側の学習利用・保存に制限されていない。',
    '社内の利用ルールが「禁止」だけで、安全な代替手順がない。',
    '入力内容が、共有リンクや履歴として他者に残る設定になっている。',
  ],
  impact: [
    '顧客の個人情報が、自組織の管理外の場所に保存されます。',
    '学習に使われる設定の場合、同じ情報が別の応答に現れる可能性があります。',
    'キーやパスワードが履歴に残り、漏えいの経路になります。',
    '情報の種類によっては、委託先・契約・法令上の説明が必要になります。',
  ],
  mechanism: {
    caption: '貼った情報が、保存・学習・履歴を通じて広がる流れ',
    steps: [
      { from: 'user', to: 'client', label: '相談文を書く', detail: '顧客情報やログを含む文章を用意する。' },
      { from: 'client', to: 'server', label: 'サービスへ送信', detail: '入力は API 経由でサービス側へ送られる。' },
      { from: 'server', to: 'attacker', label: '保存・学習の対象に', detail: '設定によっては履歴・学習・評価に使われる。', tone: 'bad' },
      { from: 'attacker', to: 'network', label: '別の応答に現れる', detail: '同じ内容が別の利用者への出力に混ざる例が報告されている。', tone: 'bad' },
      { from: 'network', to: 'user', label: '気づかないまま流出', detail: '自組織のログにも残らず、範囲の特定が難しい。', tone: 'bad' },
    ],
  },
  demo: {
    title: '貼る前に、含まれる情報を検出する',
    intro: '問い合わせ文から、個人情報らしきものと秘密情報を検出します。ダミーに置き換えると検出が減ります。',
    Component: DataHandlingDemo,
  },
  badCode: {
    title: '顧客情報を含む文を、そのまま貼っている',
    lang: 'text',
    code: `この問い合わせの返信文を書いてください。

お客様: 佐藤 花子（hanako.sato@example.co.jp / 090-1234-5678）
契約番号: EX-2026-4412
カード番号の下 4 桁: 4242`,
    note: '返信文を作る目的でも、氏名・連絡先・契約番号はサービス側に送られる。目的に対して過剰な情報。',
  },
  goodCode: {
    title: '必要な範囲に削り、ダミーに置き換えてから相談する',
    lang: 'text',
    code: `返信文の下書きをお願いします。個人情報は含めていません。

状況: 同じ請求が二重に引き落とされたとの相談。
制約: 返金可否の断定は避け、確認手続きを案内する。
トーン: 丁寧で簡潔。`,
    note: '目的に必要な情報だけを渡す。実データは自組織の管理下に置いたまま、AI には構造だけを渡す。',
  },
  limits: [
    'パターン検出は、氏名・住所・社内コードなどを完全には拾えません。人が確認する前提で使います。',
    'サービス側の設定（学習利用・保存期間）は変わることがあります。契約と管理画面の設定を定期的に確認します。',
    '「禁止」だけのルールは現場で守られにくい。安全な代替手順（ダミー化・社内モデル）を用意します。',
    'このページの検査はブラウザ内で完結し、外部へ送信しません。',
  ],
  references: [
    { title: 'OWASP Top 10 for LLM Applications — LLM02: Sensitive Information Disclosure', url: 'https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/', source: 'OWASP' },
    { title: '個人情報保護委員会: 生成 AI サービスの利用に関する注意喚起', url: 'https://www.ppc.go.jp/news/careful_information/230602_AI_utilize_alert/', source: 'その他' },
    { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', source: 'NIST' },
  ],
  related: ['prompt-injection', 'secrets-management', 'dependency-risk'],
  issue: 66,
  minutes: 10,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'AI input and confidentiality — check what is inside before you paste',
  summary:
    'Pasting text into an external AI service can put personal, contract or secret data into its storage, training and logs. Minimize the input and check the service terms first.',
  tags: ['AI', 'Confidential data', 'Data handling'],
  overview: [
    'Input to a generative AI is a transmission, not a search. What the browser sends may become part of the service’s logs, history or training data.',
    'The input itself is not the only issue. Customer details mixed into the prompt, screenshots, attachments and conversation history all travel together.',
    'Three controls: minimize before sending, check the terms and settings of the destination, and decide how the data is handled afterwards (deletion, access, records).',
  ],
  conditions: [
    'Customer names, contact details or contract data are pasted into a chat AI.',
    'Code or logs containing API keys or passwords are pasted for advice.',
    'The service’s terms do not restrict training use or retention of personal data.',
    'The internal rule is only “do not use”, with no safe alternative procedure.',
    'Inputs remain as shared links or history that others can see.',
  ],
  impact: [
    'Customer personal data is stored outside the organization’s control.',
    'With training enabled, the same data can surface in other people’s responses.',
    'Keys and passwords remain in history and become a leak path.',
    'Depending on the data, contracts, outsourcing rules or law may require disclosure.',
  ],
  mechanism: {
    caption: 'How pasted data spreads through storage, training and history',
    steps: [
      { from: 'user', to: 'client', label: 'Write the prompt', detail: 'Prepare text that includes customer data or logs.' },
      { from: 'client', to: 'server', label: 'Send to the service', detail: 'Input goes to the provider over its API.' },
      { from: 'server', to: 'attacker', label: 'Stored and used for training', detail: 'Depending on settings, it feeds history, training or evaluation.', tone: 'bad' },
      { from: 'attacker', to: 'network', label: 'Appears in another answer', detail: 'Reports exist of the same data leaking into other users’ output.', tone: 'bad' },
      { from: 'network', to: 'user', label: 'Leaves without notice', detail: 'It is not in your logs, so scoping the leak is hard.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Detect what is inside before pasting',
    intro: 'The ticket text is checked for personal and secret data. Replacing values with dummies reduces the findings.',
    Component: DataHandlingDemo,
  },
  badCode: {
    title: 'Pasting a message that contains customer data',
    lang: 'text',
    code: `Write a reply to this support ticket.

Customer: Hanako Sato (hanako.sato@example.co.jp / 090-1234-5678)
Contract: EX-2026-4412
Card ending: 4242`,
    note: 'Even to draft a reply, the name, contact and contract number go to the service. That is more than the task needs.',
  },
  goodCode: {
    title: 'Reduce to the necessary scope and use dummies',
    lang: 'text',
    code: `Please draft a reply. No personal data is included.

Situation: the customer says the same charge was taken twice.
Constraint: do not decide refunds; explain the confirmation steps.
Tone: polite and concise.`,
    note: 'Pass only what the task needs. Real data stays under your control; the AI sees the structure.',
  },
  limits: [
    'Pattern detection cannot catch every name, address or internal code. A person still reviews.',
    'Provider settings for training and retention change. Check the contract and admin settings regularly.',
    'A bare prohibition is rarely followed. Provide safe alternatives such as dummy data or an internal model.',
    'Checking here runs in the browser and sends nothing outside.',
  ],
  references: [
    { title: 'OWASP Top 10 for LLM Applications — LLM02: Sensitive Information Disclosure', url: 'https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/', source: 'OWASP' },
    { title: 'Personal Information Protection Commission: notice on generative AI', url: 'https://www.ppc.go.jp/news/careful_information/230602_AI_utilize_alert/', source: 'その他' },
    { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', source: 'NIST' },
  ],
  related: ['prompt-injection', 'secrets-management', 'dependency-risk'],
  minutes: 10,
};

export default ja;
