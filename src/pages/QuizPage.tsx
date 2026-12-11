import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUIZ_QUESTIONS, scoreQuiz } from '../data/quiz';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    practice: '実務で使う',
    title: '実務クイズ',
    kicker: '実務 / 判断の型',
    heading: '実務クイズ: 判断の型を確かめる',
    summary:
      '状況に対して、まず何を確認し、どこまでを「不明」として残すかを問います。答えはブラウザ内で採点し、送信しません。',
    meta: (count: number) => `${count} 問 / 正解はひとつ / 解説つき`,
    choices: '選択肢',
    answerBadge: '正解',
    pickBadge: '選択',
    explanation: (skill: string) => `解説（${skill}）`,
    lesson: '教材:',
    grade: '採点する',
    graded: '採点済み',
    needAll: 'すべて選ぶと採点できます',
    retry: 'やり直す',
    score: (total: number, correct: number) => `${total} 問中 ${correct} 問正解`,
    note: '採点は目安です。実際の判断では、確認できた事実と不明な点を分けて記録し、正式な診断や対応免除と混同しないでください。',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    practice: 'Use it at work',
    title: 'Practice quiz',
    kicker: 'Practice / judgement patterns',
    heading: 'Practice quiz: check your judgement patterns',
    summary:
      'For each situation, decide what to check first and how much to leave as unknown. Answers are scored in the browser and are not sent anywhere.',
    meta: (count: number) => `${count} questions / one correct answer / explanation included`,
    choices: 'Choices',
    answerBadge: 'Correct',
    pickBadge: 'Your pick',
    explanation: (skill: string) => `Explanation (${skill})`,
    lesson: 'Lesson:',
    grade: 'Score it',
    graded: 'Scored',
    needAll: 'Answer every question to score',
    retry: 'Try again',
    score: (total: number, correct: number) => `${correct} of ${total} correct`,
    note: 'The score is a guide. In a real assessment, record what you verified and what stays unknown separately, and never treat this as a formal diagnosis or a waiver.',
  },
};

export function QuizPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUIZ_QUESTIONS.map(() => null));
  const [checked, setChecked] = useState(false);
  const result = scoreQuiz(answers);
  const answeredAll = answers.every((value) => value !== null);

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.heading}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(QUIZ_QUESTIONS.length)}</p>
      </header>

      <ol className="quiz">
        {QUIZ_QUESTIONS.map((question, index) => {
          const text = lang === 'en' ? question.en : question;
          const selected = answers[index];
          const reveal = checked;
          return (
            <li key={question.id} className="quiz__item">
              <p className="quiz__scenario">
                <span className="quiz__no">Q{index + 1}</span>
                {text.scenario}
              </p>
              <fieldset className="quiz__choices">
                <legend className="visually-hidden">{t.choices}</legend>
                {text.choices.map((choice, choiceIndex) => {
                  const isAnswer = reveal && choiceIndex === question.answer;
                  const isWrongPick = reveal && selected === choiceIndex && choiceIndex !== question.answer;
                  return (
                    <label
                      key={choice}
                      className={`quiz__choice${isAnswer ? ' is-answer' : ''}${isWrongPick ? ' is-wrong' : ''}`}
                      htmlFor={`${question.id}-${choiceIndex}`}
                    >
                      <input
                        id={`${question.id}-${choiceIndex}`}
                        type="radio"
                        name={question.id}
                        checked={selected === choiceIndex}
                        onChange={() => {
                          const next = [...answers];
                          next[index] = choiceIndex;
                          setAnswers(next);
                        }}
                        disabled={checked}
                      />
                      <span>{choice}</span>
                      {isAnswer && <span className="quiz__badge">{t.answerBadge}</span>}
                      {isWrongPick && <span className="quiz__badge quiz__badge--wrong">{t.pickBadge}</span>}
                    </label>
                  );
                })}
              </fieldset>
              {reveal && (
                <div className="panel">
                  <p className="panel__title">{t.explanation(text.skill)}</p>
                  <p>{text.explanation}</p>
                  <p className="checklist__links">
                    {t.lesson}{' '}
                    <Link to={`/lessons/${question.lessonSlug}`}>{lessonLabel(question.lessonSlug)}</Link>
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="row-actions">
        <button type="button" className="btn btn--primary" onClick={() => setChecked(true)} disabled={!answeredAll || checked}>
          {checked ? t.graded : answeredAll ? t.grade : t.needAll}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setAnswers(QUIZ_QUESTIONS.map(() => null));
            setChecked(false);
          }}
        >
          {t.retry}
        </button>
        {checked && (
          <p className="quiz__score" role="status">
            {t.score(result.total, result.correct)}
          </p>
        )}
      </div>
      <p className="note">{t.note}</p>
    </article>
  );
}
