import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { QuizPage } from './QuizPage';
import { clearHistory, loadHistory } from '../lib/quizHistory';
import { generateSession } from '../lib/quizGen';

function wrap() {
  return render(
    <MemoryRouter initialEntries={['/quiz']}>
      <QuizPage />
    </MemoryRouter>,
  );
}

async function startRandom(user: ReturnType<typeof userEvent.setup>, seed = 'test-seed-42') {
  await user.click(screen.getByTestId('quiz-mode-random'));
  const input = screen.getByLabelText('seed（任意）');
  await user.clear(input);
  await user.type(input, seed);
  await user.click(screen.getByTestId('quiz-start'));
}

describe('QuizPage: ランダム生成', () => {
  beforeEach(() => {
    clearHistory();
  });

  it('seed を指定して開始すると 10 問を出題する', async () => {
    const user = userEvent.setup();
    wrap();
    await startRandom(user);
    expect(screen.getAllByTestId('quiz-item')).toHaveLength(10);
    expect(screen.getByTestId('quiz-progress')).toHaveTextContent('0');
    expect(screen.getAllByText(generateSession('test-seed-42', undefined, 10).seed).length).toBeGreaterThan(0);
    expect(loadHistory()).toHaveLength(1);
  });

  it('同じ seed は同じ問題を出す', async () => {
    const user = userEvent.setup();
    const first = wrap();
    await startRandom(user);
    const firstText = screen.getAllByTestId('quiz-item')[0].textContent;
    first.unmount();
    wrap();
    await startRandom(user);
    expect(screen.getAllByTestId('quiz-item')[0].textContent).toBe(firstText);
  });

  it('全問回答後に採点し、履歴へ保存する', async () => {
    const user = userEvent.setup();
    wrap();
    await startRandom(user, 'graded-seed');
    const session = generateSession('graded-seed', undefined, 10);
    const items = screen.getAllByTestId('quiz-item');
    for (const [index, item] of items.entries()) {
      const radios = within(item).getAllByRole('radio');
      const correctIndex = session.questions[index].choices.findIndex(
        (choice) => choice.id === session.questions[index].correctId,
      );
      await user.click(radios[correctIndex]);
    }
    expect(screen.getByTestId('quiz-progress')).toHaveTextContent('10');
    await user.click(screen.getByTestId('quiz-finish'));
    expect(screen.getByTestId('quiz-result')).toHaveTextContent('10');
    const history = loadHistory();
    expect(history[0].correct).toBe(10);
    expect(history[0].completedAt).not.toBeNull();
  });

  it('履歴から復元すると回答済みの状態に戻る', async () => {
    const user = userEvent.setup();
    wrap();
    await startRandom(user, 'restore-seed');
    const items = screen.getAllByTestId('quiz-item');
    await user.click(within(items[0]).getAllByRole('radio')[0]);
    // タブを切り替えて戻すと、URL の seed から回答済みの状態が復元される
    await user.click(screen.getByTestId('quiz-mode-fixed'));
    await user.click(screen.getByTestId('quiz-mode-random'));
    expect(screen.getAllByTestId('quiz-item')).toHaveLength(10);
    const checked = screen.getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked);
    expect(checked).toHaveLength(1);
  });

  it('未回答のままでは採点できない', async () => {
    const user = userEvent.setup();
    wrap();
    await startRandom(user);
    expect(screen.getByTestId('quiz-finish')).toBeDisabled();
  });
});

