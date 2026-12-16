import { useEffect, useId, useState } from 'react';
import { useShell } from '../lib/lang';

export interface PredictionOption {
  id: string;
  label: string;
}

export interface PredictionScenario {
  id: string;
  /** 予測する問い */
  question: string;
  /** 日英で同じ id を持つ選択肢 */
  options: PredictionOption[];
  /** 正解の選択肢 id（日英で共通） */
  correctId: string;
  /** 正解・不正解にかかわらず表示する因果の説明 */
  explanation: string;
  /** この予測の条件をデモに適用する。省略時は適用ボタンを出さない */
  apply?: () => void;
}

export interface PredictionText {
  heading: string;
  lead: string;
  groupLabel: string;
  submit: string;
  correct: string;
  incorrect: string;
  explanationLabel: string;
  apply: string;
  applied: string;
  next: string;
  prev: string;
  counter: (index: number, total: number) => string;
  empty: string;
}

export const PREDICTION_TEXT: Record<'ja' | 'en', PredictionText> = {
  ja: {
    heading: '結果を予測してみる',
    lead: '操作の前に、結果がどうなるかを選んでください。予測を確認したあと、この条件をデモに設定して実際の判定と比べられます。',
    groupLabel: '予測する結果',
    submit: '予測を確認する',
    correct: '予測どおり',
    incorrect: '予測と違う',
    explanationLabel: 'なぜそうなるか',
    apply: 'この条件をデモに設定',
    applied: 'デモの条件をこのシナリオに合わせました。下の判定を確認してください。',
    next: '次の予測',
    prev: '前の予測',
    counter: (index, total) => `予測 ${index} / ${total}`,
    empty: 'まず、予測する結果を1つ選んでください。',
  },
  en: {
    heading: 'Predict the outcome',
    lead: 'Before operating the demo, choose what you think will happen. After checking your prediction, you can apply this scenario to the demo and compare it with the actual verdict.',
    groupLabel: 'Outcome you predict',
    submit: 'Check prediction',
    correct: 'Matches your prediction',
    incorrect: 'Differs from your prediction',
    explanationLabel: 'Why this happens',
    apply: 'Apply this scenario to the demo',
    applied: 'The demo now uses this scenario. Check the verdict below.',
    next: 'Next prediction',
    prev: 'Previous prediction',
    counter: (index, total) => `Prediction ${index} / ${total}`,
    empty: 'First, choose one outcome to predict.',
  },
};

export interface PredictionCheckProps {
  scenarios: PredictionScenario[];
  /** 操作をリセットしたときに予測を初期化するキー */
  resetKey?: number;
  className?: string;
}

/**
 * 操作の結果を予測してから確認する任意の小問。
 * 既存の判定ロジック (lib/*) を変更せず、現在の結果と因果を説明する。
 */
export function PredictionCheck({ scenarios, resetKey = 0, className }: PredictionCheckProps) {
  const { lang } = useShell();
  const t = PREDICTION_TEXT[lang];
  const groupPrefix = useId().replace(/[:]/g, '');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [applied, setApplied] = useState(false);

  // デモの条件をリセットしたときは、予測も最初からやり直す。
  useEffect(() => {
    setIndex(0);
    setSelected('');
    setRevealed(false);
    setApplied(false);
  }, [resetKey]);

  if (scenarios.length === 0) return null;
  const scenario = scenarios[Math.min(index, scenarios.length - 1)]!;
  const isCorrect = selected === scenario.correctId;
  const groupName = `prediction-${groupPrefix}-${scenario.id}`;

  const goTo = (next: number) => {
    setIndex(next);
    setSelected('');
    setRevealed(false);
    setApplied(false);
  };

  return (
    <section
      className={`prediction-check${className ? ` ${className}` : ''}`}
      aria-label={t.heading}
      data-testid="prediction-check"
    >
      <div className="prediction-check__head">
        <div className="prediction-check__title-row">
          <h4 className="prediction-check__heading">{t.heading}</h4>
          <p className="prediction-check__counter">{t.counter(index + 1, scenarios.length)}</p>
        </div>
        <p className="prediction-check__lead">{t.lead}</p>
      </div>

      <fieldset className="prediction-check__options">
        <legend className="prediction-check__question">{scenario.question}</legend>
        <p className="field__label">{t.groupLabel}</p>
        {scenario.options.map((option) => (
          <label className="prediction-check__option" key={option.id}>
            <input
              type="radio"
              name={groupName}
              value={option.id}
              checked={selected === option.id}
              onChange={() => {
                setSelected(option.id);
                setRevealed(false);
              }}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="prediction-check__actions">
        <button
          type="button"
          className="btn btn--primary prediction-check__submit"
          disabled={!selected}
          onClick={() => setRevealed(true)}
        >
          {t.submit}
        </button>
        {scenario.apply ? (
          <button
            type="button"
            className="btn btn--ghost prediction-check__apply"
            onClick={() => {
              scenario.apply?.();
              setApplied(true);
            }}
          >
            {t.apply}
          </button>
        ) : null}
      </div>

      <div className="prediction-check__result" role="status">
        {!revealed ? (
          <p className="prediction-check__hint">{selected ? '' : t.empty}</p>
        ) : (
          <div
            className={`prediction-check__outcome prediction-check__outcome--${isCorrect ? 'ok' : 'bad'}`}
          >
            <p className="prediction-check__verdict">{isCorrect ? t.correct : t.incorrect}</p>
            <p className="prediction-check__explanation">
              <span className="prediction-check__explanation-label">{t.explanationLabel}: </span>
              {scenario.explanation}
            </p>
          </div>
        )}
        {applied ? <p className="prediction-check__applied">{t.applied}</p> : null}
      </div>

      {scenarios.length > 1 ? (
        <div className="prediction-check__pager">
          <button
            type="button"
            className="btn btn--ghost"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            {t.prev}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={index >= scenarios.length - 1}
            onClick={() => goTo(index + 1)}
          >
            {t.next}
          </button>
        </div>
      ) : null}
    </section>
  );
}

/**
 * デモの操作を初期状態へ戻すボタン。ラベルは日英で切り替える。
 */
export function ResetDemoButton({ onClick }: { onClick: () => void }) {
  const { lang } = useShell();
  const label = lang === 'en' ? 'Reset the demo controls' : 'デモの条件をリセット';
  return (
    <div className="demo-toolbar">
      <button type="button" className="btn btn--ghost demo-reset" onClick={onClick}>
        {label}
      </button>
    </div>
  );
}