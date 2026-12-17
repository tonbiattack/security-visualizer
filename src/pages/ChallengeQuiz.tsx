import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import { NewTabLink } from '../components/NewTabLink';
import { lessonLabel } from '../lib/review';
import { DEFAULT_FILTERS, categoryLabel, formatSeed, generateSession, hashSeed } from '../lib/quizGen';
import type { QuizSession } from '../lib/quizGen';
import {
  CHALLENGE_LIVES,
  CHALLENGE_QUESTIONS,
  CHALLENGE_TIME_MS,
  challengePoints,
  challengeRank,
  loadChallengeBest,
  saveChallengeBest,
} from '../lib/quizChallenge';
import type { ChallengeBest, ChallengeRank } from '../lib/quizChallenge';
import { playGameSound } from '../lib/gameSound';

type Lang = 'ja' | 'en';
type Phase = 'idle' | 'playing' | 'feedback' | 'result';

const TEXT = {
  ja: {
    lead: '3つのライフで10問に挑戦。正解を重ねてコンボを伸ばし、ハイスコアを狙おう。',
    ruleLives: 'ライフは3つ。不正解または時間切れで1つ減る。',
    ruleTime: '1問30秒。10秒以内に正解するとスピードボーナス +50。',
    ruleCombo: '連続正解でコンボボーナス。最大 +100。',
    ruleRank: '全問正解でライフを残すとランク S。',
    best: '自己ベスト',
    noBest: 'まだ記録がありません',
    start: 'チャレンジ開始',
    help: '遊び方',
    helpBody:
      '正解すると 100 点、コンボが続くほど加点されます。間違えるとライフが減り、コンボはリセット。ライフが 0 になるか、10 問終わると結果画面です。',
    lives: '残りライフ',
    score: 'スコア',
    combo: 'コンボ',
    time: '残り時間',
    soundOn: '音 ON',
    soundOff: '音 OFF',
    correct: '正解！',
    incorrect: '不正解…',
    timeout: '時間切れ…',
    answer: '正解は',
    points: '+{n} 点',
    speedBonus: 'スピード +{n}',
    comboBonus: 'コンボ +{n}',
    explanation: '解説',
    rootFix: '根本的な対策',
    residual: '残るリスク',
    lesson: '関連教材',
    next: '次へ',
    finish: '結果を見る',
    gameOver: 'ゲームオーバー',
    clear: 'クリア！',
    correctCount: '正解数',
    bestCombo: '最大コンボ',
    newBest: '自己ベスト更新！',
    retry: 'もう一度挑戦',
    retrySame: '同じ問題で再挑戦',
    review: '間違えた教材で復習',
    noMissed: '間違えた問題はありません。',
    rankTitles: { S: '守護神', A: '熟練ガード', B: '見習いガード', C: '修行中', D: '要復習' },
    rankNotes: {
      S: '全問正解・ノーダメージ',
      A: 'あと少しでパーフェクト',
      B: '基礎は身についています',
      C: 'もう一度挑戦しよう',
      D: '解説を読んでから再挑戦',
    },
  },
  en: {
    lead: 'Ten questions, three lives. Build a combo and chase your high score.',
    ruleLives: 'You have three lives. A wrong answer or timeout costs one.',
    ruleTime: '30 seconds per question. Answer within 10 seconds for a +50 speed bonus.',
    ruleCombo: 'Consecutive correct answers earn a combo bonus, up to +100.',
    ruleRank: 'Answer every question with all lives intact for rank S.',
    best: 'Best score',
    noBest: 'No record yet',
    start: 'Start challenge',
    help: 'How to play',
    helpBody:
      'A correct answer is worth 100 points, plus a bonus for your combo. A wrong answer costs a life and resets the combo. The run ends when you run out of lives or finish all ten questions.',
    lives: 'Lives left',
    score: 'Score',
    combo: 'Combo',
    time: 'Time left',
    soundOn: 'Sound ON',
    soundOff: 'Sound OFF',
    correct: 'Correct!',
    incorrect: 'Incorrect…',
    timeout: "Time's up…",
    answer: 'Correct answer',
    points: '+{n} pts',
    speedBonus: 'Speed +{n}',
    comboBonus: 'Combo +{n}',
    explanation: 'Explanation',
    rootFix: 'Root fix',
    residual: 'Residual risk',
    lesson: 'Related lesson',
    next: 'Next',
    finish: 'See results',
    gameOver: 'Game over',
    clear: 'Cleared!',
    correctCount: 'Correct',
    bestCombo: 'Best combo',
    newBest: 'New best score!',
    retry: 'Play again',
    retrySame: 'Retry the same questions',
    review: 'Review the lessons you missed',
    noMissed: 'You did not miss any questions.',
    rankTitles: { S: 'Guardian', A: 'Skilled guard', B: 'Apprentice guard', C: 'In training', D: 'Needs review' },
    rankNotes: {
      S: 'Perfect run, no damage',
      A: 'Almost perfect',
      B: 'The basics are solid',
      C: 'Try again',
      D: 'Read the explanations and retry',
    },
  },
} as const;

function fill(template: string, value: number): string {
  return template.replace('{n}', String(value));
}

export function ChallengeQuiz({ lang, seed }: { lang: Lang; seed?: string }) {
  const t = TEXT[lang];
  const [phase, setPhase] = useState<Phase>('idle');
  const [session, setSession] = useState<QuizSession | null>(null);
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(CHALLENGE_LIVES);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    correct: boolean;
    points: number;
    comboBonus: number;
    speedBonus: number;
    timedOut: boolean;
  } | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState(CHALLENGE_TIME_MS);
  const [best, setBest] = useState<ChallengeBest | null>(() => loadChallengeBest());
  const [newBest, setNewBest] = useState(false);
  const [muted, setMuted] = useState(false);
  const [missedLessons, setMissedLessons] = useState<string[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const startedAtRef = useRef(0);
  const answeredRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<(choiceId: string | null, timedOut?: boolean) => void>(() => undefined);
  const question = session?.questions[index];
  const total = session?.questions.length ?? CHALLENGE_QUESTIONS;

  const start = useCallback((seedOverride?: string) => {
    const nextSeed = seedOverride ?? formatSeed(hashSeed(`${Date.now()}-${Math.random()}`));
    const next = generateSession(nextSeed, DEFAULT_FILTERS, CHALLENGE_QUESTIONS);
    setSession(next);
    setIndex(0);
    setLives(CHALLENGE_LIVES);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setSelectedId(null);
    setLastResult(null);
    setTimeLeftMs(CHALLENGE_TIME_MS);
    setNewBest(false);
    setMissedLessons([]);
    setGameOver(false);
    setPhase('playing');
    answeredRef.current = false;
    startedAtRef.current = Date.now();
  }, []);

  const finish = useCallback(() => {
    if (!session) return;
    const prevBest = best;
    const saved = saveChallengeBest({
      score,
      combo: bestCombo,
      correct: correctCount,
      total: session.questions.length,
      at: Date.now(),
    });
    setBest(saved);
    setNewBest(!prevBest || score > prevBest.score);
    setGameOver(lives <= 0);
    setPhase('result');
    playGameSound(lives <= 0 ? 'gameover' : 'clear', muted);
  }, [session, correctCount, lives, best, score, bestCombo, muted]);

  const answer = useCallback(
    (choiceId: string | null, timedOut = false) => {
      if (phase !== 'playing' || !question || answeredRef.current) return;
      answeredRef.current = true;
      const correct = !timedOut && choiceId === question.correctId;
      const elapsed = Date.now() - startedAtRef.current;
      const result = challengePoints(combo, correct, elapsed);
      setSelectedId(choiceId);
      setLastResult({
        correct,
        points: result.points,
        comboBonus: result.comboBonus,
        speedBonus: result.speedBonus,
        timedOut,
      });
      setScore((value) => value + result.points);
      setCombo(result.combo);
      setBestCombo((value) => Math.max(value, result.combo));
      if (correct) {
        setCorrectCount((value) => value + 1);
      } else {
        setLives((value) => value - 1);
        setMissedLessons((value) =>
          value.includes(question.lessonSlug) ? value : [...value, question.lessonSlug],
        );
      }
      playGameSound(correct ? 'correct' : 'wrong', muted);
      setPhase('feedback');
    },
    [phase, question, combo, muted],
  );
  answerRef.current = answer;

  useEffect(() => {
    if (phase !== 'result') return;
    resultRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [phase]);

  useEffect(() => {
    if (phase !== 'feedback') return;
    feedbackRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [phase, index]);

  useEffect(() => {
    if (phase !== 'playing' || !question) return;
    const tick = () => {
      const left = Math.max(0, CHALLENGE_TIME_MS - (Date.now() - startedAtRef.current));
      setTimeLeftMs(left);
      if (left <= 0) answerRef.current(null, true);
    };
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [phase, index, question?.id]);

  const next = useCallback(() => {
    if (!session) return;
    const isLast = index >= session.questions.length - 1;
    if (lives <= 0 || isLast) {
      finish();
      return;
    }
    setIndex((value) => value + 1);
    setSelectedId(null);
    setLastResult(null);
    setTimeLeftMs(CHALLENGE_TIME_MS);
    setPhase('playing');
    answeredRef.current = false;
    startedAtRef.current = Date.now();
  }, [session, index, lives, finish]);

  if (phase === 'result' && session) {
    const rank: ChallengeRank = challengeRank(correctCount, session.questions.length, lives);
    return (
      <div className="challenge challenge--result" data-testid="challenge-result" ref={resultRef}>
        <div className={`challenge__result-card${newBest ? ' is-new-best' : ''}`}>
          <p className="challenge__result-kicker">{gameOver ? t.gameOver : t.clear}</p>
          <p className={`challenge__rank challenge__rank--${rank}`} data-testid="challenge-rank">
            <span className="challenge__rank-letter">{rank}</span>
            <span className="challenge__rank-title">{t.rankTitles[rank]}</span>
          </p>
          <p className="challenge__rank-note">{t.rankNotes[rank]}</p>
          <dl className="challenge__stats">
            <div>
              <dt>{t.score}</dt>
              <dd data-testid="challenge-final-score">{score}</dd>
            </div>
            <div>
              <dt>{t.correctCount}</dt>
              <dd>
                {correctCount} / {session.questions.length}
              </dd>
            </div>
            <div>
              <dt>{t.bestCombo}</dt>
              <dd>{bestCombo}</dd>
            </div>
            <div>
              <dt>{t.best}</dt>
              <dd>{best?.score ?? score}</dd>
            </div>
          </dl>
          {newBest ? (
            <p className="challenge__new-best" role="status">
              {t.newBest}
            </p>
          ) : null}
          <div className="challenge__actions">
            <button
              type="button"
              className="btn btn--accent"
              onClick={() => start()}
              data-testid="challenge-retry"
            >
              {t.retry}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => start(session.seed)}
              data-testid="challenge-retry-same"
            >
              {t.retrySame}
            </button>
          </div>
          <div className="challenge__review">
            <h2 className="challenge__review-title">{t.review}</h2>
            {missedLessons.length === 0 ? (
              <p>{t.noMissed}</p>
            ) : (
              <ul>
                {missedLessons.map((slug) => (
                  <li key={slug}>
                    <NewTabLink to={`/lessons/${slug}`}>{lessonLabel(slug, lang)}</NewTabLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'idle') {
    return (
      <div className="challenge challenge--idle" data-testid="challenge-idle">
        <div className="challenge__intro">
          <p className="challenge__lead">{t.lead}</p>
          <ul className="challenge__rules">
            <li>{t.ruleLives}</li>
            <li>{t.ruleTime}</li>
            <li>{t.ruleCombo}</li>
            <li>{t.ruleRank}</li>
          </ul>
          <div className="challenge__best">
            <span>{t.best}</span>
            <strong>
              {best ? `${best.score} ${lang === 'en' ? 'pts' : '点'}` : t.noBest}
            </strong>
          </div>
          <div className="challenge__actions">
            <button
              type="button"
              className="btn btn--accent challenge__start"
              onClick={() => start(seed)}
              data-testid="challenge-start"
            >
              {t.start}
            </button>
            <button
              type="button"
              className="btn challenge__sound"
              aria-pressed={muted}
              onClick={() => setMuted((value) => !value)}
              data-testid="challenge-sound"
            >
              {muted ? t.soundOff : t.soundOn}
            </button>
          </div>
          <details className="challenge__help">
            <summary>{t.help}</summary>
            <p>{t.helpBody}</p>
          </details>
        </div>
      </div>
    );
  }

  if (!session || !question) return null;

  const correctChoice = question.choices.find((choice) => choice.id === question.correctId);
  const isFeedback = phase === 'feedback';
  const isLast = index >= session.questions.length - 1;
  const outOfLives = lives <= 0;
  const timeSeconds = Math.ceil(timeLeftMs / 1000);
  const timeRatio = Math.max(0, Math.min(1, timeLeftMs / CHALLENGE_TIME_MS));

  return (
    <div className="challenge challenge--game" data-testid="challenge-game">
      <div className="challenge__hud">
        <div
          className="challenge__lives"
          aria-label={`${t.lives} ${lives} / ${CHALLENGE_LIVES}`}
          data-testid="challenge-lives"
        >
          {Array.from({ length: CHALLENGE_LIVES }, (_, heart) => (
            <span
              key={heart}
              className={`challenge__heart${heart < lives ? ' is-full' : ''}`}
              aria-hidden="true"
            >
              ♥
            </span>
          ))}
        </div>
        <div className="challenge__score-box">
          <span>{t.score}</span>
          <strong data-testid="challenge-score">{score}</strong>
        </div>
        <div className={`challenge__combo${combo >= 2 ? ' is-hot' : ''}`}>
          <span>{t.combo}</span>
          <strong data-testid="challenge-combo">{combo}</strong>
        </div>
        <div className="challenge__progress">
          {lang === 'en' ? `Question ${index + 1} / ${total}` : `第 ${index + 1} / ${total} 問`}
        </div>
        <button
          type="button"
          className="challenge__sound"
          aria-pressed={muted}
          onClick={() => setMuted((value) => !value)}
          data-testid="challenge-sound"
        >
          {muted ? t.soundOff : t.soundOn}
        </button>
      </div>
      <div
        className="challenge__timer"
        role="progressbar"
        aria-label={t.time}
        aria-valuemin={0}
        aria-valuemax={CHALLENGE_TIME_MS / 1000}
        aria-valuenow={timeSeconds}
      >
        <span
          className={`challenge__timer-fill${timeSeconds <= 10 ? ' is-low' : ''}`}
          style={{ width: `${timeRatio * 100}%` }}
        />
      </div>
      <div
        className={`challenge__card${isFeedback ? (lastResult?.correct ? ' is-correct' : ' is-wrong') : ''}`}
        key={question.id}
      >
        <p className="challenge__category">{categoryLabel(question.category, lang)}</p>
        <p className="challenge__scenario">{question.scenario[lang]}</p>
        <pre className="challenge__condition">{question.condition[lang]}</pre>
        <div className="challenge__choices">
          {question.choices.map((choice) => {
            const isSelected = selectedId === choice.id;
            const isCorrectChoice = isFeedback && choice.id === question.correctId;
            const isWrongChoice = isFeedback && isSelected && choice.id !== question.correctId;
            return (
              <button
                key={choice.id}
                type="button"
                className={`challenge__choice${isSelected ? ' is-selected' : ''}${isCorrectChoice ? ' is-correct' : ''}${isWrongChoice ? ' is-wrong' : ''}`}
                disabled={isFeedback}
                onClick={() => answer(choice.id)}
                data-testid="challenge-choice"
                data-choice-id={choice.id}
              >
                {choice.text[lang]}
              </button>
            );
          })}
        </div>
        {isFeedback && lastResult ? (
          <div className="challenge__feedback" aria-live="polite" ref={feedbackRef}>
            <div className="challenge__verdict-row">
              <p
                className={`challenge__verdict${lastResult.correct ? ' is-ok' : ' is-ng'}`}
                data-testid="challenge-verdict"
              >
                {lastResult.correct ? t.correct : lastResult.timedOut ? t.timeout : t.incorrect}
              </p>
              {lastResult.correct ? (
                <p className="challenge__points" data-testid="challenge-points">
                  {fill(t.points, lastResult.points)}
                  {lastResult.speedBonus > 0 ? (
                    <span className="challenge__bonus">{fill(t.speedBonus, lastResult.speedBonus)}</span>
                  ) : null}
                  {lastResult.comboBonus > 0 ? (
                    <span className="challenge__bonus">{fill(t.comboBonus, lastResult.comboBonus)}</span>
                  ) : null}
                </p>
              ) : (
                <p className="challenge__answer">
                  {t.answer}: <strong>{correctChoice?.text[lang]}</strong>
                </p>
              )}
            </div>
            {lastResult.correct ? (
              <div className="challenge__burst" aria-hidden="true">
                {Array.from({ length: 6 }, (_, spark) => (
                  <span key={spark} style={{ '--i': spark } as CSSProperties} />
                ))}
              </div>
            ) : null}
            <div className="challenge__explain">
              <p>
                <strong>{t.explanation}:</strong> {question.explanation[lang]}
              </p>
              <p>
                <strong>{t.rootFix}:</strong> {question.rootFix[lang]}
              </p>
              <p>
                <strong>{t.residual}:</strong> {question.residualRisk[lang]}
              </p>
              <p className="challenge__lesson">
                {t.lesson}:{' '}
                <NewTabLink to={`/lessons/${question.lessonSlug}`}>
                  {lessonLabel(question.lessonSlug, lang)}
                </NewTabLink>
              </p>
            </div>
            <button
              type="button"
              className="btn btn--accent challenge__next"
              onClick={next}
              data-testid="challenge-next"
            >
              {outOfLives || isLast ? t.finish : t.next}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
