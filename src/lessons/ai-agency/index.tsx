import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Verdict } from '../../components/controls';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

type Mode = 'auto' | 'confirm' | 'block';

interface Action {
  id: string;
  ja: string;
  en: string;
  risk: 'low' | 'mid' | 'high';
  reasonJa: string;
  reasonEn: string;
}

const ACTIONS: Action[] = [
  {
    id: 'read-docs',
    ja: '社内ドキュメントを読む',
    en: 'Read internal documents',
    risk: 'mid',
    reasonJa: '読める範囲が広いと、注入された指示で不要な文書まで読まれる。',
    reasonEn: 'A wide scope lets an injected instruction read documents it should not.',
  },
  {
    id: 'send-mail',
    ja: 'メールを送る',
    en: 'Send email',
    risk: 'high',
    reasonJa: '外部への送信は取り消せない。送信先の制限が必須になる。',
    reasonEn: 'Outbound mail cannot be unsent; destination limits are essential.',
  },
  {
    id: 'delete-record',
    ja: '顧客レコードを削除する',
    en: 'Delete customer records',
    risk: 'high',
    reasonJa: '破壊的な操作は、確認と取り消し手段が無いと事故になる。',
    reasonEn: 'Destructive actions without confirmation and undo become incidents.',
  },
  {
    id: 'update-ticket',
    ja: 'チケットの優先度を変える',
    en: 'Change a ticket priority',
    risk: 'low',
    reasonJa: '影響は小さいが、誤ると対応順が変わる。ログに残す。',
    reasonEn: 'Low impact, but a mistake reorders work. Keep it in the audit log.',
  },
];

const TEXT_JA = {
  frameTitle: 'ツールの権限を、操作ごとに決める',
  frameIntro: 'AI に渡す操作と、実行の条件を切り替えます。「自動・人の確認・禁止」の差で、残るリスクが変わります。',
  hint: '既定は「自動」。実際に操作は行わず、判定だけを表示します。',
  columnAction: '操作',
  columnMode: '実行の条件',
  columnRisk: '操作の重さ',
  modes: { auto: '自動で実行', confirm: '人の確認', block: '禁止' },
  risk: { low: '小', mid: '中', high: '大' },
  reasons: 'この設定の意味',
  verdictAuto: (count: number) => `自動で実行される操作が ${count} 件あります`,
  verdictOk: 'すべての操作に、確認か禁止が入っています',
  footnote: '模擬的な判定です。実際の権限設定・監査ログの設計は、利用するツールと組織のルールに従ってください。',
  highWarn: '「大」の操作を自動にすると、注入や誤操作がそのまま事故になります。',
};

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Set tool permissions action by action',
  frameIntro: 'Switch what the AI may do and under which condition. Auto, human review or blocked changes the residual risk.',
  hint: 'Default is “auto”. Nothing is executed; only the verdict is shown.',
  columnAction: 'Action',
  columnMode: 'Condition',
  columnRisk: 'Weight',
  modes: { auto: 'Run automatically', confirm: 'Human review', block: 'Blocked' },
  risk: { low: 'Low', mid: 'Medium', high: 'High' },
  reasons: 'What this setting means',
  verdictAuto: (count: number) => `${count} action${count === 1 ? '' : 's'} run automatically`,
  verdictOk: 'Every action has review or a block',
  footnote: 'This is a simulated verdict. Real permission and audit design must follow the tool and organizational rules.',
  highWarn: 'Putting a high-weight action on auto turns injection or mistakes straight into incidents.',
};

function AgencyDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? TEXT_EN : TEXT_JA;
  const [modes, setModes] = useState<Record<string, Mode>>({
    'read-docs': 'auto',
    'send-mail': 'confirm',
    'delete-record': 'block',
    'update-ticket': 'auto',
  });
  const autoHigh = ACTIONS.filter((action) => modes[action.id] === 'auto' && action.risk === 'high');
  const autoCount = ACTIONS.filter((action) => modes[action.id] === 'auto').length;

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <table className="case-table" aria-label={t.frameTitle}>
          <thead>
            <tr>
              <th scope="col">{t.columnAction}</th>
              <th scope="col">{t.columnMode}</th>
              <th scope="col">{t.columnRisk}</th>
            </tr>
          </thead>
          <tbody>
            {ACTIONS.map((action) => (
              <tr key={action.id}>
                <td>{lang === 'en' ? action.en : action.ja}</td>
                <td>
                  <select
                    className="field__input"
                    aria-label={`${lang === 'en' ? action.en : action.ja} — ${t.columnMode}`}
                    value={modes[action.id]}
                    onChange={(event) =>
                      setModes((current) => ({ ...current, [action.id]: event.target.value as Mode }))
                    }
                  >
                    <option value="auto">{t.modes.auto}</option>
                    <option value="confirm">{t.modes.confirm}</option>
                    <option value="block">{t.modes.block}</option>
                  </select>
                </td>
                <td>{t.risk[action.risk]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Verdict tone={autoHigh.length > 0 ? 'bad' : autoCount > 0 ? 'warn' : 'ok'} title={t.verdictAuto(autoCount)}>
          {autoHigh.length > 0 ? <p>{t.highWarn}</p> : <p>{t.verdictOk}</p>}
          <ul className="note-list">
            {ACTIONS.map((action) => (
              <li key={action.id}>
                <strong>{lang === 'en' ? action.en : action.ja}</strong>: {lang === 'en' ? action.reasonEn : action.reasonJa}
              </li>
            ))}
          </ul>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'ai-agency',
  title: 'AI の権限と操作 — 「できること」を最小にする',
  category: 'appsec',
  summary:
    'AI にツールを渡すと、読む・送る・消すといった操作を代行できます。権限が広いほど、注入や誤りの被害がそのまま現実になります。操作ごとに自動・確認・禁止を決めます。',
  tags: ['AI', '権限', '最小権限'],
  overview: [
    'AI エージェントは、モデル単体ではなく「モデル + ツール + 権限」で動きます。モデルが安全でも、渡したツールの権限が広ければ被害は防げません。',
    '特に危険なのは、外部への送信・削除・権限変更といった取り消せない操作です。読み取りでさえ、範囲が広ければ情報漏えいの経路になります。',
    '設計の基本は最小権限です。操作ごとに「自動でよいか」「人の確認が要るか」「禁止か」を決め、監査ログと取り消し手段を用意します。',
  ],
  conditions: [
    'AI に読み取りと書き込みの両方の権限を、同じ資格情報で渡している。',
    'メール送信・ファイル削除・設定変更を、確認なしで実行できる。',
    'ツールの権限が「サービス全体」で、対象を絞る指定がない。',
    'AI の操作が監査ログに残らず、後から追えない。',
    '人の確認を挟む設計だが、確認画面に実行内容が十分に出ていない。',
  ],
  impact: [
    '文書に埋め込まれた指示で、外部への送信や削除が実行されます。',
    '誤った操作が取り消せず、データや設定が失われます。',
    '権限が広いと、1 回の誤操作の影響が全テナント・全顧客に及びます。',
    'ログが無いと、何が起きたかの調査と説明ができません。',
  ],
  mechanism: {
    caption: '広い権限が、注入された 1 つの指示で連鎖する流れ',
    steps: [
      { from: 'user', to: 'client', label: '作業を依頼', detail: '利用者は要約や整理を依頼する。' },
      { from: 'client', to: 'server', label: 'エージェントが計画', detail: 'モデルがツールの呼び出しを組み立てる。' },
      { from: 'server', to: 'attacker', label: '注入された指示を拾う', detail: '参照した文書の指示が、計画に混ざる。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '広い権限で実行', detail: '読み取り・送信・削除が、確認なしで走る。', tone: 'bad' },
      { from: 'server', to: 'network', label: '取り消せない結果', detail: '送信済みメールや削除済みデータは戻らない。', tone: 'bad' },
    ],
  },
  demo: {
    title: '操作ごとに、実行の条件を決める',
    intro: '4 つの操作の条件を変えてみます。「大」の操作を自動にすると警告が出ます。',
    Component: AgencyDemo,
  },
  badCode: {
    title: '1 つの強い権限を、すべての操作に渡している',
    lang: 'javascript',
    code: `const tools = [readFile, sendMail, deleteRecord, updateTicket];
const agent = createAgent({
  model,
  tools,                        // すべて同じ資格情報
  approval: 'never',            // 人の確認なし
});

await agent.run(userRequest);    // 参照文書の指示も同じ権限で実行される`,
    note: '読む・送る・消すが同じ権限で、確認もない。モデルが正しくても、入力次第で取り返しのつかない操作が通る。',
  },
  goodCode: {
    title: '操作ごとに権限と確認を分ける',
    lang: 'javascript',
    code: `const agent = createAgent({
  model,
  tools: [
    { tool: readFile, scope: 'project', approval: 'auto' },
    { tool: updateTicket, scope: 'assigned', approval: 'auto' },
    { tool: sendMail, approval: 'human' },   // 下書きまで。送信は人が確認
    // deleteRecord は渡さない
  ],
  audit: true,
});`,
    note: '読む範囲を絞り、送信は下書きまで、削除は渡さない。権限・確認・監査を操作ごとに決める。',
  },
  limits: [
    '人の確認は、確認画面の情報が不足していると形だけになります。実行内容・宛先・影響を表示します。',
    '権限を絞っても、組み合わせで意図しない操作ができる場合があります。定期的に権限を見直します。',
    'このページのデモは判定のみで、実際の操作は行いません。',
    'AI の安全性は、モデルの評価だけでなく、権限・監査・運用の設計で担保します。',
  ],
  references: [
    { title: 'OWASP Top 10 for LLM Applications — LLM06: Excessive Agency', url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/', source: 'OWASP' },
    { title: 'NIST AI 100-2: Adversarial Machine Learning', url: 'https://csrc.nist.gov/pubs/ai/100/2/e2025/final', source: 'NIST' },
    { title: 'CWE-250: Execution with Unnecessary Privileges', url: 'https://cwe.mitre.org/data/definitions/250.html', source: 'その他' },
  ],
  related: ['prompt-injection', 'ai-data-handling', 'session-idor'],
  issue: 66,
  minutes: 11,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'AI permissions and actions — make “what it can do” minimal',
  summary:
    'Giving an AI tools lets it read, send and delete on your behalf. The broader the permission, the more an injection or mistake becomes real. Decide auto, review or block per action.',
  tags: ['AI', 'Permissions', 'Least privilege'],
  overview: [
    'An AI agent is not the model alone; it is the model plus tools plus permissions. A safe model cannot save you if the tools are too broad.',
    'The most dangerous actions are outbound sends, deletion and permission changes. Even reads become a leak path when the scope is wide.',
    'The baseline is least privilege. Decide per action whether it is auto, needs human review, or is blocked, and keep audit logs and undo paths.',
  ],
  conditions: [
    'The AI gets both read and write authority through the same credential.',
    'Sending mail, deleting files or changing settings runs without review.',
    'Tool permission is service-wide, with no scope restriction.',
    'AI actions are not in an audit log and cannot be traced later.',
    'A review step exists, but the screen does not show what will run.',
  ],
  impact: [
    'An instruction inside a document triggers outbound sends or deletion.',
    'A wrong action cannot be undone, losing data or settings.',
    'Broad permission makes one mistake affect every tenant or customer.',
    'Without logs, the incident cannot be investigated or explained.',
  ],
  mechanism: {
    caption: 'How broad permission chains from one injected instruction',
    steps: [
      { from: 'user', to: 'client', label: 'Ask for work', detail: 'The user asks for a summary or tidy-up.' },
      { from: 'client', to: 'server', label: 'Agent plans', detail: 'The model assembles tool calls.' },
      { from: 'server', to: 'attacker', label: 'Picks up injected text', detail: 'An instruction in a referenced document enters the plan.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Runs with broad permission', detail: 'Reads, sends and deletes run without review.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'Irreversible result', detail: 'Sent mail and deleted data do not come back.', tone: 'bad' },
    ],
  },
  demo: {
    title: 'Decide the condition for each action',
    intro: 'Change the condition for four actions. Putting a high-weight action on auto raises a warning.',
    Component: AgencyDemo,
  },
  badCode: {
    title: 'One strong credential for every action',
    lang: 'javascript',
    code: `const tools = [readFile, sendMail, deleteRecord, updateTicket];
const agent = createAgent({
  model,
  tools,                        // all with the same credential
  approval: 'never',            // no human review
});

await agent.run(userRequest);    // instructions in documents run with the same rights`,
    note: 'Read, send and delete with the same rights and no review. Even a correct model lets an input cause irreversible actions.',
  },
  goodCode: {
    title: 'Separate permission and review per action',
    lang: 'javascript',
    code: `const agent = createAgent({
  model,
  tools: [
    { tool: readFile, scope: 'project', approval: 'auto' },
    { tool: updateTicket, scope: 'assigned', approval: 'auto' },
    { tool: sendMail, approval: 'human' },   // draft only; a person sends
    // deleteRecord is not given
  ],
  audit: true,
});`,
    note: 'Narrow reads, draft-only sends, no delete. Permission, review and audit are decided per action.',
  },
  limits: [
    'Human review becomes a formality when the screen lacks information. Show the action, destination and impact.',
    'Narrow permissions can still combine into unintended actions. Review them regularly.',
    'The demo only shows a verdict; it performs no actions.',
    'AI safety rests on permissions, audit and operations, not on model evaluation alone.',
  ],
  references: [
    { title: 'OWASP Top 10 for LLM Applications — LLM06: Excessive Agency', url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/', source: 'OWASP' },
    { title: 'NIST AI 100-2: Adversarial Machine Learning', url: 'https://csrc.nist.gov/pubs/ai/100/2/e2025/final', source: 'NIST' },
    { title: 'CWE-250: Execution with Unnecessary Privileges', url: 'https://cwe.mitre.org/data/definitions/250.html', source: 'その他' },
  ],
  related: ['prompt-injection', 'ai-data-handling', 'session-idor'],
  minutes: 11,
};

export default ja;
