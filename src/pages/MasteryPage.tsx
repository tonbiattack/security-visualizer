import { useEffect, useMemo, useRef, useState } from 'react';
import { NewTabLink } from '../components/NewTabLink';
import { getLesson } from '../data/lessons';
import { lessonEn } from '../data/lessonsI18n';
import { useHomeText } from '../lib/i18n';
import { useShell } from '../lib/lang';
import { analyzeMastery, MASTERY_MIN_ANSWERS, type MasteryCategory, type MasteryState } from '../lib/mastery';
import { clearProgress, probeStorage, useProgress } from '../lib/progress';
import { clearHistory, loadHistory } from '../lib/quizHistory';

function percent(value: number | null): string {
  if (value === null) return '—';
  return `${Math.round(value * 100)}%`;
}

export function MasteryPage() {
  const { lang } = useShell();
  const en = lang === 'en';
  const home = useHomeText(lang);
  const progress = useProgress();
  const [history, setHistory] = useState(() => loadHistory());
  const [canStore] = useState(() => probeStorage());
  const [confirmProgress, setConfirmProgress] = useState(false);
  const [confirmHistory, setConfirmHistory] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  function announce(message: string) {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3000);
  }

  const analysis = useMemo(() => analyzeMastery(progress, history), [progress, history]);
  const stateLabel: Record<MasteryState, string> = {
    'no-quiz': en ? 'No quiz answers' : 'クイズ未回答',
    insufficient: en ? `Reference only (${MASTERY_MIN_ANSWERS} answers needed)` : `参考値（${MASTERY_MIN_ANSWERS} 問以上で判定）`,
    weak: en ? 'Needs review' : '復習がおすすめ',
    steady: en ? 'Steady so far' : '安定してきている',
  };

  function resetProgress() {
    if (!confirmProgress) {
      setConfirmProgress(true);
      return;
    }
    clearProgress();
    setConfirmProgress(false);
    announce(en ? 'Lesson progress cleared.' : '教材の進捗をリセットしました。');
  }

  function resetHistory() {
    if (!confirmHistory) {
      setConfirmHistory(true);
      return;
    }
    clearHistory();
    setHistory([]);
    setConfirmHistory(false);
    announce(en ? 'Quiz history cleared.' : 'クイズ履歴を削除しました。');
  }

  function categoryLabel(category: MasteryCategory): string {
    return home.categories[category.id]?.label ?? category.id;
  }

  function renderUnstarted(category: MasteryCategory) {
    const lessons = category.unstartedSlugs.slice(0, 4);
    if (category.unstarted === 0) {
      return (
        <p className="mastery-card__note">
          {en ? 'Every lesson in this category has been started.' : 'このカテゴリの教材はすべて着手済みです。'}
        </p>
      );
    }
    const rest = category.unstarted - lessons.length;
    return (
      <div className="mastery-card__unstarted">
        <p className="mastery-card__label">{en ? 'Not started yet' : '未学習の教材'}</p>
        <ul>
          {lessons.map((slug) => {
            const lesson = getLesson(slug);
            if (!lesson) return null;
            const title = (en ? lessonEn(slug)?.title : undefined) ?? lesson.title;
            return (
              <li key={slug}>
                <NewTabLink to={`/lessons/${slug}`}>{title}</NewTabLink>
              </li>
            );
          })}
        </ul>
        {rest > 0 ? (
          <p className="mastery-card__note">
            {en ? `and ${rest} more` : `ほか ${rest} 本`}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mastery">
      <header className="page-head">
        <p className="eyebrow">{en ? 'Learning status' : '学習状況'}</p>
        <h1>{en ? 'Mastery map' : '習熟度マップ'}</h1>
        <p className="page-head__lead">
          {en
            ? 'This combines the lesson progress you marked and your local quiz history by category. It shows where to review next; it does not measure or certify your real-world skill.'
            : '教材の進捗とブラウザ内のクイズ履歴を、カテゴリごとにまとめた振り返り用の画面です。次に復習する場所を見つけるための目安で、実務での理解度や習熟度を断定するものではありません。'}
        </p>
      </header>

      <section className="roadmap-summary" aria-labelledby="mastery-summary-title">
        <div className="roadmap-summary__head">
          <h2 id="mastery-summary-title" className="roadmap-summary__title">
            {en ? 'At a glance' : '全体の状況'}
          </h2>
          <p className="roadmap-summary__count">
            <strong>{analysis.doneLessons}</strong> / {analysis.totalLessons} {en ? 'lessons done' : '教材完了'}
            {analysis.learningLessons > 0 ? (
              <span className="roadmap-summary__learning">
                {' '}
                · {en ? `${analysis.learningLessons} in progress` : `学習中 ${analysis.learningLessons}`}
              </span>
            ) : null}
          </p>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={analysis.totalLessons}
          aria-valuenow={analysis.doneLessons}
          aria-label={
            en
              ? `Lessons completed: ${analysis.doneLessons} of ${analysis.totalLessons}`
              : `完了した教材: ${analysis.totalLessons} 中 ${analysis.doneLessons}`
          }
        >
          <span
            className="progress__fill"
            style={{ width: `${analysis.totalLessons ? (analysis.doneLessons / analysis.totalLessons) * 100 : 0}%` }}
          />
        </div>
        <p className="roadmap-summary__route">
          {analysis.totalAnswered > 0 ? (
            <>
              {en ? 'Quiz answers' : 'クイズ回答'}: <strong>{analysis.totalAnswered}</strong> ·{' '}
              {en ? 'correct rate' : '正答率'}: <strong>{percent(analysis.accuracy)}</strong>
              {analysis.totalAnswered < MASTERY_MIN_ANSWERS ? (
                <span className="mastery-card__hint">{en ? ' (too few for a stable figure)' : '（件数が少ないため参考値）'}</span>
              ) : null}
            </>
          ) : (
            <>{en ? 'No quiz history yet.' : 'クイズの履歴はまだありません。'}</>
          )}
        </p>
        {!canStore ? (
          <p className="roadmap-summary__note">
            {en
              ? 'This browser blocks local storage, so progress and quiz history are kept only while this page stays open.'
              : 'このブラウザでは保存領域が使えないため、進捗とクイズ履歴はこの画面を開いている間だけ保持され、閉じると消えます。'}
          </p>
        ) : null}
        <div className="roadmap-summary__actions">
          <NewTabLink className="chip" to="/quiz">
            {en ? 'Open quiz' : 'クイズを開く'}
          </NewTabLink>
          <button
            type="button"
            className={`btn${confirmProgress ? ' btn--danger' : ''}`}
            onClick={resetProgress}
            onBlur={() => setConfirmProgress(false)}
          >
            {confirmProgress
              ? en
                ? 'Click again to clear'
                : 'もう一度押すとリセット'
              : en
                ? 'Reset lesson progress'
                : '教材の進捗をリセット'}
          </button>
          <button
            type="button"
            className={`btn${confirmHistory ? ' btn--danger' : ''}`}
            onClick={resetHistory}
            onBlur={() => setConfirmHistory(false)}
          >
            {confirmHistory
              ? en
                ? 'Click again to delete'
                : 'もう一度押すと削除'
              : en
                ? 'Delete quiz history'
                : 'クイズ履歴を削除'}
          </button>
          <span className="visually-hidden" role="status">
            {notice}
          </span>
        </div>
        <p className="roadmap-summary__note">
          {en
            ? 'Lesson progress and quiz history are stored only in this browser and are never sent to a server.'
            : '教材の進捗とクイズ履歴はこのブラウザ内にのみ保存され、サーバーへ送信されません。'}
        </p>
      </section>

      {analysis.totalAnswered === 0 ? (
        <p className="mastery__empty">
          {en
            ? 'Quiz history is still empty. Answer a quiz and each category will show how many questions you have answered and your correct rate.'
            : 'クイズの履歴がまだありません。クイズに答えると、カテゴリごとの回答数と正答率がここに表示されます。'}
        </p>
      ) : null}

      <section aria-labelledby="mastery-categories-title">
        <h2 id="mastery-categories-title" className="roadmap-group-title">
          {en ? 'By category' : 'カテゴリ別'}
        </h2>
        <div className="mastery-grid">
          {analysis.categories.map((category) => {
            const label = categoryLabel(category);
            const answered = category.answered;
            const accuracy = category.accuracy;
            return (
              <article key={category.id} className={`mastery-card mastery-card--${category.state}`} data-state={category.state}>
                <div className="mastery-card__head">
                  <h3>{label}</h3>
                  <span className="mastery-card__state">{stateLabel[category.state]}</span>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={category.lessonsTotal}
                  aria-valuenow={category.done}
                  aria-label={
                    en
                      ? `${label}: ${category.done} of ${category.lessonsTotal} lessons done`
                      : `${label}: ${category.lessonsTotal} 中 ${category.done} 教材完了`
                  }
                >
                  <span
                    className="progress__fill"
                    style={{ width: `${category.lessonsTotal ? (category.done / category.lessonsTotal) * 100 : 0}%` }}
                  />
                </div>
                <p className="mastery-card__meta">
                  {en
                    ? `${category.done} done · ${category.learning} in progress · ${category.unstarted} not started`
                    : `完了 ${category.done} · 学習中 ${category.learning} · 未着手 ${category.unstarted}`}
                </p>
                <p className="mastery-card__quiz">
                  {answered > 0 ? (
                    <>
                      {en ? 'Answers' : '回答'}: <strong>{answered}</strong> ·{' '}
                      {en ? 'correct rate' : '正答率'}: <strong>{percent(accuracy)}</strong>
                      {answered < MASTERY_MIN_ANSWERS ? (
                        <span className="mastery-card__hint">
                          {en ? ' (reference value for now)' : '（まだ件数が少ない参考値）'}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <>{en ? 'No answers in this category yet.' : 'このカテゴリの回答はまだありません。'}</>
                  )}
                </p>
                {category.state === 'weak' ? (
                  <p className="mastery-card__note">
                    {en
                      ? 'The correct rate is under 70%. Review the lessons below and try the weak-area quiz.'
                      : '正答率が 70% 未満です。下の教材で確認してから、クイズの「苦手分野から復習」を使ってみてください。'}
                  </p>
                ) : null}
                {renderUnstarted(category)}
                <p className="mastery-card__links">
                  <NewTabLink className="chip" to="/quiz">
                    {en ? 'Review with a quiz' : 'クイズで復習'}
                  </NewTabLink>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {analysis.wrong.length > 0 ? (
        <section className="mastery-wrong" aria-labelledby="mastery-wrong-title">
          <h2 id="mastery-wrong-title" className="roadmap-group-title">
            {en ? 'Recent wrong answers' : '最近の誤答'}
          </h2>
          <p className="mastery-card__note">
            {en
              ? 'Questions you answered incorrectly most recently (same question counts once). Open the related lesson to review.'
              : '直近で誤答した問題です（同じ問題は最新の 1 件のみ）。関連する教材を開いて復習できます。'}
          </p>
          <ul className="mastery-wrong__list">
            {analysis.wrong.map((item) => {
              const lesson = getLesson(item.question.lessonSlug);
              const lessonTitle =
                (en ? lessonEn(item.question.lessonSlug)?.title : undefined) ?? lesson?.title ?? item.question.lessonSlug;
              const chosen = item.question.choices.find((choice) => choice.id === item.chosenId);
              const correct = item.question.choices.find((choice) => choice.id === item.question.correctId);
              return (
                <li key={item.question.id} className="mastery-wrong__item">
                  <p className="mastery-wrong__scenario">{item.question.scenario[lang]}</p>
                  {chosen || correct ? (
                    <p className="mastery-card__note">
                      {chosen ? `${en ? 'Your answer' : 'あなたの回答'}: ${chosen.text[lang]}` : null}
                      {chosen && correct ? ' / ' : null}
                      {correct ? `${en ? 'Correct' : '正解'}: ${correct.text[lang]}` : null}
                    </p>
                  ) : null}
                  <p className="mastery-wrong__meta">
                    {en ? 'Related lesson' : '関連教材'}:{' '}
                    <NewTabLink to={`/lessons/${item.question.lessonSlug}`}>{lessonTitle}</NewTabLink>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <p className="roadmap-foot">
        {en
          ? `Correct rates from fewer than ${MASTERY_MIN_ANSWERS} answers are shown as reference values only. This page never claims a mastery level without enough data.`
          : `回答が ${MASTERY_MIN_ANSWERS} 問未満の正答率は参考値として扱います。データが少ないうちは習熟度を断定しません。`}
      </p>
    </div>
  );
}
