import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUIZ_QUESTIONS, scoreQuiz } from '../data/quiz';
import { lessonLabel } from '../lib/review';

export function QuizPage() {
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUIZ_QUESTIONS.map(() => null));
  const [checked, setChecked] = useState(false);
  const result = scoreQuiz(answers);
  const answeredAll = answers.every((value) => value !== null);

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/practice">実務で使う</Link>
        <span aria-hidden="true">/</span>
        <span>実務クイズ</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">実務 / 判断の型</p>
        <h1 className="lesson__title">実務クイズ: 判断の型を確かめる</h1>
        <p className="lesson__summary">
          状況に対して、まず何を確認し、どこまでを「不明」として残すかを問います。答えはブラウザ内で採点し、送信しません。
        </p>
        <p className="lesson__meta">{QUIZ_QUESTIONS.length} 問 / 正解はひとつ / 解説つき</p>
      </header>

      <ol className="quiz">
        {QUIZ_QUESTIONS.map((question, index) => {
          const selected = answers[index];
          const reveal = checked;
          return (
            <li key={question.id} className="quiz__item">
              <p className="quiz__scenario">
                <span className="quiz__no">Q{index + 1}</span>
                {question.scenario}
              </p>
              <fieldset className="quiz__choices">
                <legend className="visually-hidden">選択肢</legend>
                {question.choices.map((choice, choiceIndex) => {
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
                      {isAnswer && <span className="quiz__badge">正解</span>}
                      {isWrongPick && <span className="quiz__badge quiz__badge--wrong">選択</span>}
                    </label>
                  );
                })}
              </fieldset>
              {reveal && (
                <div className="panel">
                  <p className="panel__title">解説（{question.skill}）</p>
                  <p>{question.explanation}</p>
                  <p className="checklist__links">
                    教材: <Link to={`/lessons/${question.lessonSlug}`}>{lessonLabel(question.lessonSlug)}</Link>
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="row-actions">
        <button type="button" className="btn btn--primary" onClick={() => setChecked(true)} disabled={!answeredAll || checked}>
          {checked ? '採点済み' : answeredAll ? '採点する' : 'すべて選ぶと採点できます'}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setAnswers(QUIZ_QUESTIONS.map(() => null));
            setChecked(false);
          }}
        >
          やり直す
        </button>
        {checked && (
          <p className="quiz__score" role="status">
            {result.total} 問中 {result.correct} 問正解
          </p>
        )}
      </div>
      <p className="note">
        採点は目安です。実際の判断では、確認できた事実と不明な点を分けて記録し、正式な診断や対応免除と混同しないでください。
      </p>
    </article>
  );
}
