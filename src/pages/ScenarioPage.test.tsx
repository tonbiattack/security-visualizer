import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCENARIOS } from '../data/scenarios';
import { SCENARIO_STEP_IDS, buildScenarioSteps } from '../lib/scenarios';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { ScenarioPage } from './ScenarioPage';

const PROGRESS_KEY = 'sv-scenario-progress-v1';

function renderScenario(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/practice/scenarios']}>
        <Routes>
          <Route path="/practice/scenarios" element={<ScenarioPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('ScenarioPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('4 つのシナリオと構成・制約・ログ・指摘を表示し、未回答では採点できない', () => {
    renderScenario();
    expect(screen.getByRole('heading', { level: 1, name: '総合シナリオ演習' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-pressed')).length).toBe(SCENARIOS.length);
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByRole('heading', { level: 2, name: /構成と根拠/ })).toBeInTheDocument();
    const grade = screen.getByRole('button', { name: '採点する' });
    expect(grade).toBeDisabled();
    expect(screen.getByText('4 つの判断すべてに回答すると採点できます。')).toBeInTheDocument();
  });

  it('4 つの判断に答えると採点結果と正解の理由を表示し、進捗を保存する', () => {
    const scenario = SCENARIOS[0]!;
    renderScenario();
    const steps = buildScenarioSteps(scenario, 'ja');
    expect(steps.map((step) => step.id)).toEqual([...SCENARIO_STEP_IDS]);

    for (const step of steps) {
      const first = step.choices[0]!;
      const checkbox = screen.getByRole('checkbox', { name: first.label });
      fireEvent.click(checkbox);
    }

    const grade = screen.getByRole('button', { name: '採点する' });
    expect(grade).toBeEnabled();
    fireEvent.click(grade);

    expect(screen.getAllByRole('status').some((node) => /^正解 \d+ \/ 4$/.test(node.textContent ?? ''))).toBe(true);
    expect(screen.getByRole('heading', { level: 3, name: /採点結果と復習/ })).toBeInTheDocument();
    expect(screen.getAllByText(/正解の理由/).length).toBeGreaterThan(0);
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}');
    expect(saved[scenario.id]?.graded).toBe(true);
  });

  it('保存した回答を再表示し、回答を消すと未回答に戻る', () => {
    const scenario = SCENARIOS[0]!;
    const first = renderScenario();
    const steps = buildScenarioSteps(scenario, 'ja');
    for (const step of steps) {
      fireEvent.click(screen.getByRole('checkbox', { name: step.choices[0]!.label }));
    }
    first.unmount();

    renderScenario();
    expect(screen.getByText(/前回の回答が残っています/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '回答を消す' }));
    expect(screen.queryByText(/前回の回答が残っています/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '採点する' })).toBeDisabled();
  });

  it('英語表示で UI 文言と言語切替に対応する', () => {
    renderScenario('en');
    expect(screen.getByRole('heading', { level: 1, name: 'Scenario exercises' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Grade' })).toBeDisabled();
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThanOrEqual(4);
  });
});

