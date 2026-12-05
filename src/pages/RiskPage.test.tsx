import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RiskPage } from './RiskPage';

function renderPage(entry = '/risk') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <RiskPage />
    </MemoryRouter>,
  );
}

async function choose(user: ReturnType<typeof userEvent.setup>, group: string, option: string) {
  const fieldset = screen.getByRole('group', { name: group });
  await user.click(within(fieldset).getByRole('radio', { name: option }));
}

describe('RiskPage', () => {
  it('初期状態は未回答として要追加調査を表示する', () => {
    renderPage();
    expect(screen.getByText(/要追加調査/)).toBeInTheDocument();
  });

  it('CSRF で高リスクの回答をすると優先的に修正になる', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('tab', { name: 'CSRF' }));

    await choose(user, '状態を変える操作がありますか', 'はい');
    await choose(user, 'Cookie で認証していますか', 'はい');
    await choose(user, 'CSRF トークンを検証していますか', 'いいえ');
    await choose(user, 'SameSite か Origin 検証の対策がありますか', 'いいえ');

    expect(screen.getByText(/優先的に修正 — 他サイトから状態変更を成立させられる構成です/)).toBeInTheDocument();
    expect(screen.getByText('危険', { selector: '.verdict__tag' })).toBeInTheDocument();
  });

  it('リセットで未回答に戻る', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('tab', { name: 'CSRF' }));
    await choose(user, '状態を変える操作がありますか', 'はい');
    await choose(user, 'Cookie で認証していますか', 'はい');
    await choose(user, 'CSRF トークンを検証していますか', 'いいえ');
    await choose(user, 'SameSite か Origin 検証の対策がありますか', 'いいえ');
    expect(screen.queryByText(/要追加調査/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'このテーマの回答をリセット' }));
    expect(screen.getByText(/要追加調査/)).toBeInTheDocument();
  });

  it('社内網でもリスクを下げない旨を前提に表示する', async () => {
    const user = userEvent.setup();
    renderPage();
    await choose(user, 'この機能の公開範囲', '社内網');
    expect(screen.getByText(/社内網は安全な場所とみなさず/)).toBeInTheDocument();
  });

  it('URL の topic からテーマを開く', () => {
    renderPage('/risk?topic=cors');
    expect(screen.getByRole('tab', { name: 'CORS' })).toHaveAttribute('aria-selected', 'true');
  });

  it('未知の topic は既定の Cookie に戻す', () => {
    renderPage('/risk?topic=unknown-topic');
    expect(screen.getByRole('tab', { name: 'Cookie' })).toHaveAttribute('aria-selected', 'true');
  });

  it('タブは矢印キーで移動できる', async () => {
    const user = userEvent.setup();
    renderPage();
    const csrf = screen.getByRole('tab', { name: 'CSRF' });
    csrf.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'CORS' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'CSRF' })).toHaveAttribute('aria-selected', 'true');
  });

  it('テーマごとに教材へのリンクを持つ', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('tab', { name: 'IDOR' }));
    expect(screen.getByRole('link', { name: /認証と認可（IDOR）/ })).toHaveAttribute(
      'href',
      '/lessons/session-idor',
    );
  });
});

