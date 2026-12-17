import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { CATEGORIES } from '../data/categories';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  LAST_REVIEWED,
  REVIEW_SCOPE,
  VOLATILE_LESSONS,
  formatDate,
  nextReviewDate,
} from '../data/review';
import { useShell } from '../lib/lang';

const VOLATILE_EN: Record<string, string> = {
  'cookie-attributes': 'SameSite defaults and browser behavior change over time; check the current browser documentation first.',
  'same-origin-cors': 'Preflight rules and credential handling depend on current specs and browser versions.',
  'csp-clickjacking': 'CSP directives and browser support are revised often; verify the current specification.',
  'jwt': 'JWT best practice (algorithms, claim validation) is updated by RFCs and library guidance.',
  'oauth-pkce': 'OAuth 2.0 security guidance and PKCE requirements evolve with the BCP.',
  'http-tls': 'TLS versions, cipher suites and HSTS behavior follow current standards and browser policy.',
};

export function AboutPage() {
  const { lang } = useShell();
  const en = lang === 'en';
  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={en ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{en ? 'Lessons' : '教材一覧'}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{en ? 'About' : 'この教材について'}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{en ? 'About this site' : 'この教材について'}</h1>
        <p className="lesson__summary">
          {en
            ? 'Security Visualizer is a set of lessons for learning how web security works through diagrams and in-browser simulations. The goal is not to memorise control names, but to see what happens under which conditions.'
            : 'Security Visualizer は、Web セキュリティの仕組みを「図解」と「模擬操作」で学ぶための教材集です。対策の名前を暗記するのではなく、どの条件で何が起きるのかを確かめられることを目指しています。'}
        </p>
      </header>

      <section className="block" aria-labelledby="about-scope">
        <h2 id="about-scope" className="section-title">
          <span className="section-title__no">01</span>
          {en ? 'Scope' : '扱う範囲'}
        </h2>
        <p>
          {en
            ? `${LESSONS.length} lessons in ${CATEGORIES.length} categories. Every lesson follows the same structure: overview, trigger conditions, impact, mechanism diagram, before/after comparison, code samples, limits and references.`
            : `全 ${LESSONS.length} 教材を ${CATEGORIES.length} のカテゴリに分けています。どの教材も、概要・発生条件・被害・仕組みの図解・対策前後の比較・コード例・限界・参考資料という同じ構成です。`}
        </p>
        <ul className="list">
          {CATEGORIES.map((category) => {
            const copy = en
              ? {
                  network: ['Transport protection', 'HTTP versus HTTPS, TLS, and where interception and tampering happen.'],
                  crypto: ['Cryptography', 'Symmetric and public-key encryption, signatures and hashes with real computation.'],
                  browser: ['Browser defences', 'Same-origin policy, CORS, CSP and iframe embedding restrictions.'],
                  cookie: ['Cookies and state', 'When Secure, HttpOnly and SameSite actually protect a cookie.'],
                  appsec: ['Web application vulnerabilities', 'Trigger conditions and controls for XSS, CSRF, SQL injection and SSRF.'],
                  auth: ['Authentication and authorization', 'Sessions, JWT, OAuth 2.0 with PKCE, and object-level authorization.'],
                }[category.id] ?? [category.label, category.description]
              : [category.label, category.description];
            return (
              <li key={category.id}>
                <strong>{copy[0]}</strong> — {copy[1]}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="block" aria-labelledby="about-tools">
        <h2 id="about-tools" className="section-title">
          <span className="section-title__no">02</span>
          {en ? 'Start from findings and architecture' : '診断結果と構成から探す'}
        </h2>
        <p>
          {en ? (
            <>
              The lesson list is not the only entry point. <NewTabLink to="/findings">Finder</NewTabLink> maps finding
              names, aliases and CWE numbers to lessons. <NewTabLink to="/risk">Risk check</NewTabLink> orders work from
              exposure, authentication and existing controls.
            </>
          ) : (
            <>
              教材を読む入口は、一覧だけではありません。診断レポートの指摘名・別名・CWE 番号から対応する教材を
              引ける「<NewTabLink to="/findings">逆引き検索</NewTabLink>」と、公開範囲・認証方式・既存の対策から修正の優先度を
              整理する「<NewTabLink to="/risk">リスク判定</NewTabLink>」を用意しています。
            </>
          )}
        </p>
        <ul className="list">
          {en ? (
            <>
              <li>Finder absorbs spelling variants; CWE numbers are used only as vulnerability classes (not CVE).</li>
              <li>
                Risk check asks questions across {RISK_TOPICS.length} themes and returns trigger conditions,
                assumptions, next checks and recommended controls.
              </li>
              <li>Both run on fixed data and in-browser calculation; answers are neither stored nor sent.</li>
              <li>Results are not a formal risk score; unknown answers stay on the safe side as &quot;needs investigation&quot;.</li>
            </>
          ) : (
            <>
              <li>逆引きは表記揺れを吸収し、CWE は脆弱性の分類としてのみ扱います（CVE 番号とは区別）。</li>
              <li>
                リスク判定は {RISK_TOPICS.length} テーマの質問に答えると、成立条件・前提・次に確認すること・推奨対策を返します。
              </li>
              <li>どちらも固定データとブラウザ内の計算だけで動き、回答は保存も送信もしません。</li>
              <li>判定は正式なリスクスコアではなく、未知の回答は「要追加調査」として安全側に倒します。</li>
            </>
          )}
        </ul>
      </section>

      <section className="block" aria-labelledby="about-safety">
        <h2 id="about-safety" className="section-title">
          <span className="section-title__no">03</span>
          {en ? 'Safety policy' : '安全上の方針'}
        </h2>
        <div className="panel">
          <ul className="list">
            {en ? (
              <>
                <li>Nothing you do in a lesson sends data to external sites, servers or APIs (except Cloudflare Web Analytics for page views). There are no scanning or diagnostic features.</li>
                <li>Entered HTML, JavaScript and SQL are never executed; results are shown as text and diagrams.</li>
                <li>No real databases or identity providers are contacted; only fixed dummy data is used.</li>
                <li>Lessons that take a URL do not resolve or connect to it; they only show the judgement.</li>
                <li>No lesson rewrites your real cookies or storage.</li>
                <li>
                  Page views are measured with Cloudflare Web Analytics. Data goes to cloudflareinsights.com and is limited to page path, referrer and browser information; no cookies are used. URL hashes (including lesson search terms and risk answers) and anything you type into a lesson are not sent.
                </li>
              </>
            ) : (
              <>
                <li>教材の操作によって外部のサイト・サーバー・API へ送信する処理はありません（閲覧数の把握に使う Cloudflare Web Analytics を除く）。スキャンや診断の機能もありません。</li>
                <li>入力された HTML・JavaScript・SQL を実行しません。結果は文字と図で示します。</li>
                <li>実在のデータベースや認証基盤には接続せず、固定のダミーデータだけを使います。</li>
                <li>URL を入力する教材でも、名前解決や接続は行わず、判定結果だけを表示します。</li>
                <li>実際の Cookie やストレージを書き換える教材はありません。</li>
                <li>
                  閲覧状況の把握に Cloudflare Web Analytics を使っています。送信先は cloudflareinsights.com で、ページのパス・リファラー・ブラウザ情報などの閲覧計測に限られ、Cookie は使いません。URL のハッシュ（教材の検索語やリスク判定の回答を含む部分）や、教材に入力した内容は送信されません。
                </li>
              </>
            )}
          </ul>
        </div>
        <p>
          {en
            ? 'Code samples are aids for understanding. When applying them to real systems, prefer your framework defaults and your organization guidelines.'
            : '教材のコード例は理解の補助です。実際のシステムに適用するときは、フレームワークの標準機能と組織のガイドラインを優先してください。'}
        </p>
      </section>

      <section className="block" aria-labelledby="about-freshness">
        <h2 id="about-freshness" className="section-title">
          <span className="section-title__no">04</span>
          {en ? 'Review and updates' : '内容の確認と更新'}
        </h2>
        <p>
          {en
            ? `Lessons depend on specifications and browser behavior, so each reference section shows "last checked ${formatDate(LAST_REVIEWED)}", the number of sources, and "next review ${formatDate(nextReviewDate())}". Reviews happen every six months or when a major specification or browser change lands, by comparing primary sources with the text. Lessons past their review date say so in the references section.`
            : `教材は仕様とブラウザ実装に依存するため、各教材の参考資料に「最終確認 ${formatDate(LAST_REVIEWED)}」「出典の件数」「次回見直しの目安 ${formatDate(nextReviewDate())}」を表示しています。見直しは 6 か月ごと、または主要な仕様・ブラウザの変更があったときに、出典の一次資料と本文を突き合わせて行います。目安を過ぎた教材には、その旨を参考資料の節に表示します。`}
        </p>
        {!en ? <p>{REVIEW_SCOPE}</p> : null}
        <p>
          {en
            ? 'These lessons are most likely to be affected by specification changes. Check the current primary source before the text.'
            : '特に仕様変更の影響を受けやすい教材は次のとおりです。読むときは、本文より先に原典の現行版を確認してください。'}
        </p>
        <ul className="list">
          {Object.entries(VOLATILE_LESSONS).map(([slug, reason]) => {
            const lesson = LESSONS.find((item) => item.slug === slug);
            if (!lesson) return null;
            const title = en ? (LESSON_EN[slug]?.title ?? lesson.title) : lesson.title;
            return (
              <li key={slug}>
                <NewTabLink to={`/lessons/${slug}`}>{title}</NewTabLink> — {en ? (VOLATILE_EN[slug] ?? '') : reason}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="block" aria-labelledby="about-how">
        <h2 id="about-how" className="section-title">
          <span className="section-title__no">05</span>
          {en ? 'How to use it' : '使い方'}
        </h2>
        <ol className="list list--ordered">
          {en ? (
            <>
              <li>Pick a lesson from the list. Search covers titles, summaries, tags and body text.</li>
              <li>If you have a finding, use Finder with its name or CWE number to jump to the matching lesson.</li>
              <li>If you are unsure what to fix first, answer the Risk check questions to see priority and assumptions.</li>
              <li>In the mechanism diagram, press play and follow the actors and data step by step.</li>
              <li>In the before/after comparison, toggle the conditions and read the difference.</li>
              <li>In the code section, compare the vulnerable and fixed samples, then read the limits and references.</li>
            </>
          ) : (
            <>
              <li>一覧から気になる教材を選びます。検索はタイトル・概要・タグ・本文が対象です。</li>
              <li>診断結果がある場合は「逆引き検索」で指摘名か CWE 番号を入れ、対応する教材へ移ります。</li>
              <li>どこから直すか迷う場合は「リスク判定」で構成を答え、優先度と前提を確認します。</li>
              <li>「仕組みの図解」で再生ボタンを押し、登場人物とデータの流れを順に確認します。</li>
              <li>「対策前後の比較」で条件を切り替え、結果の差分を読みます。</li>
              <li>「コードで比べる」で脆弱な例と修正例を見比べ、最後に限界と参考資料を確認します。</li>
            </>
          )}
        </ol>
        <p className="about__hint">
          {en ? (
            <>
              Press <kbd>/</kbd> to jump to search. Move between diagram steps with <kbd>←</kbd> <kbd>→</kbd>;
              playback, playback speed and code copying all work from the keyboard.
            </>
          ) : (
            <>
              キーボードの <kbd>/</kbd> で検索欄へ移動できます。図解は <kbd>←</kbd> <kbd>→</kbd> で手順を移動でき、再生・停止、再生速度の変更、コードのコピーもキーボードで操作できます。
              すべてキーボードで操作できます。
            </>
          )}
        </p>
      </section>

      <section className="block" aria-labelledby="about-tech">
        <h2 id="about-tech" className="section-title">
          <span className="section-title__no">06</span>
          {en ? 'Stack' : '技術構成'}
        </h2>
        <p>
          {en
            ? 'Built with React, TypeScript and Vite; diagrams are SVG. Cryptography lessons use the Web Crypto API on dummy data (labeled separately from simulations). The site is served as static files on GitHub Pages, so there is no server-side processing.'
            : 'React + TypeScript + Vite で構築し、図解は SVG で描いています。暗号の教材では Web Crypto API を使い、ダミーデータに対して実際に計算します（模擬表示と区別して表示しています）。静的ファイルとして GitHub Pages で公開しているため、サーバー側の処理はありません。'}
        </p>
      </section>

      <section className="block" aria-labelledby="about-add">
        <h2 id="about-add" className="section-title">
          <span className="section-title__no">07</span>
          {en ? 'Adding a lesson' : '教材の追加'}
        </h2>
        <p>
          {en ? (
            <>
              Each lesson lives in <code>src/lessons/&lt;slug&gt;/index.tsx</code> and is registered in the
              array in <code>src/data/lessons.ts</code>. The types in <code>src/types.ts</code> require every
              section, so a lesson missing an overview, diagram, comparison, limits or references fails the
              build. See the README for the full steps.
            </>
          ) : (
            <>
              教材は <code>src/lessons/&lt;slug&gt;/index.tsx</code> に 1 ファイルずつ置き、
              <code>src/data/lessons.ts</code> の配列に登録します。型（<code>src/types.ts</code>）が
              必須項目を強制するため、概要・図解・比較・限界・参考資料のどれかが欠けるとビルドが通りません。
              手順の詳細は README を参照してください。
            </>
          )}
        </p>
      </section>

      <section className="block" aria-labelledby="about-practice">
        <h2 id="about-practice" className="section-title">
          <span className="section-title__no">08</span>
          {en ? 'Practice' : '実務で使う'}
        </h2>
        <p>
          {en ? (
            <>
              Entry points for using lessons in design reviews and finding triage live under{' '}
              <NewTabLink to="/practice">Practice</NewTabLink>: architecture simulator, control combinations, triage,
              impact chains, control owners, OWASP coverage and cross search. Conditions are fictional, input
              is calculated in the browser, and nothing is stored or sent.
            </>
          ) : (
            <>
              教材の内容を設計の確認や診断結果の整理に使うための入口を用意しています（<NewTabLink to="/practice">実務で使う</NewTabLink>）。
              構成シミュレーター、防御策の組合せ、指摘の整理、影響の連鎖、対策の持ち主、OWASP 対応表、横断検索の 7 つです。
              条件は架空のもので、入力はブラウザ内だけで計算し、保存・送信しません。
            </>
          )}
        </p>
        <p className="about__hint">
          {en
            ? 'Results support judgement; they are not proof of safety or a substitute for a real assessment. Read the checks and limits together. Risk answers can be exported as Markdown or JSON.'
            : '結果は判断の材料であり、安全の証明や正式な診断の代わりではありません。確認事項と限界をあわせて読んでください。リスク判定の回答は Markdown / JSON として持ち出せます。'}
        </p>
      </section>

      <section className="block" aria-labelledby="about-license">
        <h2 id="about-license" className="section-title">
          <span className="section-title__no">09</span>
          {en ? 'License' : 'ライセンス'}
        </h2>
        <p>
          {en
            ? 'The code is MIT licensed. Specifications and documents quoted in lessons are credited in each lesson reference list.'
            : 'コードは MIT ライセンスです。教材本文の引用・参考にした仕様やドキュメントは、各教材の参考資料に出典を記載しています。'}
        </p>
      </section>

      <section className="block" aria-labelledby="about-feedback">
        <h2 id="about-feedback" className="section-title">
          <span className="section-title__no">10</span>
          {en ? 'Feedback and corrections' : 'フィードバックと訂正'}
        </h2>
        <p>
          {en ? (
            <>
              If you find an error, a broken link or a judgement you disagree with, open an issue from the{' '}
              <a href="https://github.com/tonbiattack/security-visualizer/issues/new/choose" target="_blank" rel="noopener noreferrer">
                issue templates
              </a>{' '}
              (lesson correction, bug report or feedback). For corrections, include the lesson URL, the section,
              the current text and a primary source. Requests to scan or attack third-party sites are out of scope.
            </>
          ) : (
            <>
              誤り・リンク切れ・判断に納得できない点があれば、
              <a href="https://github.com/tonbiattack/security-visualizer/issues/new/choose" target="_blank" rel="noopener noreferrer">
                Issue テンプレート
              </a>
              （教材の訂正・不具合・感想）から報告できます。訂正の場合は、教材の URL・該当箇所・現在の記述・一次資料を添えてください。
              第三者のサイトへのスキャンや攻撃の依頼は対象外です。
            </>
          )}
        </p>
        <p className="about__hint">
          {en
            ? 'This site is learning material. It is not a scanner, a diagnosis service or a compliance certificate.'
            : 'このサイトは学習用の教材です。スキャナーや正式な診断サービス、準拠証明の代わりではありません。'}
        </p>
      </section>
    </article>
  );
}

