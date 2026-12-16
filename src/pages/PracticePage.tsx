import { Link } from 'react-router-dom';
import { useShell } from '../lib/lang';

interface Tool {
  to: string;
  ja: { title: string; body: string };
  en: { title: string; body: string };
}

const TOOLS: Tool[] = [
  {
    to: '/practice/architecture',
    ja: { title: '構成シミュレーター', body: '公開範囲・認証・入口の防御などから、各リスクの到達しやすさを確認する。' },
    en: {
      title: 'Architecture simulator',
      body: 'Check how reachable each risk is from exposure, authentication and edge controls.',
    },
  },
  {
    to: '/practice/defenses',
    ja: { title: '防御策の組合せ', body: '選んだ対策が原因を断つのか、検知・低減なのかを整理する。' },
    en: {
      title: 'Control combinations',
      body: 'Sort selected controls into root-cause fixes, detection and risk reduction.',
    },
  },
  {
    to: '/practice/triage',
    ja: { title: '診断指摘の整理', body: '指摘を影響・原因・対策・残存リスクの順に整理し、Markdown で持ち出す。' },
    en: {
      title: 'Triage findings',
      body: 'Order findings by impact, cause, fix and residual risk, then export as Markdown.',
    },
  },
  {
    to: '/practice/chains',
    ja: { title: '影響の連鎖', body: '弱点がどの条件で次の段階へ進むかを、防御点とあわせて確認する。' },
    en: {
      title: 'Impact chains',
      body: 'See under which conditions a weakness advances to the next stage, and where a control stops it.',
    },
  },
  {
    to: '/practice/owners',
    ja: { title: '対策の持ち主', body: '対策ごとに主担当・共同・確認先を役割で整理する。' },
    en: {
      title: 'Control owners',
      body: 'Assign a primary owner, collaborators and reviewers by role for each control.',
    },
  },
  {
    to: '/practice/owasp',
    ja: { title: 'OWASP 対応表', body: '教材が OWASP Top 10 のどこに関係し、どこを扱っていないかを確認する。' },
    en: {
      title: 'OWASP coverage',
      body: 'See where each lesson maps to the OWASP Top 10 and where it is not covered.',
    },
  },
  {
    to: '/practice/search',
    ja: { title: '横断検索', body: '教材・用語・逆引き・CWE・カテゴリをまとめて検索する。' },
    en: {
      title: 'Cross search',
      body: 'Search lessons, glossary terms, findings, CWEs and categories in one place.',
    },
  },
  {
    to: '/practice/scenarios',
    ja: {
      title: '総合シナリオ演習',
      body: '架空の構成図・制約・ログ・診断指摘から、信頼境界・リスク・対策の位置づけ・追加確認を順に判断する。',
    },
    en: {
      title: 'Scenario exercises',
      body: 'Judge trust boundaries, risk, what a change does and what to confirm from fictional diagrams, constraints, logs and findings.',
    },
  },
  {
    to: '/review',
    ja: { title: '設計レビュー', body: '構成の条件から、確認項目・理由・確認方法・教材リンク・出典をまとめる。' },
    en: {
      title: 'Design review',
      body: 'From architecture conditions, produce checks with reasons, how to verify them, lesson links and sources.',
    },
  },
  {
    to: '/review/ai',
    ja: {
      title: 'AI・LLM 設計レビュー',
      body: 'モデル・RAG・MCP・ツールなどの条件から、確認事項と対策前後の残存リスクを整理する。',
    },
    en: {
      title: 'AI / LLM design review',
      body: 'From model, RAG, MCP and tool conditions, produce checks and the residual risk before and after a change.',
    },
  },
  {
    to: '/compare',
    ja: { title: 'Before / After 比較', body: '変更前後の構成と対策を比べ、根本解消・到達低減・検知のみ・悪化を分ける。' },
    en: {
      title: 'Before / after comparison',
      body: 'Compare architecture and controls before and after a change: root fix, reduced reach, detection only, or worse.',
    },
  },
  {
    to: '/build',
    ja: { title: '構成図ビルダー', body: '要素を並べてリクエストの流れを整理し、確認点と教材へのリンクを出す。' },
    en: {
      title: 'Architecture builder',
      body: 'Arrange components into a request flow and get checks plus lesson links.',
    },
  },
  {
    to: '/cases',
    ja: { title: '事故ケース', body: '公開情報で知られる事例を、確認できたことと不明なことに分けて読む。' },
    en: {
      title: 'Incident cases',
      body: 'Read public incidents split into what is confirmed and what remains unknown.',
    },
  },
  {
    to: '/cves',
    ja: { title: 'CVE・CWE 参照', body: '代表的な CVE を、悪用の確認状況と教材への導線つきで引く。' },
    en: {
      title: 'CVE / CWE reference',
      body: 'Look up representative CVEs with exploitation status and links to lessons.',
    },
  },
  {
    to: '/cases/compare',
    ja: {
      title: '事故から学ぶ仮想 Before / After',
      body: '公開情報の事実を確認し、教材用の架空の対策で前後を比べる。実際に防げたとは断定しない。',
    },
    en: {
      title: 'Virtual before / after from incidents',
      body: 'Read the published facts, then compare a fictional measure. It does not claim the incident would have been prevented.',
    },
  },
  {
    to: '/cases/lessons',
    ja: {
      title: '事故の教訓タグから横断学習',
      body: '実在事故の持ち帰りをタグで分類し、関連する事故・教材・設計レビュー項目・クイズを横断して辿る。',
    },
    en: {
      title: 'Cross-cutting learning from incident lesson tags',
      body: 'Classify incident takeaways by tag and follow related incidents, lessons, design review items and quizzes.',
    },
  },
  {
    to: '/cases/timeline',
    ja: {
      title: '実在事故の年代別年表',
      body: '複数の事故を発生日・発覚日・公表日・続報に分けて年代・月別に俯瞰し、種別・企業・関連教材で絞り込む。',
    },
    en: {
      title: 'Chronology of real incidents',
      body: 'View incidents by year and month, separating occurrence, detection, disclosure and follow-ups, and filter by kind, organization or lesson.',
    },
  },
  {
    to: '/cases/compare-incidents',
    ja: {
      title: '同種の実在事故を企業横断で比較',
      body: '事故種別・信頼境界・原因・影響・対応・教訓を企業をまたいで比較し、同一イベントの重複集計を避ける。',
    },
    en: {
      title: 'Compare similar real incidents across companies',
      body: 'Compare kind, trust boundary, cause, impact, response and lessons across companies without double-counting the same event.',
    },
  },
  {
    to: '/cases/quiz',
    ja: { title: '事故ケーススタディ', body: '公開情報で確認できたことだけを根拠に、最初の確認を選ぶ。' },
    en: { title: 'Incident case study', body: 'Decide what to check first, grounded only in public disclosures.' },
  },
  {
    to: '/practice/languages',
    ja: {
      title: '言語別セキュア実装例',
      body: 'SQL インジェクション・認可・入力検証・SSRF・エラー処理と秘密管理を、Go・Java・TypeScript・Python の安全な実装で比べる。',
    },
    en: {
      title: 'Secure examples by language',
      body: 'Compare safe implementations in Go, Java, TypeScript and Python across SQL injection, authorization, input validation, SSRF, and error handling and secrets.',
    },
  },
  {
    to: '/practice/layers',
    ja: {
      title: 'レイヤー別セキュリティ構成',
      body: 'Web / API・クラウド・AI エージェントの 3 つの架空構成を、層ごとの責任・信頼境界・対策の位置づけと判断問題で学ぶ。',
    },
    en: {
      title: 'Layered security architecture',
      body: 'Follow three fictional systems—web / API, cloud and AI agent—layer by layer with responsibilities, trust boundaries and judgement questions.',
    },
  },
  {
    to: '/quiz',
    ja: { title: '実務クイズ', body: '状況に対して、まず何を確認し、どこまでを不明として残すかを問う。' },
    en: {
      title: 'Practice quiz',
      body: 'Given a situation, decide what to check first and what to leave as unknown.',
    },
  },
];

export function PracticePage() {
  const { lang } = useShell();
  const en = lang === 'en';
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={en ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{en ? 'Lessons' : '教材一覧'}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{en ? 'Practice' : '実務で使う'}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{en ? 'Practice' : '実務で使う'}</h1>
        <p className="lesson__summary">
          {en
            ? 'Tools for using what you learned in design reviews and finding triage. Every scenario is fictional and all input stays in your browser. They are not a substitute for a real assessment or a security exemption.'
            : '教材で学んだ内容を、設計の確認や診断結果の整理に使うための道具です。どれも架空の条件を扱い、入力した内容はブラウザ内だけで処理します。正式な診断や対応免除の代わりにはなりません。'}
        </p>
      </header>

      <section className="block" aria-labelledby="practice-tools">
        <h2 id="practice-tools" className="section-title">
          <span className="section-title__no">01</span>
          {en ? 'Tools' : '道具'}
        </h2>
        <ul className="tool-grid">
          {TOOLS.map((tool) => {
            const copy = en ? tool.en : tool.ja;
            return (
              <li key={tool.to}>
                <Link className="tool-card" to={tool.to}>
                  <span className="tool-card__title">{copy.title}</span>
                  <span className="tool-card__body">{copy.body}</span>
                  <span className="tool-card__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="note">
          {en
            ? 'Results are inputs for judgement, not proof of safety. Always read the checks and limitations together.'
            : '結果は判断の材料であり、安全の証明ではありません。確認事項と限界を必ずあわせて読んでください。'}
        </p>
      </section>
    </article>
  );
}
