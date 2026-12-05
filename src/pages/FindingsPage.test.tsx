import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { FindingsPage } from './FindingsPage';
import { FINDINGS } from '../data/findings';

function renderPage(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <FindingsPage />
    </MemoryRouter>,
  );
}

describe('FindingsPage', () => {
  it('初期状態ではすべての指摘を表示する', () => {
    renderPage();
    expect(screen.getByRole('status')).toHaveTextContent(`${FINDINGS.length} 件`);
  });

  it('URL の q から検索語を復元する', () => {
    renderPage('/findings?q=CWE-79');
    expect(screen.getByRole('status')).toHaveTextContent('1 件');
    expect(screen.getByRole('link', { name: /原因と対策を確認する/ })).toHaveAttribute(
      'href',
      '/lessons/xss',
    );
  });

  it('CWE 番号で絞り込み、教材へ遷移できる', async () => {
    const user = userEvent.setup();
    renderPage();
    const search = screen.getByRole('searchbox', { name: /指摘名・別名・CWE/ });
    await user.type(search, 'CWE-79');

    expect(screen.getByRole('status')).toHaveTextContent('1 件');
    expect(screen.getByText('クロスサイトスクリプティング（XSS）')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /原因と対策を確認する/ });
    expect(link).toHaveAttribute('href', '/lessons/xss');
  });

  it('検索例のチップで検索できる', async () => {
    const user = userEvent.setup();
    renderPage();
    const examples = screen.getByRole('group', { name: '検索例' });
    await user.click(within(examples).getByRole('button', { name: 'IDOR' }));
    expect(screen.getByRole('status')).toHaveTextContent('1 件');
    expect(screen.getByRole('link', { name: /原因と対策を確認する/ })).toHaveAttribute(
      'href',
      '/lessons/session-idor',
    );
  });

  it('リスク判定への導線を表示する', () => {
    renderPage('/findings?q=CWE-614');
    expect(screen.getByRole('link', { name: /リスク判定で確認する/ })).toHaveAttribute(
      'href',
      '/risk?topic=cookie-flags',
    );
  });

  it('該当が無ければ空の状態と導線を出す', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByRole('searchbox', { name: /指摘名・別名・CWE/ }), 'zzz-not-found');
    expect(screen.getByText('該当する指摘が見つかりません。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '教材一覧へ' })).toHaveAttribute('href', '/');
  });
});

