import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PredictionCheck } from './PredictionCheck';
import type { PredictionScenario } from './PredictionCheck';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';

afterEach(() => cleanup());

function renderCheck(scenarios: PredictionScenario[], resetKey = 0, lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
    </LangContext.Provider>,
  );
}

const SCENARIO: PredictionScenario = {
  id: 'one',
  question: 'Question text?',
  options: [
    { id: 'a', label: 'Option A' },
    { id: 'b', label: 'Option B' },
  ],
  correctId: 'b',
  explanation: 'Because B is right.',
  apply: () => undefined,
};

describe('PredictionCheck', () => {
  it('confirms the prediction button is disabled until an option is chosen', () => {
    renderCheck([SCENARIO]);
    const submit = screen.getByRole('button', { name: '予測を確認する' });
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByLabelText('Option B'));
    expect(submit).toBeEnabled();
  });

  it('shows the correct verdict and explanation for a matching answer', () => {
    renderCheck([SCENARIO]);
    fireEvent.click(screen.getByLabelText('Option B'));
    fireEvent.click(screen.getByRole('button', { name: '予測を確認する' }));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('予測どおり');
    expect(status).toHaveTextContent('Because B is right.');
  });

  it('shows an incorrect verdict when another option is chosen', () => {
    renderCheck([SCENARIO]);
    fireEvent.click(screen.getByLabelText('Option A'));
    fireEvent.click(screen.getByRole('button', { name: '予測を確認する' }));
    expect(screen.getByRole('status')).toHaveTextContent('予測と違う');
  });

  it('applies the scenario when the apply button is pressed', () => {
    const apply = vi.fn();
    renderCheck([{ ...SCENARIO, apply }]);
    fireEvent.click(screen.getByRole('button', { name: 'この条件をデモに設定' }));
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('resets selection, verdict and applied state when resetKey changes', () => {
    const apply = vi.fn();
    const { rerender } = renderCheck([{ ...SCENARIO, apply }]);
    fireEvent.click(screen.getByLabelText('Option B'));
    fireEvent.click(screen.getByRole('button', { name: '予測を確認する' }));
    expect(screen.getByRole('status')).toHaveTextContent('予測どおり');
    rerender(
      <LangContext.Provider value={{ lang: 'ja', text: SHELL_TEXT.ja, setLang: () => undefined }}>
        <PredictionCheck scenarios={[{ ...SCENARIO, apply }]} resetKey={1} />
      </LangContext.Provider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('まず、予測する結果を1つ選んでください。');
    expect(screen.getByRole('button', { name: '予測を確認する' })).toBeDisabled();
    expect(screen.getByLabelText('Option B')).not.toBeChecked();
  });

  it('moves between scenarios and keeps the ids stable between languages', () => {
    const second: PredictionScenario = { ...SCENARIO, id: 'two', question: 'Second question?' };
    renderCheck([SCENARIO, second], 0, 'en');
    expect(screen.getByText('Prediction 1 / 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next prediction' }));
    expect(screen.getByText('Second question?')).toBeInTheDocument();
    expect(screen.getByText('Prediction 2 / 2')).toBeInTheDocument();
  });
});