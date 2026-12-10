import { Link } from 'react-router-dom';

const TOOLS = [
  {
    to: '/practice/architecture',
    title: '構成シミュレーター',
    body: '公開範囲・認証・入口の防御などから、各リスクの到達しやすさを確認する。',
  },
  {
    to: '/practice/defenses',
    title: '防御策の組合せ',
    body: '選んだ対策が原因を断つのか、検知・低減なのかを整理する。',
  },
  {
    to: '/practice/triage',
    title: '診断指摘の整理',
    body: '指摘を影響・原因・対策・残存リスクの順に整理し、Markdown で持ち出す。',
  },
  {
    to: '/practice/chains',
    title: '影響の連鎖',
    body: '弱点がどの条件で次の段階へ進むかを、防御点とあわせて確認する。',
  },
  {
    to: '/practice/owners',
    title: '対策の持ち主',
    body: '対策ごとに主担当・共同・確認先を役割で整理する。',
  },
  {
    to: '/practice/owasp',
    title: 'OWASP 対応表',
    body: '教材が OWASP Top 10 のどこに関係し、どこを扱っていないかを確認する。',
  },
  {
    to: '/practice/search',
    title: '横断検索',
    body: '教材・用語・逆引き・CWE・カテゴリをまとめて検索する。',
  },
  {
    to: '/review',
    title: '設計レビュー',
    body: '構成の条件から、確認項目・理由・確認方法・教材リンク・出典をまとめる。',
  },
  {
    to: '/compare',
    title: 'Before / After 比較',
    body: '変更前後の構成と対策を比べ、根本解消・到達低減・検知のみ・悪化を分ける。',
  },
  {
    to: '/build',
    title: '構成図ビルダー',
    body: '要素を並べてリクエストの流れを整理し、確認点と教材へのリンクを出す。',
  },
  {
    to: '/cases',
    title: '事故ケース',
    body: '公開情報で知られる事例を、確認できたことと不明なことに分けて読む。',
  },
  {
    to: '/quiz',
    title: '実務クイズ',
    body: '状況に対して、まず何を確認し、どこまでを不明として残すかを問う。',
  },
];

export function PracticePage() {
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">実務で使う</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">実務で使う</h1>
        <p className="lesson__summary">
          教材で学んだ内容を、設計の確認や診断結果の整理に使うための道具です。
          どれも架空の条件を扱い、入力した内容はブラウザ内だけで処理します。正式な診断や対応免除の代わりにはなりません。
        </p>
      </header>

      <section className="block" aria-labelledby="practice-tools">
        <h2 id="practice-tools" className="section-title">
          <span className="section-title__no">01</span>道具
        </h2>
        <ul className="tool-grid">
          {TOOLS.map((tool) => (
            <li key={tool.to}>
              <Link className="tool-card" to={tool.to}>
                <span className="tool-card__title">{tool.title}</span>
                <span className="tool-card__body">{tool.body}</span>
                <span className="tool-card__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="note">
          結果は判断の材料であり、安全の証明ではありません。確認事項と限界を必ずあわせて読んでください。
        </p>
      </section>
    </article>
  );
}
