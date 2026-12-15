import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { AiReviewPage } from './AiReviewPage';

function renderPage(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/review/ai']}>
        <Routes>
          <Route path="/review/ai" element={<AiReviewPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('AiReviewPage（#87）', () => {
  it('見出し・入力・チェックリスト・残存リスク比較を表示する', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('AI・LLM システム向け設計レビュー');
    expect(screen.getByRole('heading', { name: /AI システムの条件/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /チェックリスト/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /残存リスクの比較/ })).toBeTruthy();
    expect(screen.getAllByText(/不明のまま残っている条件/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/正式なリスク評価や対応免除の代わりではありません/).length).toBeGreaterThan(0);
  });

  it('条件を変えるとチェック項目が増える', () => {
    renderPage('ja');
    const before = screen.getAllByRole('listitem').length;
    fireEvent.change(screen.getAllByLabelText('RAG（検索拡張生成）')[0], { target: { value: 'yes' } });
    fireEvent.change(screen.getAllByLabelText('MCP サーバー・ツール')[0], { target: { value: 'yes' } });
    expect(screen.getAllByText(/RAG とベクトルDBの信頼境界/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/MCP サーバー・ツールの信頼境界/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(before);
  });

  it('英語表示では英語の見出しと項目を表示する', () => {
    renderPage('en');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('AI and LLM design review and residual risk comparison');
    expect(screen.getByRole('heading', { name: /AI system conditions/ })).toBeTruthy();
    expect(screen.getAllByText(/Model hosting and trust boundary/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /OWASP GenAI Security Project/ }).length).toBeGreaterThan(0);
  });

  it('関連教材と出典へのリンクを持つ', () => {
    renderPage('ja');
    const lessonLinks = screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('/lessons/'));
    expect(lessonLinks.length).toBeGreaterThan(0);
    const sourceLinks = screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('https://'));
    expect(sourceLinks.length).toBeGreaterThan(0);
  });
});
