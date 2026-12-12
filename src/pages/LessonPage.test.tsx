import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { LessonPage } from './LessonPage';

function renderLesson(slug: string, lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[`/lessons/${slug}`]}>
        <Routes>
          <Route path="/lessons/:slug" element={<LessonPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('LessonPage', () => {
  it('英語表示では本文も英語になり、翻訳中の注記は出さない', () => {
    renderLesson('xss', 'en');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Cross-site scripting (XSS) — getting the output context wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/XSS is a vulnerability where user input is interpreted as code/)).toBeInTheDocument();
    expect(screen.getByText('Trigger conditions')).toBeInTheDocument();
    expect(screen.queryByText(/still in Japanese while translation is in progress/)).not.toBeInTheDocument();
  });

  it('全教材が英語本文を持つため、翻訳中の注記は出さない', () => {
    renderLesson('crypto-signature-hash', 'en');
    expect(
      screen.getByRole('heading', { level: 1, name: /Hashes and signatures/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/still in Japanese while translation is in progress/)).not.toBeInTheDocument();
  });

  it('教材のタイトルと概要を表示する', () => {
    const lesson = LESSONS[0]!;
    renderLesson(lesson.slug);
    expect(screen.getByRole('heading', { level: 1, name: lesson.title })).toBeInTheDocument();
    expect(screen.getByText(lesson.overview[0]!)).toBeInTheDocument();
  });

  it('7 つのセクション見出しを表示する', () => {
    renderLesson('xss');
    for (const label of ['概要', '発生条件と被害', '仕組みの図解', '対策前後の比較', 'コードで比べる', '限界と注意', '参考資料']) {
      expect(screen.getAllByRole('heading', { level: 2, name: new RegExp(label) }).length).toBeGreaterThan(0);
    }
  });

  it('目次から同じページ内を移動できる（ルートを壊さない）', () => {
    renderLesson('csrf');
    const toc = screen.getByRole('navigation', { name: /この教材の目次/ });
    const button = within(toc).getByRole('button', { name: /対策前後の比較/ });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('脆弱な例と修正例のコードを表示する', () => {
    renderLesson('sql-injection');
    expect(screen.getAllByText('脆弱な例').length).toBeGreaterThan(0);
    expect(screen.getAllByText('修正例').length).toBeGreaterThan(0);
  });

  it('前後の教材へのリンクを持つ', () => {
    renderLesson('csrf');
    const nav = screen.getByRole('navigation', { name: /前後の教材/ });
    expect(within(nav).getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('存在しない slug では案内を表示する', () => {
    renderLesson('does-not-exist');
    expect(screen.getByRole('heading', { level: 1, name: '教材が見つかりません' })).toBeInTheDocument();
  });
});
