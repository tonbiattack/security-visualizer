import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { QUIZ_QUESTIONS, scoreQuiz } from '../data/quiz';
import type { QuizQuestion } from '../data/quiz';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';
import {
  CATEGORY_META,
  DEFAULT_FILTERS,
  QUIZ_CATEGORIES,
  categoryLabel,
  filtersFromQuery,
  formatSeed,
  generateSession,
  gradeSession,
  hashSeed,
  shareQuery,
  weakCategories,
} from '../lib/quizGen';
import type { GeneratedQuestion, QuizCategory, QuizFilters, QuizSession } from '../lib/quizGen';
import {
  clearHistory,
  completeEntry,
  createEntry,
  latestIncomplete,
  loadHistory,
  removeEntry,
  updateAnswers,
  upsertEntry,
} from '../lib/quizHistory';
import type { QuizHistoryEntry } from '../lib/quizHistory';
import { analyzeHistory, reviewFocus } from '../lib/quizStats';
import { ChallengeQuiz } from './ChallengeQuiz';

const TEXT = {
  ja: {
    title: '実務クイズ',
    lead: '条件を読んで、最も適切な対応を選んでください。回答のあとに理由と、次に確認することを表示します。',
    fixed: '固定問題',
    random: 'ランダム生成',
    challenge: 'チャレンジ',
    fixedLead: 'よくある状況を 12 問にまとめました。',
    randomLead: '条件とシステム構成を自動生成します。seed を共有すれば同じ問題を出題できます。',
    categories: 'カテゴリ',
    difficulty: '難易度',
    all: 'すべて',
    basic: '基礎',
    advanced: '応用',
    seed: 'seed（任意）',
    seedPlaceholder: '例: 2026-security',
    start: 'この条件で始める',
    restart: '同じ条件でやり直す',
    next: '次へ',
    finish: '結果を見る',
    progress: '回答済み',
    score: '得点',
    weak: '苦手そうな分野',
    noWeak: '目立った苦手分野はありません。',
    perCategory: 'カテゴリ別',
    resume: '前回の続きから',
    resumeNote: '未完了のセッションがあります。',
    history: '履歴',
    emptyHistory: 'まだ履歴はありません。',
    completed: '完了',
    incomplete: '未完了',
    restore: '復元',
    delete: '削除',
    clear: '履歴を消す',
    share: 'このセッションを共有',
    copied: 'リンクをコピーしました',
    copyFailed: 'コピーできませんでした',
    correct: '正解',
    incorrect: '不正解',
    answer: '正解は',
    explanation: '解説',
    rootFix: '根本的な対策',
    residual: '残るリスク',
    lesson: '関連教材',
    references: '参考資料',
    seedLabel: 'seed',
    newSeed: '別の問題に挑戦',
    answered: '回答済み',
    choosePrompt: '1つ選んでください',
    filterHint: '条件を変えると、出題される問題が変わります。',
    generated: '自動生成された問題です。固定のダミーデータのみを使います。',
    statsTitle: 'これまでの記録',
    statsLine: '正解',
    statsEmpty: 'まだ記録がありません。1回解くと、苦手分野の傾向が出ます。',
    reviewWeak: '苦手分野を復習する',
    reviewWrong: '間違えた分野を復習する',
    focusBadge: '苦手優先',
    wrongTitle: '次に読むとよい教材',
    wrongEmpty: '全問正解です。別の seed で試してみてください。',
    improvement: '前回までの平均より',
    baselineMissing: '前回までの比較はまだありません。',
    cleared: '克服した分野',
  },
  en: {
    title: 'Check quiz',
    lead: 'Read the conditions and choose the most appropriate response. The reasoning and what to check next appear after you answer.',
    fixed: 'Fixed questions',
    random: 'Randomly generated',
    challenge: 'Challenge',
    fixedLead: 'Twelve common situations.',
    randomLead: 'Scenarios and architectures are generated automatically. Share the seed to replay the same questions.',
    categories: 'Categories',
    difficulty: 'Difficulty',
    all: 'All',
    basic: 'Basic',
    advanced: 'Advanced',
    seed: 'seed (optional)',
    seedPlaceholder: 'e.g. 2026-security',
    start: 'Start with these settings',
    restart: 'Retry the same seed',
    next: 'Next',
    finish: 'See results',
    progress: 'Answered',
    score: 'Score',
    weak: 'Weak areas',
    noWeak: 'No obvious weak area.',
    perCategory: 'By category',
    resume: 'Resume last session',
    resumeNote: 'You have an unfinished session.',
    history: 'History',
    emptyHistory: 'No history yet.',
    completed: 'Completed',
    incomplete: 'Unfinished',
    restore: 'Restore',
    delete: 'Delete',
    clear: 'Clear history',
    share: 'Share this session',
    copied: 'Link copied',
    copyFailed: 'Could not copy',
    correct: 'Correct',
    incorrect: 'Incorrect',
    answer: 'Answer',
    explanation: 'Explanation',
    rootFix: 'Root fix',
    residual: 'Residual risk',
    lesson: 'Related lesson',
    references: 'References',
    seedLabel: 'seed',
    newSeed: 'Try different questions',
    answered: 'answered',
    choosePrompt: 'Choose one',
    filterHint: 'Changing the settings changes the generated questions.',
    generated: 'Generated questions. Only fixed dummy data is used.',
    statsTitle: 'Your record so far',
    statsLine: 'Correct',
    statsEmpty: 'No record yet. One round shows where you are weakest.',
    reviewWeak: 'Review weak areas',
    reviewWrong: 'Review the areas you missed',
    focusBadge: 'Weak-area focus',
    wrongTitle: 'Lessons to read next',
    wrongEmpty: 'All correct. Try a different seed.',
    improvement: 'Compared with your earlier average',
    baselineMissing: 'No earlier average to compare yet.',
    cleared: 'Improved areas',
  },
};

type Lang = 'ja' | 'en';

function FixedQuiz({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [graded, setGraded] = useState(false);
  const score = scoreQuiz(QUIZ_QUESTIONS.map((question) => answers[question.id] ?? null));

  const choose = (question: QuizQuestion, choiceIndex: number) => {
    if (graded) return;
    setAnswers((prev) => ({ ...prev, [question.id]: choiceIndex }));
  };

  return (
    <div className="quiz-fixed">
      <p className="quiz-lead">
        {lang === 'en'
          ? `${QUIZ_QUESTIONS.length} common situations.`
          : `よくある状況を ${QUIZ_QUESTIONS.length} 問にまとめました。`}
      </p>
      <ol className="quiz__list">
        {QUIZ_QUESTIONS.map((question, index) => (
          <li key={question.id} className="quiz__item" data-testid="quiz-item">
            <p className="quiz__qnum">
              <span className="section-title__no">{String(index + 1).padStart(2, '0')}</span>
              <span>{lang === 'en' ? question.en.scenario : question.scenario}</span>
            </p>
            <div className="quiz__choices">
              {(lang === 'en' ? question.en.choices : question.choices).map((choice, choiceIndex) => {
                const selected = answers[question.id] === choiceIndex;
                const isCorrect = graded && choiceIndex === question.answer;
                const isWrong = graded && selected && choiceIndex !== question.answer;
                return (
                  <label
                    key={choice}
                    className={`quiz__choice${selected ? ' is-selected' : ''}${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`fixed-${question.id}`}
                      checked={selected}
                      disabled={graded}
                      onChange={() => choose(question, choiceIndex)}
                    />
                    <span>{choice}</span>
                  </label>
                );
              })}
            </div>
            {graded ? (
              <div className="quiz-explain">
                <p className={`quiz__verdict ${answers[question.id] === question.answer ? 'is-ok' : 'is-ng'}`}>
                  {answers[question.id] === question.answer
                    ? t.correct
                    : `${t.incorrect} — ${t.answer}: ${(lang === 'en' ? question.en.choices : question.choices)[question.answer]}`}
                </p>
                <p className="quiz__explain-text">
                  {lang === 'en' ? `Explanation (${question.en.skill}): ${question.en.explanation}` : `解説（${question.skill}）: ${question.explanation}`}
                </p>
                {question.infoInsufficient ? (
                  <p className="quiz__meta">
                    {lang === 'en'
                      ? 'Insufficient information: do not treat unknown conditions as safe; keep them unverified.'
                      : '情報不足: 不明な条件を安全と決めつけず、未確認として残します。'}
                  </p>
                ) : null}
                {(() => {
                  const notes = lang === 'en' ? question.en.choiceNotes : question.choiceNotes;
                  if (!notes) return null;
                  const picked = answers[question.id];
                  const shown = picked === question.answer ? [question.answer] : [picked, question.answer];
                  const choices = lang === 'en' ? question.en.choices : question.choices;
                  return (
                    <ul className="quiz__notes">
                      {shown.map((choiceIndex) => (
                        <li key={choiceIndex} className={choiceIndex === question.answer ? 'is-ok' : 'is-ng'}>
                          <strong>{choices[choiceIndex]}</strong>: {notes[choiceIndex]}
                        </li>
                      ))}
                    </ul>
                  );
                })()}
                {(() => {
                  const basis = lang === 'en' ? (question.en.basis ?? question.basis) : question.basis;
                  if (!basis) return null;
                  return (
                    <p className="quiz__basis">
                      {lang === 'en' ? 'Basis: ' : '根拠: '}
                      {basis}
                    </p>
                  );
                })()}
                <p className="quiz__related">
                  {t.lesson}: <NewTabLink to={`/lessons/${question.lessonSlug}`}>{lessonLabel(question.lessonSlug, lang)}</NewTabLink>
                </p>
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="quiz__actions">
        {!graded ? (
          <button
            type="button"
            className="btn btn--accent"
            onClick={() => setGraded(true)}
            disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
          >
            {Object.keys(answers).length < QUIZ_QUESTIONS.length
              ? lang === 'en'
                ? 'Answer every question to grade'
                : 'すべて選ぶと採点できます'
              : lang === 'en'
                ? 'Grade'
                : '採点する'}
          </button>
        ) : (
          <div className="quiz__score" role="status">
            <p className="quiz__score-num">
              {lang === 'en'
                ? `${score.correct} of ${score.total} correct`
                : `${score.total} 問中 ${score.correct} 問正解`}
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setAnswers({});
                setGraded(false);
              }}
            >
              {t.restart}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionCard({
  question,
  index,
  selected,
  graded,
  lang,
  onChoose,
}: {
  question: GeneratedQuestion;
  index: number;
  selected?: string;
  graded: boolean;
  lang: Lang;
  onChoose: (choiceId: string) => void;
}) {
  const t = TEXT[lang];
  const correctChoice = question.choices.find((choice) => choice.id === question.correctId);
  const isCorrect = selected === question.correctId;
  return (
    <li className="quiz__item quiz-item" data-testid="quiz-item">
      <p className="quiz__qnum">
        <span className="section-title__no">{String(index + 1).padStart(2, '0')}</span>
        <span>{categoryLabel(question.category, lang)}</span>
      </p>
      <p className="quiz-item__scenario">{question.scenario[lang]}</p>
      <pre className="quiz-item__condition">{question.condition[lang]}</pre>
      <div className="quiz__choices">
        {question.choices.map((choice) => {
          const isSelected = selected === choice.id;
          const showCorrect = graded && choice.id === question.correctId;
          const showWrong = graded && isSelected && choice.id !== question.correctId;
          return (
            <label
              key={choice.id}
              className={`quiz__choice${isSelected ? ' is-selected' : ''}${showCorrect ? ' is-correct' : ''}${showWrong ? ' is-wrong' : ''}`}
            >
              <input
                type="radio"
                name={`gen-${question.id}`}
                checked={isSelected}
                disabled={graded}
                onChange={() => onChoose(choice.id)}
              />
              <span>{choice.text[lang]}</span>
            </label>
          );
        })}
      </div>
      {graded ? (
        <div className={`quiz-explain${isCorrect ? ' is-ok' : ' is-ng'}`}>
          <p className="quiz__verdict">{isCorrect ? t.correct : `${t.incorrect} — ${t.answer}: ${correctChoice?.text[lang]}`}</p>
          <h4 className="quiz-explain__title">{t.explanation}</h4>
          <p>{question.explanation[lang]}</p>
          <h4 className="quiz-explain__title">{t.rootFix}</h4>
          <p>{question.rootFix[lang]}</p>
          <h4 className="quiz-explain__title">{t.residual}</h4>
          <p>{question.residualRisk[lang]}</p>
          <p className="quiz-explain__lesson">
            {t.lesson}: <NewTabLink to={`/lessons/${question.lessonSlug}`}>{lessonLabel(question.lessonSlug, lang)}</NewTabLink>
          </p>
          <p className="quiz-explain__refs">
            {t.references}:{' '}
            {question.references.map((reference, refIndex) => (
              <span key={reference}>
                {refIndex > 0 ? ' / ' : ''}
                <a href={reference} target="_blank" rel="noopener noreferrer">
                  {reference.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </a>
              </span>
            ))}
          </p>
        </div>
      ) : (
        <p className="quiz-item__hint">{t.choosePrompt}</p>
      )}
    </li>
  );
}

function RandomQuiz({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<QuizFilters>(DEFAULT_FILTERS);
  const [seedInput, setSeedInput] = useState('');
  const [session, setSession] = useState<QuizSession | null>(null);
  const [entryId, setEntryId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);
  const [history, setHistory] = useState<QuizHistoryEntry[]>(() => loadHistory());
  const [notice, setNotice] = useState('');
  const baseline = useRef<number | null>(null);

  const incomplete = useMemo(() => latestIncomplete(history), [history]);
  const analysis = useMemo(() => analyzeHistory(history), [history]);

  const baselineOf = () => {
    const completed = loadHistory().filter((entry) => entry.correct !== null);
    const recent = completed.slice(-3);
    if (!recent.length) return null;
    return recent.reduce((sum, entry) => sum + (entry.correct ?? 0) / entry.total, 0) / recent.length;
  };

  const begin = (
    seedValue: string | number,
    nextFilters: QuizFilters,
    restoreAnswers: Record<string, string> = {},
    focus: QuizCategory[] = [],
  ) => {
    baseline.current = baselineOf();
    const seed = typeof seedValue === 'number' ? formatSeed(seedValue) : seedValue;
    const next = generateSession(seed, nextFilters, 10, focus);
    const entry = createEntry(next);
    const saved = upsertEntry({ ...entry, answers: restoreAnswers });
    setSession(next);
    setEntryId(entry.id);
    setAnswers(restoreAnswers);
    setGraded(false);
    setHistory(saved);
    setFilters(nextFilters);
    setSeedInput(seed);
    setSearchParams(new URLSearchParams(shareQuery(next)), { replace: true });
  };

  const resume = (entry: QuizHistoryEntry) => {
    baseline.current = null;
    const next = generateSession(entry.seed, entry.filters, entry.total, entry.focus ?? []);
    setSession(next);
    setEntryId(entry.id);
    setAnswers(entry.answers);
    setGraded(entry.correct !== null);
    setFilters(entry.filters);
    setSeedInput(entry.seed);
    setSearchParams(new URLSearchParams(shareQuery(next)), { replace: true });
  };

  // 共有 URL（?seed=...&cat=...）から開始
  useEffect(() => {
    const parsed = filtersFromQuery(searchParams);
    if (parsed.seed) {
      const next = generateSession(parsed.seed, parsed.filters, 10, parsed.focus);
      const existing = loadHistory().find(
        (entry) => entry.seed === parsed.seed && JSON.stringify(entry.filters) === JSON.stringify(next.filters),
      );
      setSession(next);
      setFilters(next.filters);
      setSeedInput(parsed.seed);
      if (existing) {
        setEntryId(existing.id);
        setAnswers(existing.answers);
        setGraded(existing.correct !== null);
      } else {
        const entry = createEntry(next);
        setEntryId(entry.id);
        setAnswers({});
        setGraded(false);
        setHistory(upsertEntry(entry));
      }
    }
    // 初回のみ URL を読む
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answeredCount = Object.keys(answers).length;
  const score = session ? gradeSession(session.questions, answers) : null;

  const wrongCurrent = session
    ? session.questions.filter((question) => answers[question.id] && answers[question.id] !== question.correctId)
    : [];
  const failFocus = [...new Set(wrongCurrent.map((question) => question.category))];
  const missedLessons = [...new Set(wrongCurrent.map((question) => question.lessonSlug))];
  const improvement =
    baseline.current !== null && score ? score.correct / score.total - baseline.current : null;

  const choose = (question: GeneratedQuestion, choiceId: string) => {
    if (!session || graded) return;
    const nextAnswers = { ...answers, [question.id]: choiceId };
    setAnswers(nextAnswers);
    if (entryId) setHistory(updateAnswers(entryId, nextAnswers) ? loadHistory() : history);
  };

  const finish = () => {
    if (!session || !score) return;
    const correct = score.correct;
    if (entryId) {
      completeEntry(entryId, correct);
      setHistory(loadHistory());
    }
    setGraded(true);
  };

  const toggleCategory = (category: QuizCategory) => {
    setFilters((prev) => {
      const has = prev.categories.includes(category);
      const categories = has ? prev.categories.filter((item) => item !== category) : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  const share = async () => {
    if (!session) return;
    const url = `${window.location.origin}${window.location.pathname}#/quiz?${shareQuery(session)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice(t.copied);
    } catch {
      setNotice(t.copyFailed);
    }
    window.setTimeout(() => setNotice(''), 2400);
  };

  const weak = score ? weakCategories([score]) : [];
  const difficultyOptions: Array<{ value: QuizFilters['difficulty']; label: string }> = [
    { value: 'all', label: t.all },
    { value: 'basic', label: t.basic },
    { value: 'advanced', label: t.advanced },
  ];

  return (
    <div className="quiz-random" data-testid="quiz-random">
      <p className="quiz-lead">{t.randomLead}</p>

      {!session ? (
        <div className="quiz-start">
          {incomplete ? (
            <div className="quiz-resume">
              <p>{t.resumeNote}</p>
              <button type="button" className="btn btn--accent" onClick={() => resume(incomplete)} data-testid="quiz-resume">
                {t.resume}
              </button>
            </div>
          ) : null}
          <fieldset className="quiz-filters">
            <legend>{t.categories}</legend>
            <div className="quiz-chips">
              {QUIZ_CATEGORIES.map((category) => (
                <label
                  key={category}
                  className={`quiz-chip${filters.categories.includes(category) ? ' is-on' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(category)}
                    onChange={() => toggleCategory(category)}
                  />
                  <span>{lang === 'en' ? CATEGORY_META[category].labelEn : CATEGORY_META[category].label}</span>
                </label>
              ))}
            </div>
            <p className="quiz-filters__hint">{t.filterHint}</p>
          </fieldset>
          <div className="quiz-start__row">
            <label className="quiz-start__difficulty">
              {t.difficulty}
              <select
                value={filters.difficulty}
                onChange={(event) => setFilters((prev) => ({ ...prev, difficulty: event.target.value as QuizFilters['difficulty'] }))}
              >
                {difficultyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="quiz-start__seed">
              {t.seed}
              <input
                type="text"
                value={seedInput}
                onChange={(event) => setSeedInput(event.target.value)}
                placeholder={t.seedPlaceholder}
              />
            </label>
            <button
              type="button"
              className="btn btn--accent"
              data-testid="quiz-start"
              onClick={() => begin(seedInput.trim() || formatSeed(hashSeed(`${Date.now()}-${Math.random()}`)), filters)}
            >
              {t.start}
            </button>
          </div>
          <p className="quiz-start__note">{t.generated}</p>
          {analysis.totalAnswered > 0 ? (
            <section className="quiz-stats" aria-labelledby="quiz-stats-title">
              <h3 id="quiz-stats-title" className="quiz-stats__title">
                {t.statsTitle}
              </h3>
              <p className="quiz-stats__line">
                {t.statsLine}: <strong>{analysis.totalCorrect}</strong> / {analysis.totalAnswered}（
                {Math.round((analysis.totalCorrect / analysis.totalAnswered) * 100)}%）
              </p>
              <ul className="quiz-stats__cats">
                {QUIZ_CATEGORIES.filter((category) => analysis.stats[category].answered > 0).map((category) => {
                  const stat = analysis.stats[category];
                  const ratio = Math.round((stat.correct / stat.answered) * 100);
                  return (
                    <li key={category} className={analysis.weak.includes(category) ? 'is-weak' : ''}>
                      <span className="quiz-stats__label">{categoryLabel(category, lang)}</span>
                      <span className="quiz-stats__bar" aria-hidden="true">
                        <span style={{ width: `${ratio}%` }} />
                      </span>
                      <span className="quiz-stats__num">
                        {stat.correct} / {stat.answered}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {analysis.weak.length > 0 ? (
                <div className="quiz-stats__actions">
                  <button
                    type="button"
                    className="btn btn--accent"
                    data-testid="quiz-review-weak"
                    onClick={() =>
                      begin(
                        formatSeed(hashSeed(`${Date.now()}-${Math.random()}`)),
                        filters,
                        {},
                        reviewFocus(analysis),
                      )
                    }
                  >
                    {t.reviewWeak}
                  </button>
                  <span className="quiz-stats__weak">
                    {analysis.weak.map((category) => categoryLabel(category, lang)).join(' / ')}
                  </span>
                </div>
              ) : null}
            </section>
          ) : (
            <p className="quiz-stats__empty">{t.statsEmpty}</p>
          )}
        </div>
      ) : (
        <div className="quiz-session">
          <div className="quiz-session__bar">
            <p className="quiz-progress" data-testid="quiz-progress">
              {t.progress}: <strong>{answeredCount}</strong> / {session.questions.length}
            </p>
            <p className="quiz-session__seed">
              {t.seedLabel}: <code>{session.seed}</code>
              {session.focus.length > 0 ? <span className="quiz-focus-badge">{t.focusBadge}</span> : null}
            </p>
            <button type="button" className="btn" onClick={share} data-testid="quiz-share">
              {t.share}
            </button>
          </div>
          <ol className="quiz__list">
            {session.questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={index}
                selected={answers[question.id]}
                graded={graded}
                lang={lang}
                onChoose={(choiceId) => choose(question, choiceId)}
              />
            ))}
          </ol>
          <div className="quiz__actions">
            {!graded ? (
              <button
                type="button"
                className="btn btn--accent"
                onClick={finish}
                disabled={answeredCount < session.questions.length}
                data-testid="quiz-finish"
              >
                {t.finish}
              </button>
            ) : (
              <div className="quiz-result" data-testid="quiz-result">
                <p className="quiz__score-num">
                  {t.score}: {score?.correct} / {score?.total}
                </p>
                <div className="quiz-result__cats">
                  <h4>{t.perCategory}</h4>
                  <ul>
                    {Object.entries(score?.byCategory ?? {}).map(([category, value]) => (
                      <li key={category}>
                        {categoryLabel(category as QuizCategory, lang)}: {value.correct} / {value.total}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="quiz-result__weak">
                  <h4>{t.weak}</h4>
                  {weak.length ? (
                    <p>{weak.map((category) => categoryLabel(category, lang)).join(' / ')}</p>
                  ) : (
                    <p>{t.noWeak}</p>
                  )}
                </div>
                <p className="quiz-result__trend">
                  {improvement === null
                    ? t.baselineMissing
                    : `${t.improvement}: ${improvement >= 0 ? '+' : ''}${Math.round(improvement * 100)}pt`}
                </p>
                {wrongCurrent.length > 0 ? (
                  <div className="quiz-result__next">
                    <h4>{t.wrongTitle}</h4>
                    <ul>
                      {missedLessons.map((slug) => (
                        <li key={slug}>
                          <NewTabLink to={`/lessons/${slug}`}>{lessonLabel(slug, lang)}</NewTabLink>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="btn"
                      data-testid="quiz-review-wrong"
                      onClick={() =>
                        begin(formatSeed(hashSeed(`${Date.now()}-${Math.random()}`)), filters, {}, failFocus)
                      }
                    >
                      {t.reviewWrong}
                    </button>
                  </div>
                ) : (
                  <p className="quiz-result__perfect">{t.wrongEmpty}</p>
                )}
                <div className="quiz__actions">
                  <button type="button" className="btn" onClick={() => begin(session.seed, session.filters)}>
                    {t.restart}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => begin(formatSeed(hashSeed(`${Date.now()}-${Math.random()}`)), filters)}
                  >
                    {t.newSeed}
                  </button>
                  <button type="button" className="btn" onClick={share}>
                    {t.share}
                  </button>
                </div>
              </div>
            )}
          </div>
          <p className="visually-hidden" role="status">
            {notice}
          </p>
          {notice ? <p className="quiz-notice">{notice}</p> : null}
        </div>
      )}

      <section className="quiz-history" aria-labelledby="quiz-history-title">
        <div className="quiz-history__head">
          <h3 id="quiz-history-title">{t.history}</h3>
          {history.length ? (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                clearHistory();
                setHistory([]);
              }}
            >
              {t.clear}
            </button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="quiz-history__empty">{t.emptyHistory}</p>
        ) : (
          <ul className="quiz-history__list">
            {history.map((entry) => (
              <li key={entry.id} className="quiz-history__item">
                <span className="quiz-history__seed">
                  {entry.seed}
                  {entry.focus?.length ? <span className="quiz-focus-badge">{t.focusBadge}</span> : null}
                </span>
                <span className="quiz-history__meta">
                  {entry.correct === null ? t.incomplete : `${t.score}: ${entry.correct} / ${entry.total}`}
                  {' · '}
                  {new Date(entry.startedAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'ja-JP')}
                </span>
                <span className="quiz-history__actions">
                  <button type="button" className="btn btn--ghost" onClick={() => resume(entry)}>
                    {t.restore}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setHistory(removeEntry(entry.id));
                    }}
                  >
                    {t.delete}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function QuizPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'fixed' | 'random' | 'challenge'>(
    params.get('mode') === 'challenge' ? 'challenge' : params.has('seed') ? 'random' : 'fixed',
  );
  const seed = params.get('seed') ?? undefined;

  return (
    <div className="page quiz">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">{lang === 'en' ? 'Practice' : '実践'}</p>
          <h1 className="page-head__title">{t.title}</h1>
          <p className="page-head__lead">{t.lead}</p>
        </div>
      </header>
      <div className="quiz-tabs" role="tablist" aria-label={t.title}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'random'}
          className={`quiz-tab${mode === 'random' ? ' is-on' : ''}`}
          onClick={() => setMode('random')}
          data-testid="quiz-mode-random"
        >
          {t.random}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'fixed'}
          className={`quiz-tab${mode === 'fixed' ? ' is-on' : ''}`}
          onClick={() => setMode('fixed')}
          data-testid="quiz-mode-fixed"
        >
          {t.fixed}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'challenge'}
          className={`quiz-tab${mode === 'challenge' ? ' is-on' : ''}`}
          onClick={() => setMode('challenge')}
          data-testid="quiz-mode-challenge"
        >
          {t.challenge}
        </button>
      </div>
      {mode === 'random' ? (
        <RandomQuiz lang={lang} />
      ) : mode === 'challenge' ? (
        <ChallengeQuiz key={seed ?? 'challenge'} lang={lang} seed={seed} />
      ) : (
        <FixedQuiz lang={lang} />
      )}
    </div>
  );
}


