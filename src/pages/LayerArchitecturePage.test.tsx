import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT } from '../lib/i18n';
import { LayerArchitecturePage } from './LayerArchitecturePage';
import { getArchitecture } from '../data/layers';
import { architectureQuestions } from '../lib/layers';

function renderPage(lang: 'ja' | 'en' = 'ja', entry = '/practice/layers') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[entry]}>
        <LayerArchitecturePage />
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

function correctAnswersFor(architectureId: string): Record<string, string> {
  const architecture = getArchitecture(architectureId)!;
  const answers: Record<string, string> = {};
  for (const question of architectureQuestions(architecture).questions) {
    answers[question.id] = question.choices.find((choice) => choice.correct)!.id;
  }
  return answers;
}

beforeEach(() => {
  localStorage.clear();
});

describe('LayerArchitecturePage', () => {
  it('renders the Japanese page with the default web / API architecture', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'レイヤー別セキュリティ構成' })).toBeInTheDocument();
    expect(screen.getByText('2026-12-17')).toBeInTheDocument();
    expect(screen.getByText('構成 3・層 7・判断問題 12')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Web / API の多層構成' })).toBeInTheDocument();
    expect(screen.getByText(/架空の EC API です/)).toBeInTheDocument();
    expect(screen.getAllByText('担当すること').length).toBeGreaterThan(0);
    expect(screen.getAllByText('信頼境界での位置づけ').length).toBeGreaterThan(0);
    expect(screen.getAllByText('この層だけでは足りない理由').length).toBeGreaterThan(0);
    expect(screen.getAllByText('根本対策').length).toBeGreaterThan(0);
    expect(screen.getAllByText('緩和策（原因は残る）').length).toBeGreaterThan(0);
    expect(screen.getByText(/参考資料/).textContent).toBeTruthy();
    expect(screen.getByRole('link', { name: '教材一覧' })).toHaveAttribute('href', '/');
    expect(screen.getAllByRole('link', { name: /SQL インジェクション/ }).some((link) => link.getAttribute('href') === '/lessons/sql-injection')).toBe(true);
  });

  it('switches architectures through the segmented control', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('radio', { name: 'AI' }));
    expect(screen.getByRole('heading', { level: 3, name: 'AI エージェントの構成' })).toBeInTheDocument();
    expect(screen.getByText(/架空の社内アシスタントです/)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'クラウド' }));
    expect(screen.getByRole('heading', { level: 3, name: 'クラウドのマルチアカウント構成' })).toBeInTheDocument();
  });

  it('reads the architecture from the query string', () => {
    renderPage('ja', '/practice/layers?arch=ai');
    expect(screen.getByRole('heading', { level: 3, name: 'AI エージェントの構成' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'AI' })).toBeChecked();
  });

  it('grades saved answers and explains the correct choice', async () => {
    const user = userEvent.setup();
    const answers = correctAnswersFor('web-api');
    localStorage.setItem('sv-layer-quiz-v1', JSON.stringify(answers));
    renderPage();
    expect(screen.getByText(`回答済み ${Object.keys(answers).length} / ${Object.keys(answers).length}`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '採点する' }));
    expect(screen.getByText(`正解 ${Object.keys(answers).length} / ${Object.keys(answers).length}`)).toBeInTheDocument();
    expect(screen.getAllByText(/正解の理由/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/正解の選択肢/).length).toBeGreaterThan(0);
  });

  it('marks a wrong answer and offers clearing the answers', async () => {
    const user = userEvent.setup();
    const architecture = getArchitecture('cloud')!;
    const questions = architectureQuestions(architecture).questions;
    const wrongAnswers: Record<string, string> = {};
    for (const question of questions) {
      wrongAnswers[question.id] = question.choices.find((choice) => !choice.correct)!.id;
    }
    localStorage.setItem('sv-layer-quiz-v1', JSON.stringify(wrongAnswers));
    renderPage('ja', '/practice/layers?arch=cloud');
    await user.click(screen.getByRole('button', { name: '採点する' }));
    expect(screen.getByText(`正解 0 / ${questions.length}`)).toBeInTheDocument();
    expect(screen.getAllByText('不正解').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: '回答を消す' }));
    expect(screen.getByText('回答を消しました。')).toBeInTheDocument();
    expect(screen.getByText(`回答済み 0 / ${questions.length}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '採点する' })).toBeDisabled();
  });

  it('disables grading until every question is answered', () => {
    renderPage();
    expect(screen.getByRole('button', { name: '採点する' })).toBeDisabled();
    expect(screen.getByText('回答済み 0 / 12')).toBeInTheDocument();
  });

  it('renders English labels, layer titles and questions', () => {
    renderPage('en');
    expect(screen.getByRole('heading', { level: 1, name: 'Layered security architecture' })).toBeInTheDocument();
    expect(screen.getByText(/fictional learning model/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Layered web and API system' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Choose the root-cause fix/ })).toBeDefined();
    expect(screen.getAllByText('Root-cause fix').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mitigation (cause remains)').length).toBeGreaterThan(0);
    expect(screen.getByRole('radio', { name: 'Web / API' })).toBeChecked();
  });
});
