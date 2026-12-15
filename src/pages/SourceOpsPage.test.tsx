import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT } from '../lib/i18n';
import { SourceOpsPage } from './SourceOpsPage';
import { CVES } from '../data/cves';
import { REAL_INCIDENTS } from '../data/cases';
import { CORRECTION_LOG } from '../lib/sourceOps';

function renderPage(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/sources']}>
        <SourceOpsPage />
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('SourceOpsPage', () => {
  it('renders the Japanese update operations page', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { level: 1, name: '実在事故・CVE の更新運用' })).toBeInTheDocument();
    expect(screen.getByText('更新の概要')).toBeInTheDocument();
    expect(screen.getByText('事故・CVE の最終確認日')).toBeInTheDocument();
    expect(screen.getByText('編集待ち・続報待ち')).toBeInTheDocument();
    expect(screen.getByText('訂正履歴')).toBeInTheDocument();
    expect(screen.getByText('収集の流れ')).toBeInTheDocument();
    const rows = document.querySelectorAll('table.matrix tbody tr');
    expect(rows).toHaveLength(REAL_INCIDENTS.length + CVES.length);
    expect(screen.getByRole('link', { name: '実在事故のケースを見る' })).toHaveAttribute('href', '/cases');
    expect(screen.getByRole('link', { name: 'CVE の一覧を見る' })).toHaveAttribute('href', '/cves');
    expect(screen.getByRole('link', { name: 'RSS フィード（日本語）' })).toHaveAttribute('href', '/feed.xml');
    expect(screen.getByRole('link', { name: 'RSS フィード（英語）' })).toHaveAttribute('href', '/feed-en.xml');
    for (const entry of CORRECTION_LOG) {
      expect(screen.getByText(entry.title.ja)).toBeInTheDocument();
    }
  });

  it('links each incident and CVE row', () => {
    renderPage('ja');
    const first = REAL_INCIDENTS[0];
    const link = screen.getByRole('link', { name: first.organization });
    expect(link).toHaveAttribute('href', `/#/cases?case=${encodeURIComponent(first.id)}`);
    const cveLink = screen.getByRole('link', { name: new RegExp(CVES[0].id) });
    expect(cveLink).toHaveAttribute('href', '/#/cves');
  });

  it('renders English labels', () => {
    renderPage('en');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Update operations for real incidents and CVEs' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Update summary')).toBeInTheDocument();
    expect(screen.getByText('Correction log')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View real incident cases' })).toHaveAttribute('href', '/cases');
    expect(screen.getByRole('link', { name: 'View the CVE list' })).toHaveAttribute('href', '/cves');
  });
});
