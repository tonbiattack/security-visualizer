import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { HomePage } from './HomePage';

function renderHome(entry = '/') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <HomePage />
    </MemoryRouter>,
  );
}

function lessonLinks() {
  return screen.getAllByRole('link', { name: /教材を開く/ });
}

describe('HomePage', () => {
  it('英語表示では英語の見出しと教材タイトルになる', () => {
    render(
      <LangContext.Provider value={{ lang: 'en', text: SHELL_TEXT.en, setLang: () => undefined }}>
        <MemoryRouter initialEntries={['/']}>
          <HomePage />
        </MemoryRouter>
      </LangContext.Provider>,
    );
    expect(screen.getByRole('heading', { name: 'Explore lessons' })).toBeInTheDocument();
    expect(screen.getByText('HTTP and HTTPS — encrypting the wire')).toBeInTheDocument();
    expect(screen.getByText('26 lessons')).toBeInTheDocument();
  });

  it('26 本の教材カードを表示する', () => {
    renderHome();
    expect(lessonLinks()).toHaveLength(26);
    expect(screen.getByText('26 件')).toBeInTheDocument();
  });

  it('カテゴリで絞り込める', () => {
    renderHome('/?category=auth');
    expect(lessonLinks()).toHaveLength(4);
    expect(screen.getByText('4 件')).toBeInTheDocument();
  });

  it('検索語で絞り込める', () => {
    renderHome('/?q=PKCE');
    expect(lessonLinks()).toHaveLength(1);
    expect(screen.getByText(/OAuth 2.0 と PKCE/, { selector: '.index__title' })).toBeInTheDocument();
  });

  it('該当が無ければ空の状態を表示する', () => {
    renderHome('/?q=zzzz-not-found');
    expect(screen.queryAllByRole('link', { name: /教材を開く/ })).toHaveLength(0);
    expect(screen.getByText('該当する教材がありません。')).toBeInTheDocument();
  });

  it('検索欄への入力で結果が変わる', async () => {
    const user = userEvent.setup();
    renderHome();
    const search = screen.getByRole('searchbox', { name: /キーワード検索/ });
    await user.type(search, 'SSRF');
    // 入力は即時、URL への同期はデバウンスされる（高速入力での文字落ち対策）。
    await waitFor(() => expect(lessonLinks()).toHaveLength(1));
    expect(search).toHaveValue('SSRF');
  });

  it('カテゴリのチップで絞り込める', async () => {
    const user = userEvent.setup();
    renderHome();
    const chips = screen.getByRole('group', { name: /カテゴリ/ });
    await user.click(within(chips).getByRole('button', { name: /^暗号$/ }));
    expect(lessonLinks()).toHaveLength(2);
  });

  it('/ キーで検索欄にフォーカスする', async () => {
    const user = userEvent.setup();
    renderHome();
    await user.keyboard('/');
    expect(screen.getByRole('searchbox', { name: /キーワード検索/ })).toHaveFocus();
  });

  it('GitHub へのリンクは新しいタブで開き、noopener を付ける', () => {
    render(<App />);
    const github = screen.getAllByRole('link', { name: /GitHub/ })[0];
    expect(github).toHaveAttribute('target', '_blank');
    expect(github.getAttribute('rel')).toContain('noopener');
  });
});



  it('難易度で絞り込める（入門だけ）', () => {
    renderHome('/?level=intro');
    const links = lessonLinks();
    expect(links.length).toBeGreaterThanOrEqual(6);
    expect(links.length).toBeLessThan(26);
    for (const link of links) {
      expect(within(link).getByText('入門')).toBeInTheDocument();
    }
  });

  it('難易度の絞り込みはカテゴリと組み合わせられる', () => {
    renderHome('/?category=appsec&level=intro');
    const links = lessonLinks();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(within(link).getByText('入門')).toBeInTheDocument();
    }
  });
