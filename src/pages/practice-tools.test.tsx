import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ReviewPage } from './ReviewPage';
import { ComparePage } from './ComparePage';
import { BuilderPage } from './BuilderPage';
import { QuizPage } from './QuizPage';
import { QUIZ_QUESTIONS, scoreQuiz } from '../data/quiz';
import { reviewDesign } from '../lib/review';
import { compareDesign, SNAPSHOT_DEFAULT } from '../lib/compare';

function wrap(ui: React.ReactElement, entry = '/') {
  return render(<MemoryRouter initialEntries={[entry]}>{ui}</MemoryRouter>);
}

describe('ReviewPage', () => {
  it('構成の条件からチェックリストと限界を表示する', () => {
    wrap(<ReviewPage />, '/review');
    expect(screen.getByRole('heading', { level: 1, name: '設計レビューチェックリスト' })).toBeInTheDocument();
    expect(screen.getByText(/チェックリスト（\d+ 項目）/)).toBeInTheDocument();
    expect(screen.getAllByText(/正式な診断や対応免除の代わりではありません/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/教材:/).length).toBeGreaterThan(0);
  });

  it('不明の条件を安全とみなさず、件数を表示する', () => {
    wrap(<ReviewPage />, '/review');
    expect(screen.getByText(/不明のまま残っている条件/)).toBeInTheDocument();
  });

  it('公開範囲を狭めるとチェック項目が変わる', async () => {
    const user = userEvent.setup();
    wrap(<ReviewPage />, '/review');
    const before = screen.getByText(/チェックリスト（\d+ 項目）/).textContent;
    await user.selectOptions(screen.getByLabelText('誰から到達できるか'), 'local');
    const after = screen.getByText(/チェックリスト（\d+ 項目）/).textContent;
    expect(after).not.toBe(before);
    const report = reviewDesign({ ...SNAPSHOT_DEFAULT, exposure: 'local' } as never);
    expect(report.items.length).toBeGreaterThan(0);
  });
});

describe('ComparePage', () => {
  it('Before と After の変化を軸ごとに表示する', () => {
    wrap(<ComparePage />, '/compare');
    expect(screen.getByRole('heading', { level: 1, name: 'Before / After 残存リスク比較' })).toBeInTheDocument();
    expect(screen.getByText('根本原因の解消')).toBeInTheDocument();
    expect(screen.getAllByText(/検知のみ/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/正式なリスク評価や対応免除の代わりではありません/).length).toBeGreaterThan(0);
  });

  it('WAF だけでは根本解消にしない', () => {
    const result = compareDesign(SNAPSHOT_DEFAULT, { ...SNAPSHOT_DEFAULT, waf: 'yes', defenses: ['waf'] });
    const sqli = result.topics.find((topic) => topic.topicId === 'sql-injection');
    expect(sqli?.change).toBe('detection-only');
    expect(result.axes.rootCause).toHaveLength(0);
  });
});

describe('BuilderPage', () => {
  it('要素を追加すると確認点が増える', async () => {
    const user = userEvent.setup();
    wrap(<BuilderPage />, '/build');
    expect(screen.getByRole('heading', { level: 1, name: '構成図ビルダー' })).toBeInTheDocument();
    const before = screen.getByText(/確認したい点（\d+ 件）/).textContent;
    await user.click(screen.getByRole('button', { name: '外部サービス を追加' }));
    const after = screen.getByText(/確認したい点（\d+ 件）/).textContent;
    expect(after).not.toBe(before);
    expect(screen.getByText('外部サービス', { selector: '.flow__label' })).toBeInTheDocument();
  });

  it('最大 12 要素を超えて追加しない', async () => {
    const user = userEvent.setup();
    wrap(<BuilderPage />, '/build');
    const button = screen.getByRole('button', { name: 'ブラウザ を追加' });
    for (let index = 0; index < 12; index += 1) await user.click(button);
    expect(screen.getByText(/流れ（12 要素）/)).toBeInTheDocument();
  });
});

describe('QuizPage', () => {
  it('全問そろうまで採点できず、解説は採点後に出る', async () => {
    const user = userEvent.setup();
    wrap(<QuizPage />, '/quiz');
    expect(screen.getByRole('button', { name: 'すべて選ぶと採点できます' })).toBeDisabled();
    const firstQuestion = screen.getByText('社内ツールの検索画面で、入力が SQL に連結されている可能性がある。WAF は導入済み。まず何を確認するか。');
    expect(firstQuestion).toBeInTheDocument();
    expect(screen.queryByText(/解説（原因と検知を分ける）/)).not.toBeInTheDocument();
    const choices = screen.getAllByRole('radio');
    expect(choices.length).toBe(QUIZ_QUESTIONS.length * 4);
    await user.click(choices[1]);
    expect(screen.queryByText(/^解説（/)).not.toBeInTheDocument();
  });

  it('採点は正解数だけを返す', () => {
    const answers = QUIZ_QUESTIONS.map((question) => question.answer);
    expect(scoreQuiz(answers)).toEqual({ correct: QUIZ_QUESTIONS.length, total: QUIZ_QUESTIONS.length });
    expect(scoreQuiz([null, null])).toEqual({ correct: 0, total: QUIZ_QUESTIONS.length });
  });

  it('採点後に正解数と解説を表示する', async () => {
    const user = userEvent.setup();
    wrap(<QuizPage />, '/quiz');
    const radios = screen.getAllByRole('radio');
    expect(radios.length).toBe(QUIZ_QUESTIONS.length * 4);
    QUIZ_QUESTIONS.forEach((question, index) => {
      fireEvent.click(radios[index * 4 + question.answer]);
    });
    const grade = screen.getByRole('button', { name: '採点する' });
    await user.click(grade);
    expect(screen.getByRole('status')).toHaveTextContent(`${QUIZ_QUESTIONS.length} 問中 ${QUIZ_QUESTIONS.length} 問正解`);
    expect(screen.getAllByText(/^解説（/).length).toBe(QUIZ_QUESTIONS.length);
  });
});
