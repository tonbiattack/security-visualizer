import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { NewTabLink } from './NewTabLink';

afterEach(() => cleanup());

describe('NewTabLink', () => {
  it('opens internal links in a new tab without leaking the opener', () => {
    render(
      <MemoryRouter>
        <NewTabLink to="/lessons/xss">XSS</NewTabLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'XSS' });
    expect(link).toHaveAttribute('href', '/lessons/xss');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps query strings and hashes in the destination', () => {
    render(
      <MemoryRouter>
        <NewTabLink to="/cases?case=suntory-cloud-files">Case</NewTabLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Case' })).toHaveAttribute(
      'href',
      '/cases?case=suntory-cloud-files',
    );
  });
});
