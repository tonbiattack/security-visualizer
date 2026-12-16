import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuizPage } from './QuizPage';
import { generateSession } from '../lib/quizGen';
import {
  CHALLENGE_COMBO_BONUS,
  CHALLENGE_LIVES,
  CHALLENGE_TIME_MS,
  challengePoints,
  challengeRank,
  loadChallengeBest,
  saveChallengeBest,
} from '../lib/quizChallenge';

function wrap(entry = '/quiz?mode=challenge&seed=test-seed-42') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <QuizPage />
    </MemoryRouter>,
  );
}

function choiceFor(choiceId: string) {
  const button = screen
    .getAllByTestId('challenge-choice')
    .find((node) => node.getAttribute('data-choice-id') === choiceId);
  if (!button) throw new Error(`choice not found: ${choiceId}`);
  return button;
}

describe('quizChallenge: 得点とランク', () => {
  it('正解で基本点とコンボボーナス、スピードボーナスが付く', () => {
    expect(challengePoints(0, true, 5_000)).toEqual({
      points: 100 + 50,
      combo: 1,
      comboBonus: 0,
      speedBonus: 50,
    });
    expect(challengePoints(2, true, 20_000)).toEqual({
      points: 100 + CHALLENGE_COMBO_BONUS * 2,
      combo: 3,
      comboBonus: CHALLENGE_COMBO_BONUS * 2,
      speedBonus: 0,
    });
  });

  it('コンボボーナスは上限で止まる', () => {
    expect(challengePoints(9, true, 20_000).comboBonus).toBe(CHALLENGE_COMBO_BONUS * 5);
  });

  it('不正解は 0 点でコンボがリセットされる', () => {
    expect(challengePoints(4, false, 1_000)).toEqual({
      points: 0,
      combo: 0,
      comboBonus: 0,
      speedBonus: 0,
    });
  });

  it('ランクは正解数と残ライフで決まる', () => {
    expect(challengeRank(10, 10, CHALLENGE_LIVES)).toBe('S');
    expect(challengeRank(10, 10, CHALLENGE_LIVES - 1)).toBe('A');
    expect(challengeRank(9, 10, CHALLENGE_LIVES)).toBe('A');
    expect(challengeRank(7, 10, CHALLENGE_LIVES)).toBe('B');
    expect(challengeRank(5, 10, CHALLENGE_LIVES)).toBe('C');
    expect(challengeRank(3, 10, CHALLENGE_LIVES)).toBe('D');
  });

  it('自己ベストはスコアが高いときだけ更新する', () => {
    localStorage.clear();
    const first = saveChallengeBest({ score: 900, combo: 3, correct: 7, total: 10, at: 1 });
    expect(loadChallengeBest()?.score).toBe(900);
    saveChallengeBest({ score: 500, combo: 2, correct: 5, total: 10, at: 2 });
    expect(loadChallengeBest()?.score).toBe(900);
    const best = saveChallengeBest({ score: 1200, combo: 5, correct: 10, total: 10, at: 3 });
    expect(best.score).toBe(1200);
    expect(first.score).toBe(900);
  });
});

describe('QuizPage: チャレンジ', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('チャレンジタブから開始すると HUD と1問目が出る', async () => {
    const user = userEvent.setup();
    wrap();
    expect(screen.getByTestId('challenge-idle')).toBeInTheDocument();
    await user.click(screen.getByTestId('challenge-start'));
    expect(screen.getByTestId('challenge-game')).toBeInTheDocument();
    expect(screen.getAllByTestId('challenge-choice')).toHaveLength(4);
    expect(screen.getByTestId('challenge-lives').querySelectorAll('.is-full')).toHaveLength(3);
    expect(screen.getByTestId('challenge-score')).toHaveTextContent('0');
    expect(screen.getByTestId('challenge-combo')).toHaveTextContent('0');
  });

  it('正解で得点とコンボが増え、次へ進むと2問目になる', async () => {
    const user = userEvent.setup();
    wrap();
    await user.click(screen.getByTestId('challenge-start'));
    const session = generateSession('test-seed-42', undefined, 10);
    const first = session.questions[0];
    await user.click(choiceFor(first.correctId));
    expect(screen.getByTestId('challenge-verdict')).toHaveTextContent('正解');
    expect(screen.getByTestId('challenge-combo')).toHaveTextContent('1');
    expect(Number(screen.getByTestId('challenge-score').textContent)).toBeGreaterThanOrEqual(100);
    expect(screen.getByText(/解説/)).toBeInTheDocument();
    expect(screen.getByText(/根本的な対策/)).toBeInTheDocument();
    expect(screen.getByText(/残るリスク/)).toBeInTheDocument();
    await user.click(screen.getByTestId('challenge-next'));
    expect(screen.getByTestId('challenge-game')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-combo')).toHaveTextContent('1');
    expect(screen.getByText(session.questions[1].scenario.ja)).toBeInTheDocument();
  });

  it('不正解でライフが1つ減り、3回でゲームオーバーになる', async () => {
    const user = userEvent.setup();
    wrap();
    await user.click(screen.getByTestId('challenge-start'));
    const session = generateSession('test-seed-42', undefined, 10);
    for (let index = 0; index < 3; index += 1) {
      const question = session.questions[index];
      const wrong = question.choices.find((choice) => choice.id !== question.correctId)!;
      await user.click(choiceFor(wrong.id));
      expect(screen.getByTestId('challenge-verdict')).toHaveTextContent('不正解');
      expect(screen.getByTestId('challenge-lives').querySelectorAll('.is-full')).toHaveLength(
        2 - index,
      );
      await user.click(screen.getByTestId('challenge-next'));
    }
    expect(screen.getByTestId('challenge-result')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-result')).toHaveTextContent('ゲームオーバー');
  });

  it('全問正解でランク S になり、同じ問題で再挑戦できる', async () => {
    const user = userEvent.setup();
    wrap();
    await user.click(screen.getByTestId('challenge-start'));
    const session = generateSession('test-seed-42', undefined, 10);
    for (let index = 0; index < session.questions.length; index += 1) {
      await user.click(choiceFor(session.questions[index].correctId));
      expect(screen.getByTestId('challenge-verdict')).toHaveTextContent('正解');
      await user.click(screen.getByTestId('challenge-next'));
    }
    expect(screen.getByTestId('challenge-result')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-rank')).toHaveTextContent('S');
    expect(screen.getByTestId('challenge-final-score').textContent).toMatch(/^\d+$/);
    await user.click(screen.getByTestId('challenge-retry-same'));
    expect(screen.getByTestId('challenge-game')).toBeInTheDocument();
    expect(screen.getByText(session.questions[0].scenario.ja)).toBeInTheDocument();
    expect(screen.getByTestId('challenge-score')).toHaveTextContent('0');
  });

  it('時間切れは不正解扱いでライフが減る', () => {
    vi.useFakeTimers();
    wrap();
    fireEvent.click(screen.getByTestId('challenge-start'));
    act(() => {
      vi.advanceTimersByTime(CHALLENGE_TIME_MS + 1000);
    });
    expect(screen.getByTestId('challenge-verdict')).toHaveTextContent('時間切れ');
    expect(screen.getByTestId('challenge-lives').querySelectorAll('.is-full')).toHaveLength(2);
  });
});
