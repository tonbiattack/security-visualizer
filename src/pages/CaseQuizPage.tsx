import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { CASE_QUIZ } from '../data/caseQuiz';
import { REAL_INCIDENTS } from '../data/cases';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    cases: '事故ケース',
    title: 'ケーススタディ',
    kicker: '実務 / ケーススタディ',
    heading: '事故ケーススタディ',
    lead: '公開情報で確認できたことだけを根拠に、最初に何を確認するかを選びます。分からないことを「分からない」と選ぶ問題もあります。',
    start: '1 問目から始める',
    progress: (current: number, total: number, correct: number) => `${current} / ${total} 問（正解 ${correct}）`,
    chooseHint: '1 つ選んでください',
    correct: '正しい',
    incorrect: 'もう一度考えたい',
    explanation: '根拠',
    openCase: '事例を読む',
    next: '次の問題',
    finish: '結果を見る',
    resultTitle: '結果',
    resultScore: (correct: number, total: number) => `${total} 問中 ${correct} 問正解`,
    retryWrong: '間違えた問題だけやり直す',
    retryAll: '最初からやり直す',
    back: '事故ケースへ戻る',
    unknownNote: '公表されていないことを断定する選択肢は不正解です。',
    keyboard: 'ボタンは Tab と Enter で選べます。',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    cases: 'Incident cases',
    title: 'Case study',
    kicker: 'Practice / case study',
    heading: 'Incident case study',
    lead: 'Decide what to check first, based only on what public disclosures confirm. Some questions have “not known” as the correct answer.',
    start: 'Start with question 1',
    progress: (current: number, total: number, correct: number) =>
      `${current} / ${total} (correct ${correct})`,
    chooseHint: 'Choose one',
    correct: 'Correct',
    incorrect: 'Reconsider',
    explanation: 'Why',
    openCase: 'Read the case',
    next: 'Next question',
    finish: 'See result',
    resultTitle: 'Result',
    resultScore: (correct: number, total: number) => `${correct} of ${total} correct`,
    retryWrong: 'Retry only the ones I missed',
    retryAll: 'Start over',
    back: 'Back to incident cases',
    unknownNote: 'Choosing a definite answer where nothing was published is incorrect.',
    keyboard: 'Use Tab and Enter to choose.',
  },
};

export function CaseQuizPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);

  const activeQuestions = useMemo(() => {
    if (!queue) return CASE_QUIZ;
    const byId = new Map(CASE_QUIZ.map((question) => [question.id, question]));
    return queue.map((id) => byId.get(id)).filter((question): question is (typeof CASE_QUIZ)[number] => Boolean(question));
  }, [queue]);

  const total = activeQuestions.length;
  const question = activeQuestions[Math.min(index, total - 1)];
  const picked = question ? answers[question.id] : undefined;
  const correctCount = activeQuestions.filter((item) => answers[item.id] === item.answer).length;
  const caseId = question ? REAL_INCIDENTS.some((incident) => incident.id === question.caseId) : false;

  function answer(choice: number) {
    if (!question || picked !== undefined) return;
    setAnswers((current) => ({ ...current, [question.id]: choice }));
  }

  function advance() {
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex(index + 1);
    }
  }

  function restart(onlyWrong: boolean) {
    const wrong = activeQuestions.filter((item) => answers[item.id] !== item.answer).map((item) => item.id);
    setQueue(onlyWrong ? wrong : null);
    setAnswers({});
    setIndex(0);
    setFinished(false);
    setStarted(true);
  }

  if (!started) {
    return (
      <article className="about">
        <nav className="breadcrumb" aria-label={t.breadcrumb}>
          <Link to="/cases">{t.cases}</Link>
          <span aria-hidden="true">/</span>
          <span>{t.title}</span>
        </nav>
        <header className="lesson__head">
          <p className="lesson__kicker">{t.kicker}</p>
          <h1 className="lesson__title">{t.heading}</h1>
          <p className="lesson__summary">{t.lead}</p>
        </header>
        <div className="case-quiz-start">
          <button type="button" className="btn btn--primary" onClick={() => setStarted(true)} autoFocus>
            {t.start}
          </button>
          <p className="case-muted">{t.unknownNote}</p>
        </div>
      </article>
    );
  }

  if (finished || !question) {
    return (
      <article className="about">
        <nav className="breadcrumb" aria-label={t.breadcrumb}>
          <Link to="/cases">{t.cases}</Link>
          <span aria-hidden="true">/</span>
          <span>{t.title}</span>
        </nav>
        <header className="lesson__head">
          <p className="lesson__kicker">{t.kicker}</p>
          <h1 className="lesson__title">{t.resultTitle}</h1>
          <p className="lesson__summary">{t.resultScore(correctCount, total)}</p>
        </header>
        <div className="case-quiz-actions">
          {correctCount < total ? (
            <button type="button" className="btn btn--primary" onClick={() => restart(true)}>
              {t.retryWrong}
            </button>
          ) : null}
          <button type="button" className="btn" onClick={() => restart(false)}>
            {t.retryAll}
          </button>
          <Link className="btn" to="/cases">
            {t.back}
          </Link>
        </div>
      </article>
    );
  }

  const revealed = picked !== undefined;
  const isCorrect = picked === question.answer;

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/cases">{t.cases}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.heading}</h1>
      </header>

      <div className="case-quiz">
        <p className="case-quiz__progress" role="status">
          {t.progress(index + 1, total, correctCount)}
        </p>
        <h2 className="case-quiz__prompt">{question.prompt[lang]}</h2>
        <p className="case-muted">{t.chooseHint}</p>
        <ul className="case-quiz__choices">
          {question.choices.map((choice, choiceIndex) => {
            const state = !revealed ? '' : choiceIndex === question.answer ? 'is-correct' : choiceIndex === picked ? 'is-wrong' : '';
            return (
              <li key={choice.en}>
                <button
                  type="button"
                  className={`case-quiz__choice ${state}`}
                  onClick={() => answer(choiceIndex)}
                  disabled={revealed}
                  aria-pressed={picked === choiceIndex}
                >
                  <span className="case-quiz__key" aria-hidden="true">
                    {String.fromCharCode(65 + choiceIndex)}
                  </span>
                  {choice[lang]}
                </button>
              </li>
            );
          })}
        </ul>

        {revealed ? (
          <div className={`case-quiz__feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
            <p className="case-quiz__verdict">{isCorrect ? t.correct : t.incorrect}</p>
            <p>
              <strong>{t.explanation}:</strong> {question.explanation[lang]}
            </p>
            {caseId ? (
              <NewTabLink className="case-link" to={`/cases?case=${question.caseId}`}>
                {t.openCase}
              </NewTabLink>
            ) : null}
          </div>
        ) : null}

        <div className="case-quiz-actions">
          {revealed ? (
            <button type="button" className="btn btn--primary" onClick={advance} autoFocus>
              {index + 1 >= total ? t.finish : t.next}
            </button>
          ) : null}
        </div>
        <p className="case-muted">{t.keyboard}</p>
      </div>
    </article>
  );
}
