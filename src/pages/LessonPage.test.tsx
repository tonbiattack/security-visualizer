import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LESSONS } from '../data/lessons';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { resetProgressForTest, setStatus, statusOf } from '../lib/progress';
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
  it('教材を開くと自動で学習中になる', () => {
    resetProgressForTest();
    window.localStorage.clear();
    renderLesson('xss');
    expect(statusOf('xss')).toBe('learning');
    expect(screen.getByRole('button', { name: '学習中' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(window.localStorage.getItem('sv-progress') ?? '{}')).toMatchObject({ xss: 'learning' });
  });

  it('完了済みの教材を開いても完了のままにする', () => {
    resetProgressForTest();
    window.localStorage.clear();
    setStatus('csrf', 'done');
    renderLesson('csrf');
    expect(statusOf('csrf')).toBe('done');
    expect(screen.getByRole('button', { name: '完了' })).toHaveAttribute('aria-pressed', 'true');
  });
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

  it('← → キーで前後の教材へ移動する', async () => {
    const first = LESSONS[0]!;
    const second = LESSONS[1]!;
    renderLesson(first.slug);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: second.title })).toBeInTheDocument(),
    );
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: first.title })).toBeInTheDocument(),
    );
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

describe('追従タイトル', () => {
  it('本文の見出しが上部に隠れたときだけ題材名の追従バーを出す', () => {
    let bottom = 200;
    const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains('site-header')) {
        return { top: 0, bottom: 90, height: 90, left: 0, right: 1200, width: 1200, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
      }
      const heading = this.classList.contains('lesson__title') ? bottom : 200;
      return { top: heading - 40, bottom: heading, height: 40, left: 0, right: 400, width: 400, x: 0, y: heading - 40, toJSON: () => ({}) } as DOMRect;
    });
    try {
      renderLesson('xss');
      expect(document.querySelector('.lesson-sticky')).toBeNull();
      bottom = -20;
      fireEvent.scroll(window);
      const bar = document.querySelector('.lesson-sticky');
      expect(bar).not.toBeNull();
      expect(bar?.textContent).toContain('クロスサイトスクリプティング（XSS）');
      bottom = 200;
      fireEvent.scroll(window);
      expect(document.querySelector('.lesson-sticky')).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});

describe('入門ガイド（#82）', () => {
  it('入門教材では、ひとこと・用語・デモ前後の案内を出す', () => {
    renderLesson('xss');
    const guide = screen.getByRole('complementary', { name: '読み始める前に' });
    expect(within(guide).getByText(/入力した文字が、他の人のブラウザで/)).toBeInTheDocument();
    expect(within(guide).getByText('エスケープ（エンコード）')).toBeInTheDocument();
    expect(screen.getByText(/まず、同じ入力でも「どこに埋め込むか」で意味が変わる/)).toBeInTheDocument();
    expect(screen.getByText(/出力先ごとに結果を見比べ/)).toBeInTheDocument();
  });

  it('英語表示ではガイドも英語になる', () => {
    renderLesson('xss', 'en');
    const guide = screen.getByRole('complementary', { name: 'Before you start' });
    expect(within(guide).getByText(/Text you typed can run as an instruction/)).toBeInTheDocument();
    expect(screen.getByText(/Start by noticing that the same input/)).toBeInTheDocument();
  });

  it('標準教材には入門ガイドを出さない', () => {
    renderLesson('http-tls');
    expect(screen.queryByRole('complementary', { name: '読み始める前に' })).not.toBeInTheDocument();
  });
});

describe('関連する実在事故（#93）', () => {
  it('教材に関連する実在事故を表示し、企業名・日付・理由・一次資料・個別URLを出す', () => {
    renderLesson('defense-in-depth');
    const section = document.getElementById('incidents');
    expect(section).not.toBeNull();
    expect(
      within(section!).getByRole('heading', { level: 2, name: /関連する実在事故/ }),
    ).toBeInTheDocument();
    expect(
      within(section!).getByRole('heading', { level: 3, name: 'サントリーホールディングス株式会社' }),
    ).toBeInTheDocument();
    expect(within(section!).getAllByText('一般的な学習上の関連').length).toBeGreaterThan(0);
    expect(within(section!).getByText(/侵入経路や悪用された脆弱性は公表されていません/)).toBeInTheDocument();
    expect(within(section!).getAllByText('2026-11-02').length).toBeGreaterThan(0);
    expect(
      within(section!).getByRole('link', {
        name: 'サントリーホールディングス: 外部クラウドサービスへの不正アクセスによる個人情報漏えいに関するお詫び',
      }),
    ).toHaveAttribute('target', '_blank');
    expect(
      within(section!).getByRole('link', { name: '個別ケース: /cases?case=suntory-cloud-files' }),
    ).toHaveAttribute('href', '/cases?case=suntory-cloud-files');

    const toc = screen.getByRole('navigation', { name: /この教材の目次/ });
    expect(within(toc).getByRole('button', { name: /関連する実在事故/ })).toBeInTheDocument();
  });

  it('英語表示では関連事故も英語で表示する', () => {
    renderLesson('defense-in-depth', 'en');
    const section = document.getElementById('incidents');
    expect(section).not.toBeNull();
    expect(
      within(section!).getByRole('heading', { level: 2, name: /Related real incidents/ }),
    ).toBeInTheDocument();
    expect(
      within(section!).getByRole('heading', { level: 3, name: 'Suntory Holdings Limited' }),
    ).toBeInTheDocument();
    expect(within(section!).getAllByText('General learning link').length).toBeGreaterThan(0);
    expect(
      within(section!).getByText(/Unauthorised access to an external cloud service/),
    ).toBeInTheDocument();
    expect(
      within(section!).getByRole('link', {
        name: 'Incident page: /cases?case=suntory-cloud-files',
      }),
    ).toHaveAttribute('href', '/cases?case=suntory-cloud-files');
  });

  it('関連事故がない教材ではセクションも目次項目も出さない', () => {
    renderLesson('xss');
    expect(document.getElementById('incidents')).toBeNull();
    expect(
      screen.queryByRole('heading', { level: 2, name: /関連する実在事故/ }),
    ).not.toBeInTheDocument();
    const toc = screen.getByRole('navigation', { name: /この教材の目次/ });
    expect(within(toc).queryByRole('button', { name: /関連する実在事故/ })).not.toBeInTheDocument();
  });
});

describe('段階別の深掘り（#104）', () => {
  it('代表教材では深掘りセクションと入門・技術詳細・誤解・残存リスクを日英で表示する', () => {
    renderLesson('sql-injection');
    const section = document.getElementById('deepdive');
    expect(section).not.toBeNull();
    expect(
      within(section!).getByRole('heading', { level: 2, name: /深掘り: 仕組み・誤解・残存リスク/ }),
    ).toBeInTheDocument();
    expect(within(section!).getByText('入門: 何が起き、何をすればよいか')).toBeInTheDocument();
    expect(within(section!).getByText('技術詳細: 仕組みと限界')).toBeInTheDocument();
    expect(within(section!).getByText('よくある誤解と実際')).toBeInTheDocument();
    expect(within(section!).getByText('残存リスク')).toBeInTheDocument();
    expect(within(section!).getByRole('link', { name: 'SQL インジェクション' })).toHaveAttribute(
      'href',
      '/glossary#term-sql-injection-SQL インジェクション',
    );
    expect(within(section!).getByRole('link', { name: /コマンドインジェクション/ })).toHaveAttribute(
      'href',
      '/lessons/command-injection',
    );
    const toc = screen.getByRole('navigation', { name: /この教材の目次/ });
    expect(within(toc).getByRole('button', { name: /深掘り/ })).toBeInTheDocument();

    cleanup();
    renderLesson('sql-injection', 'en');
    const enSection = document.getElementById('deepdive');
    expect(enSection).not.toBeNull();
    expect(
      within(enSection!).getByRole('heading', {
        level: 2,
        name: /Deep dive: mechanisms, misconceptions and residual risk/,
      }),
    ).toBeInTheDocument();
    expect(within(enSection!).getByText(/Prerequisites/)).toBeInTheDocument();
    expect(within(enSection!).getByText('Common misconceptions and reality')).toBeInTheDocument();
  });

  it('深掘りを持たない教材ではセクションも目次項目も出さない', () => {
    renderLesson('jwt');
    expect(document.getElementById('deepdive')).toBeNull();
    const toc = screen.getByRole('navigation', { name: /この教材の目次/ });
    expect(within(toc).queryByRole('button', { name: /深掘り/ })).not.toBeInTheDocument();
  });

  it('資料の参照番号は深掘りの有無で 07/08/09 になる', () => {
    renderLesson('sql-injection');
    const refs = document.getElementById('references');
    expect(refs!.querySelector('.section-title__no')?.textContent).toBe('08');
    cleanup();
    renderLesson('jwt');
    const refsNoDive = document.getElementById('references');
    expect(refsNoDive!.querySelector('.section-title__no')?.textContent).toBe('07');
  });
});
