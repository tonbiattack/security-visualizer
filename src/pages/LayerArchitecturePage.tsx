import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  ARCHITECTURE_LABELS,
  ARCHITECTURE_ORDER,
  LAYER_CHECKED_ON,
  getArchitecture,
  referenceLabel,
  type ArchitectureId,
  type LayerReference,
} from '../data/layers';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { ZONE_LABEL } from '../data/scenarios';
import { useShell } from '../lib/lang';
import {
  architectureLessons,
  architectureQuestions,
  gradeLayerQuestions,
  isArchitectureId,
  layerControlKindLabel,
  layerFlow,
  layerVulnerabilityKindLabel,
  type LayerAnswerMap,
  type LayerLang,
} from '../lib/layers';
import { Segmented } from '../components/controls';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));
const STORAGE_KEY = 'sv-layer-quiz-v1';

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '実務',
    crumbPage: 'レイヤー別セキュリティ構成',
    title: 'レイヤー別セキュリティ構成',
    lead: 'Web / API・クラウド・AI エージェントの 3 つの架空構成を、ブラウザからデータ、モデルからツールまで層ごとに追います。各層の責任・信頼境界・通信・不足しがちな確認を読み、原因に向き合う対策と緩和策を分けて考えます。',
    aboutTitle: 'この教材の前提',
    aboutLead:
      '構成はすべて学習用の架空モデルで、実在の組織・製品の評価ではありません。特定の WAF・CDN・クラウド・モデルを置けば安全になるという主張でもなく、実際の侵入経路の再現でもありません。',
    checked: '確認日',
    architecturesLabel: '構成',
    layersLabel: '層',
    questionsLabel: '判断問題',
    count: (architectures: number, layers: number, questions: number) =>
      `構成 ${architectures}・層 ${layers}・判断問題 ${questions}`,
    architectureLabel: '構成を選ぶ',
    goalTitle: 'この構成で学ぶこと',
    flowTitle: '信頼境界の順にたどる',
    flowLead: '左が社外に近く、右がデータや効果に近い層です。層の間は信頼境界であり、内側にあるというだけで安全とはみなしません。',
    edgesTitle: '層の間の通信と境界',
    boundaryLabel: '境界',
    dataLabel: '渡すもの',
    layerNo: '層',
    responsibility: '担当すること',
    boundary: '信頼境界での位置づけ',
    communication: '次の層へ渡すもの',
    notEnough: 'この層だけでは足りない理由',
    vulnerabilities: '起こりうる問題',
    controls: '対策の位置づけ',
    references: '公式資料と範囲',
    checkedOn: '層の確認日',
    version: '版・確認',
    scope: '前提とする範囲',
    limit: '資料だけでは扱えない残余',
    lessons: '関連する教材',
    limits: '全構成の前提と限界',
    openLesson: '教材を開く',
    quizTitle: '原因に向き合う対策を選ぶ',
    quizLead:
      '各層の問題に対して 1 つ選びます。緩和策は影響を減らせても原因を除かないため、根本対策がある場合はそちらを選びます。前提が確認できないときは判断を保留する選択肢も選べますが、根本原因が見えている問題では追加確認だけでは対策になりません。',
    answerLabel: '回答',
    grade: '採点する',
    reset: '回答を消す',
    answered: (answered: number, total: number) => `回答済み ${answered} / ${total}`,
    result: (correct: number, total: number) => `正解 ${correct} / ${total}`,
    pending: '未回答があります。すべて回答すると採点できます。',
    correct: '正解',
    wrong: '不正解',
    unanswered: '未回答',
    answerDetail: '正解の理由',
    correctAnswer: '正解の選択肢',
    saved: '回答はこの端末のブラウザに保存されます。送信はしません。',
    resetDone: '回答を消しました。',
    noArchitecture: '構成が見つかりません。',
    relatedTools: '関連する実務ツール',
    toolScenarios: '総合シナリオ演習',
    toolReview: '設計レビュー',
    toolLanguages: '言語別セキュア実装例',
    toolCompare: '対策の前後比較',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Practice',
    crumbPage: 'Layered security architecture',
    title: 'Layered security architecture',
    lead: 'Follow three fictional systems—web / API, cloud and an AI agent—layer by layer from browser to data and from model to tool. Read each layer’s responsibility, trust boundary, traffic and commonly missing check, and separate root-cause fixes from mitigations.',
    aboutTitle: 'Assumptions for this material',
    aboutLead:
      'Every system is a fictional learning model, not an assessment of a real organization or product. It does not claim that adding a particular WAF, CDN, cloud or model makes a system safe, and it is not a reproduction of any real intrusion path.',
    checked: 'Checked',
    architecturesLabel: 'Systems',
    layersLabel: 'Layers',
    questionsLabel: 'Judgement questions',
    count: (architectures: number, layers: number, questions: number) =>
      `${architectures} systems / ${layers} layers / ${questions} judgement questions`,
    architectureLabel: 'Choose a system',
    goalTitle: 'What this system teaches',
    flowTitle: 'Follow the trust boundaries',
    flowLead: 'The left is closest to outside parties; the right is closest to data or real-world effects. The spaces between layers are trust boundaries, and being inside does not by itself make traffic safe.',
    edgesTitle: 'Traffic and boundaries between layers',
    boundaryLabel: 'Boundary',
    dataLabel: 'What passes',
    layerNo: 'Layer',
    responsibility: 'Responsibility',
    boundary: 'Position at the trust boundary',
    communication: 'What it passes inward',
    notEnough: 'Why this layer alone is not enough',
    vulnerabilities: 'What can go wrong',
    controls: 'Position of each control',
    references: 'Official references and scope',
    checkedOn: 'Layer checked',
    version: 'Version / checked',
    scope: 'Assumed scope',
    limit: 'What the source does not cover',
    lessons: 'Related lessons',
    limits: 'Assumptions and limits across all systems',
    openLesson: 'Open lesson',
    quizTitle: 'Choose the root-cause fix',
    quizLead:
      'Pick one choice for each problem in the layers. A mitigation can reduce impact without removing the cause, so choose the root-cause fix when one exists. Leaving a judgement open is valid when an assumption is unknown, but confirmation alone is not a fix where the root cause is visible.',
    answerLabel: 'Answer',
    grade: 'Grade',
    reset: 'Clear answers',
    answered: (answered: number, total: number) => `Answered ${answered} / ${total}`,
    result: (correct: number, total: number) => `Correct ${correct} / ${total}`,
    pending: 'Some questions are unanswered. Answer all of them to grade.',
    correct: 'Correct',
    wrong: 'Incorrect',
    unanswered: 'Unanswered',
    answerDetail: 'Why this is the answer',
    correctAnswer: 'Correct choice',
    saved: 'Answers are saved in this browser on this device and are never sent.',
    resetDone: 'Answers cleared.',
    noArchitecture: 'System not found.',
    relatedTools: 'Related practice tools',
    toolScenarios: 'Scenario exercises',
    toolReview: 'Design review',
    toolLanguages: 'Secure examples by language',
    toolCompare: 'Before / after comparison',
  },
} as const;

function architectureIdFrom(value: string | null): ArchitectureId {
  return isArchitectureId(value) ? value : ARCHITECTURE_ORDER[0];
}

function loadAnswers(): LayerAnswerMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: LayerAnswerMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'string') result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

export function LayerArchitecturePage() {
  const { lang: shellLang } = useShell();
  const lang: LayerLang = shellLang === 'en' ? 'en' : 'ja';
  const text = TEXT[lang];
  const [params, setParams] = useSearchParams();
  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const architectureId = architectureIdFrom(params.get('arch'));
  const architecture = getArchitecture(architectureId);
  const [answers, setAnswers] = useState<LayerAnswerMap>(loadAnswers);
  const [resetMessage, setResetMessage] = useState(false);
  const [graded, setGraded] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      /* 保存できない環境でも動作は続ける */
    }
  }, [answers]);

  const updateArchitecture = (value: string) => {
    if (!isArchitectureId(value)) return;
    const next = new URLSearchParams(paramsRef.current);
    next.set('arch', value);
    paramsRef.current = next;
    setParams(next, { replace: true });
    setResetMessage(false);
    setGraded(false);
  };

  const layers = useMemo(() => (architecture ? layerFlow(architecture) : []), [architecture]);
  const questionSet = useMemo(() => (architecture ? architectureQuestions(architecture) : null), [architecture]);
  const questions = questionSet?.questions ?? [];
  const grade = useMemo(
    () => (architecture ? gradeLayerQuestions(architecture, answers, lang) : null),
    [architecture, answers, lang],
  );

  if (!architecture || !questionSet) {
    return (
      <article className="about">
        <p>{text.noArchitecture}</p>
      </article>
    );
  }

  const answered = questions.filter((question) => typeof answers[question.id] === 'string').length;
  const layeredCount = architectureLessons(architecture).length;
  const gradeDetails = new Map((grade?.details ?? []).map((detail) => [detail.questionId, detail]));

  const resetAnswers = () => {
    setAnswers((previous) => {
      const next: LayerAnswerMap = { ...previous };
      for (const question of questions) delete next[question.id];
      return next;
    });
    setResetMessage(true);
    setGraded(false);
  };

  return (
    <article className="about layer-architecture">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/practice">{text.crumb}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumbPage}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="layer-about">
        <h2 id="layer-about" className="section-title">
          <span className="section-title__no">01</span>
          {text.aboutTitle}
        </h2>
        <p>{text.aboutLead}</p>
        <dl className="lesson__facts">
          <div>
            <dt>{text.checked}</dt>
            <dd>{LAYER_CHECKED_ON}</dd>
          </div>
          <div>
            <dt>{text.architecturesLabel}</dt>
            <dd>{ARCHITECTURE_ORDER.length}</dd>
          </div>
          <div>
            <dt>{text.lessons}</dt>
            <dd>{layeredCount}</dd>
          </div>
        </dl>
        <p className="note">{text.count(ARCHITECTURE_ORDER.length, layers.length, questions.length)}</p>
      </section>

      <section className="block" aria-labelledby="layer-choose">
        <h2 id="layer-choose" className="section-title">
          <span className="section-title__no">02</span>
          {text.architectureLabel}
        </h2>
        <Segmented
          label={text.architectureLabel}
          value={architecture.id}
          options={ARCHITECTURE_ORDER.map((item) => ({
            value: item,
            label: ARCHITECTURE_LABELS[item][lang],
          }))}
          onChange={updateArchitecture}
        />
        <div className="layer-architecture__intro">
          <h3 className="section-title layer-architecture__sub">{architecture.title[lang]}</h3>
          <p>{architecture.summary[lang]}</p>
          <p className="note">{text.goalTitle}: {architecture.goal[lang]}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="layer-flow">
        <h2 id="layer-flow" className="section-title">
          <span className="section-title__no">03</span>
          {text.flowTitle}
        </h2>
        <p className="note">{text.flowLead}</p>
        <ol className="layer-flow" aria-label={text.flowTitle}>
          {layers.map((layer, index) => (
            <li key={layer.id} className="layer-flow__item">
              <span className="layer-flow__no">
                {text.layerNo} {String(index + 1).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="layer-flow__name"
                onClick={() => document.getElementById(`layer-${layer.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                {layer.name[lang]}
              </button>
              <span className="layer-flow__zone">{ZONE_LABEL[layer.zone][lang]}</span>
            </li>
          ))}
        </ol>

        <section aria-labelledby="layer-edges" className="layer-architecture__edges">
          <h3 id="layer-edges" className="section-title layer-architecture__sub">
            {text.edgesTitle}
          </h3>
          <div className="table-scroll">
            <table className="matrix">
              <thead>
                <tr>
                  <th scope="col">{text.boundaryLabel}</th>
                  <th scope="col">{text.dataLabel}</th>
                </tr>
              </thead>
              <tbody>
                {architecture.edges.map((edge) => {
                  const from = layers.find((layer) => layer.id === edge.from);
                  const to = layers.find((layer) => layer.id === edge.to);
                  return (
                    <tr key={edge.id}>
                      <th scope="row">
                        {from?.name[lang] ?? edge.from} → {to?.name[lang] ?? edge.to}
                        <br />
                        <span className="note">{edge.boundary[lang]}</span>
                      </th>
                      <td>{edge.data[lang]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      <section className="block" aria-labelledby="layer-layers">
        <h2 id="layer-layers" className="section-title">
          <span className="section-title__no">04</span>
          {text.layersLabel}
        </h2>
        <div className="layer-cards">
          {layers.map((layer, index) => (
            <section key={layer.id} id={`layer-${layer.id}`} className="layer-card" aria-labelledby={`layer-${layer.id}-title`}>
              <div className="layer-card__head">
                <span className="layer-card__no">{String(index + 1).padStart(2, '0')}</span>
                <h3 id={`layer-${layer.id}-title`} className="layer-card__title">
                  {layer.name[lang]}
                </h3>
                <span className="layer-card__zone">{ZONE_LABEL[layer.zone][lang]}</span>
              </div>
              <dl className="layer-card__facts">
                <div>
                  <dt>{text.responsibility}</dt>
                  <dd>{layer.responsibility[lang]}</dd>
                </div>
                <div>
                  <dt>{text.boundary}</dt>
                  <dd>{layer.boundary[lang]}</dd>
                </div>
                <div>
                  <dt>{text.communication}</dt>
                  <dd>{layer.flow[lang]}</dd>
                </div>
                <div>
                  <dt>{text.notEnough}</dt>
                  <dd>{layer.notEnough[lang]}</dd>
                </div>
              </dl>

              <div className="layer-architecture__grid">
                <section aria-labelledby={`layer-${layer.id}-vulns`}>
                  <h4 id={`layer-${layer.id}-vulns`} className="section-title layer-architecture__sub">
                    {text.vulnerabilities}
                  </h4>
                  <ul className="layer-card__list">
                    {layer.vulnerabilities.map((vulnerability) => (
                      <li key={vulnerability.id}>
                        <strong>{vulnerability.label[lang]}</strong>
                        <span className="layer-card__kind">{layerVulnerabilityKindLabel(vulnerability.kind)[lang]}</span>
                        <p>{vulnerability.detail[lang]}</p>
                      </li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby={`layer-${layer.id}-controls`}>
                  <h4 id={`layer-${layer.id}-controls`} className="section-title layer-architecture__sub">
                    {text.controls}
                  </h4>
                  <ul className="layer-card__list">
                    {layer.controls.map((control) => (
                      <li key={control.id}>
                        <strong>{control.label[lang]}</strong>
                        <span
                          className={`layer-card__kind layer-card__kind--${control.kind}`}
                        >
                          {layerControlKindLabel(control.kind)[lang]}
                        </span>
                        <p>{control.detail[lang]}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <section aria-labelledby={`layer-${layer.id}-refs`}>
                <h4 id={`layer-${layer.id}-refs`} className="section-title layer-architecture__sub">
                  {text.references}
                </h4>
                <ul className="refs layer-references">
                  {layer.references.map((reference, refIndex) => (
                    <ReferenceItem
                      key={`${layer.id}-${reference.url}-${refIndex}`}
                      reference={reference}
                      text={text}
                      lang={lang}
                    />
                  ))}
                </ul>
                <p className="note">
                  {text.checkedOn}: {layer.checkedOn}
                </p>
              </section>

              <section aria-labelledby={`layer-${layer.id}-lessons`}>
                <h4 id={`layer-${layer.id}-lessons`} className="section-title layer-architecture__sub">
                  {text.lessons}
                </h4>
                <ul className="layer-card__lessons">
                  {layer.lessons.map((slug) => (
                    <li key={slug}>
                      <NewTabLink to={`/lessons/${slug}`}>
                        {lang === 'en'
                          ? (LESSON_EN[slug]?.title ?? LESSON_TITLE.get(slug) ?? slug)
                          : (LESSON_TITLE.get(slug) ?? slug)}
                      </NewTabLink>
                    </li>
                  ))}
                </ul>
              </section>
            </section>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="layer-quiz">
        <h2 id="layer-quiz" className="section-title">
          <span className="section-title__no">05</span>
          {text.quizTitle}
        </h2>
        <p>{text.quizLead}</p>
        <p className="note">{text.saved}</p>

        <div className="layer-quiz__bar">
          <span>{text.answered(answered, questions.length)}</span>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setGraded(true)}
              disabled={answered < questions.length}
            >
              {text.grade}
            </button>
            <button type="button" className="btn btn--ghost" onClick={resetAnswers}>
              {text.reset}
            </button>
          </div>
        </div>
        {resetMessage && <p className="note">{text.resetDone}</p>}
        {graded && grade && (
          <p className="layer-quiz__result">
            {text.result(grade.correctCount, grade.total)}
          </p>
        )}
        {!graded && answered < questions.length && answered > 0 && <p className="note">{text.pending}</p>}
        <div className="layer-quiz__list">
          {questions.map((question, questionIndex) => {
            const layer = layers.find((item) => item.id === question.id.split(':')[1]);
            const answeredId = answers[question.id];
            const detail = gradeDetails.get(question.id);
            const correctChoice = question.choices.find((choice) => choice.correct);
            const evaluate = graded && detail;
            return (
              <fieldset key={question.id} className="layer-quiz__item" id={`quiz-${question.id}`}>
                <legend>
                  <span className="layer-quiz__layer">{layer?.name[lang] ?? question.title[lang]}</span>
                  {question.prompt[lang]}
                </legend>
                <div className="layer-quiz__choices">
                  {question.choices.map((choice) => {
                    const checked = answeredId === choice.id;
                    const stateClass = evaluate
                      ? choice.correct
                        ? ' is-correct'
                        : checked
                          ? ' is-wrong'
                          : ''
                      : checked
                        ? ' is-selected'
                        : '';
                    return (
                      <label key={choice.id} className={`layer-quiz__choice${stateClass}`}>
                        <input
                          type="radio"
                          name={question.id}
                          value={choice.id}
                          checked={checked}
                          onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: choice.id }))}
                          aria-label={`${questionIndex + 1}. ${choice.label[lang]}`}
                        />
                        <span>
                          {choice.label[lang]}
                          {evaluate && choice.correct && <span className="layer-quiz__mark"> — {text.correctAnswer}</span>}
                        </span>
                        {evaluate && <span className="layer-quiz__detail">{choice.detail[lang]}</span>}
                      </label>
                    );
                  })}
                </div>
                {evaluate && detail && (
                  <div className={`layer-quiz__feedback layer-quiz__feedback--${detail.correct ? 'correct' : 'wrong'}`}>
                    <strong>{detail.unanswered ? text.unanswered : detail.correct ? text.correct : text.wrong}</strong>
                    <p>{text.answerDetail}: {detail.explanation[lang]}</p>
                    {!detail.correct && correctChoice && (
                      <p>{text.correctAnswer}: {correctChoice.label[lang]} — {correctChoice.detail[lang]}</p>
                    )}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>
      </section>

      <section className="block" aria-labelledby="layer-limits">
        <h2 id="layer-limits" className="section-title">
          <span className="section-title__no">06</span>
          {text.limits}
        </h2>
        <p className="note">{architecture.limits[lang]}</p>
        <ul>
          {LAYERS_LIMITS.map((item, index) => (
            <li key={index}>{item[lang]}</li>
          ))}
        </ul>
      </section>

      <nav className="layer-architecture__related" aria-label={text.relatedTools}>
        <h2 className="section-title">{text.relatedTools}</h2>
        <div className="tool-grid">
          <NewTabLink className="tool-card" to="/practice/scenarios">
            <span className="tool-card__title">{text.toolScenarios}</span>
          </NewTabLink>
          <NewTabLink className="tool-card" to="/review">
            <span className="tool-card__title">{text.toolReview}</span>
          </NewTabLink>
          <NewTabLink className="tool-card" to="/practice/languages">
            <span className="tool-card__title">{text.toolLanguages}</span>
          </NewTabLink>
          <NewTabLink className="tool-card" to="/compare">
            <span className="tool-card__title">{text.toolCompare}</span>
          </NewTabLink>
        </div>
      </nav>
    </article>
  );
}

const LAYERS_LIMITS: readonly { ja: string; en: string }[] = [
  {
    ja: '内側の層に置くだけで守られるという前提は置きません。入口の防御、内部の認可、データの権限をそれぞれ確認します。',
    en: 'Do not assume that placing something inside is enough. Check the edge defence, internal authorization and data permissions separately.',
  },
  {
    ja: '層の間の境界は模式です。実際のシステムでは、1 つの製品やサービスが複数の層の役割を持つことがあります。',
    en: 'The boundaries between layers are schematic. In a real system one product or service may fill several layer roles.',
  },
  {
    ja: '各参考資料は特定の観点だけを扱います。資料の範囲と限界を確認し、教材の層が検証済みであるとみなさないでください。',
    en: 'Each reference covers only a particular viewpoint. Read its scope and limits and do not treat this learning model as a verified system.',
  },
];

function ReferenceItem({
  reference,
  text,
  lang,
}: {
  reference: LayerReference;
  text: (typeof TEXT)[LayerLang];
  lang: LayerLang;
}) {
  return (
    <li className="refs__item layer-references__item">
      <a href={reference.url} target="_blank" rel="noopener noreferrer">
        {referenceLabel(reference, lang)}
        <span className="visually-hidden">
          {lang === 'en' ? '(opens in a new tab)' : '（新しいタブで開きます）'}
        </span>
        <span aria-hidden="true" className="refs__ext">↗</span>
      </a>
      <span className="layer-references__meta">{reference.source}</span>
      <p className="note">{text.version}: {reference.version}</p>
      <p className="note">{text.scope}: {reference.scope[lang]}</p>
      <p className="note">{text.limit}: {reference.limit[lang]}</p>
    </li>
  );
}
