import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';

export function AboutPage() {
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">この教材について</span>
      </nav>

      <header className="lesson__head">
        <p className="eyebrow">ABOUT</p>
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

      <section className="block" aria-labelledby="about-safety">
        <h2 id="about-safety" className="section-title">
          <span className="section-title__no">02</span>安全上の方針
        </h2>
        <div className="panel">
          <ul className="list">
            <li>外部のサイト・サーバー・API への通信、スキャン、診断は行いません。</li>
            <li>入力された HTML・JavaScript・SQL を実行しません。結果は文字と図で示します。</li>
            <li>実在のデータベースや認証基盤には接続せず、固定のダミーデータだけを使います。</li>
            <li>URL を入力する教材でも、名前解決や接続は行わず、判定結果だけを表示します。</li>
            <li>実際の Cookie やストレージを書き換える教材はありません。</li>
          </ul>
        </div>
        <p>
          教材のコード例は理解の補助です。実際のシステムに適用するときは、フレームワークの標準機能と
          組織のガイドラインを優先してください。
        </p>
      </section>

      <section className="block" aria-labelledby="about-how">
        <h2 id="about-how" className="section-title">
          <span className="section-title__no">03</span>使い方
        </h2>
        <ol className="list list--ordered">
          <li>一覧から気になる教材を選びます。検索はタイトル・概要・タグ・本文が対象です。</li>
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
          <span className="section-title__no">04</span>技術構成
        </h2>
        <p>
          React + TypeScript + Vite で構築し、図解は SVG で描いています。暗号の教材では Web Crypto API
          を使い、ダミーデータに対して実際に計算します（模擬表示と区別して表示しています）。
          静的ファイルとして GitHub Pages で公開しているため、サーバー側の処理はありません。
        </p>
      </section>

      <section className="block" aria-labelledby="about-add">
        <h2 id="about-add" className="section-title">
          <span className="section-title__no">05</span>教材の追加
        </h2>
        <p>
          教材は <code>src/lessons/&lt;slug&gt;/index.tsx</code> に 1 ファイルずつ置き、
          <code>src/data/lessons.ts</code> の配列に登録します。型（<code>src/types.ts</code>）が
          必須項目を強制するため、概要・図解・比較・限界・参考資料のどれかが欠けるとビルドが通りません。
          手順の詳細は README を参照してください。
        </p>
      </section>

      <section className="block" aria-labelledby="about-license">
        <h2 id="about-license" className="section-title">
          <span className="section-title__no">06</span>ライセンス
        </h2>
        <p>
          コードは MIT ライセンスです。教材本文の引用・参考にした仕様やドキュメントは、各教材の参考資料に
          出典を記載しています。
        </p>
      </section>
    </article>
  );
}
