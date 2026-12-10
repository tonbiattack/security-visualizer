import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  LAST_REVIEWED,
  REVIEW_SCOPE,
  VOLATILE_LESSONS,
  formatDate,
  nextReviewDate,
} from '../data/review';

export function AboutPage() {
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">この教材について</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">この教材について</h1>
        <p className="lesson__summary">
          Security Visualizer は、Web セキュリティの仕組みを「図解」と「模擬操作」で学ぶための教材集です。
          対策の名前を暗記するのではなく、どの条件で何が起きるのかを確かめられることを目指しています。
        </p>
      </header>

      <section className="block" aria-labelledby="about-scope">
        <h2 id="about-scope" className="section-title">
          <span className="section-title__no">01</span>扱う範囲
        </h2>
        <p>
          全 {LESSONS.length} 教材を {CATEGORIES.length} のカテゴリに分けています。どの教材も、
          概要・発生条件・被害・仕組みの図解・対策前後の比較・コード例・限界・参考資料という同じ構成です。
        </p>
        <ul className="list">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <strong>{category.label}</strong> — {category.description}
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-labelledby="about-tools">
        <h2 id="about-tools" className="section-title">
          <span className="section-title__no">02</span>診断結果と構成から探す
        </h2>
        <p>
          教材を読む入口は、一覧だけではありません。診断レポートの指摘名・別名・CWE 番号から対応する教材を
          引ける「<Link to="/findings">逆引き検索</Link>」と、公開範囲・認証方式・既存の対策から修正の優先度を
          整理する「<Link to="/risk">リスク判定</Link>」を用意しています。
        </p>
        <ul className="list">
          <li>逆引きは表記揺れを吸収し、CWE は脆弱性の分類としてのみ扱います（CVE 番号とは区別）。</li>
          <li>
            リスク判定は {RISK_TOPICS.length} テーマの質問に答えると、成立条件・前提・次に確認すること・推奨対策を返します。
          </li>
          <li>どちらも固定データとブラウザ内の計算だけで動き、回答は保存も送信もしません。</li>
          <li>判定は正式なリスクスコアではなく、未知の回答は「要追加調査」として安全側に倒します。</li>
        </ul>
      </section>

      <section className="block" aria-labelledby="about-safety">
        <h2 id="about-safety" className="section-title">
          <span className="section-title__no">03</span>安全上の方針
        </h2>
        <div className="panel">
          <ul className="list">
            <li>教材の操作によって外部のサイト・サーバー・API へ送信する処理はありません（閲覧数の把握に使う Cloudflare Web Analytics を除く）。スキャンや診断の機能もありません。</li>
            <li>入力された HTML・JavaScript・SQL を実行しません。結果は文字と図で示します。</li>
            <li>実在のデータベースや認証基盤には接続せず、固定のダミーデータだけを使います。</li>
            <li>URL を入力する教材でも、名前解決や接続は行わず、判定結果だけを表示します。</li>
            <li>実際の Cookie やストレージを書き換える教材はありません。</li>
          <li>
            閲覧状況の把握に Cloudflare Web Analytics を使っています。送信先は cloudflareinsights.com で、ページのパス・リファラー・ブラウザ情報などの閲覧計測に限られ、Cookie は使いません。URL のハッシュ（教材の検索語やリスク判定の回答を含む部分）や、教材に入力した内容は送信されません。
          </li>
          </ul>
        </div>
        <p>
          教材のコード例は理解の補助です。実際のシステムに適用するときは、フレームワークの標準機能と
          組織のガイドラインを優先してください。
        </p>
      </section>

      <section className="block" aria-labelledby="about-freshness">
        <h2 id="about-freshness" className="section-title">
          <span className="section-title__no">04</span>内容の確認と更新
        </h2>
        <p>
          教材は仕様とブラウザ実装に依存するため、各教材の参考資料に「最終確認 {formatDate(LAST_REVIEWED)}
          」「出典の件数」「次回見直しの目安 {formatDate(nextReviewDate())}」を表示しています。
          見直しは 6 か月ごと、または主要な仕様・ブラウザの変更があったときに、出典の一次資料と本文を
          突き合わせて行います。目安を過ぎた教材には、その旨を参考資料の節に表示します。
        </p>
        <p>
          {REVIEW_SCOPE}
        </p>
        <p>
          特に仕様変更の影響を受けやすい教材は次のとおりです。読むときは、本文より先に原典の現行版を
          確認してください。
        </p>
        <ul className="list">
          {Object.entries(VOLATILE_LESSONS).map(([slug, reason]) => {
            const lesson = LESSONS.find((item) => item.slug === slug);
            if (!lesson) return null;
            return (
              <li key={slug}>
                <Link to={`/lessons/${slug}`}>{lesson.title}</Link> — {reason}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="block" aria-labelledby="about-how">
        <h2 id="about-how" className="section-title">
          <span className="section-title__no">05</span>使い方
        </h2>
        <ol className="list list--ordered">
          <li>一覧から気になる教材を選びます。検索はタイトル・概要・タグ・本文が対象です。</li>
          <li>診断結果がある場合は「逆引き検索」で指摘名か CWE 番号を入れ、対応する教材へ移ります。</li>
          <li>どこから直すか迷う場合は「リスク判定」で構成を答え、優先度と前提を確認します。</li>
          <li>「仕組みの図解」で再生ボタンを押し、登場人物とデータの流れを順に確認します。</li>
          <li>「対策前後の比較」で条件を切り替え、結果の差分を読みます。</li>
          <li>「コードで比べる」で脆弱な例と修正例を見比べ、最後に限界と参考資料を確認します。</li>
        </ol>
        <p className="about__hint">
          キーボードの <kbd>/</kbd> で検索欄へ移動できます。図解の再生・停止、前後の手順、コードのコピーは
          すべてキーボードで操作できます。
        </p>
      </section>

      <section className="block" aria-labelledby="about-tech">
        <h2 id="about-tech" className="section-title">
          <span className="section-title__no">06</span>技術構成
        </h2>
        <p>
          React + TypeScript + Vite で構築し、図解は SVG で描いています。暗号の教材では Web Crypto API
          を使い、ダミーデータに対して実際に計算します（模擬表示と区別して表示しています）。
          静的ファイルとして GitHub Pages で公開しているため、サーバー側の処理はありません。
        </p>
      </section>

      <section className="block" aria-labelledby="about-add">
        <h2 id="about-add" className="section-title">
          <span className="section-title__no">07</span>教材の追加
        </h2>
        <p>
          教材は <code>src/lessons/&lt;slug&gt;/index.tsx</code> に 1 ファイルずつ置き、
          <code>src/data/lessons.ts</code> の配列に登録します。型（<code>src/types.ts</code>）が
          必須項目を強制するため、概要・図解・比較・限界・参考資料のどれかが欠けるとビルドが通りません。
          手順の詳細は README を参照してください。
        </p>
      </section>

      <section className="block" aria-labelledby="about-practice">
        <h2 id="about-practice" className="section-title">
          <span className="section-title__no">08</span>実務で使う
        </h2>
        <p>
          教材の内容を設計の確認や診断結果の整理に使うための入口を用意しています（<Link to="/practice">実務で使う</Link>）。
          構成シミュレーター、防御策の組合せ、指摘の整理、影響の連鎖、対策の持ち主、OWASP 対応表、横断検索の 7 つです。
          条件は架空のもので、入力はブラウザ内だけで計算し、保存・送信しません。
        </p>
        <p className="about__hint">
          結果は判断の材料であり、安全の証明や正式な診断の代わりではありません。確認事項と限界をあわせて読んでください。
          リスク判定の回答は Markdown / JSON として持ち出せます。
        </p>
      </section>

      <section className="block" aria-labelledby="about-license">
        <h2 id="about-license" className="section-title">
          <span className="section-title__no">09</span>ライセンス
        </h2>
        <p>
          コードは MIT ライセンスです。教材本文の引用・参考にした仕様やドキュメントは、各教材の参考資料に
          出典を記載しています。
        </p>
      </section>
    </article>
  );
}


