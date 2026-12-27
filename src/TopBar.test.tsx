import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TopBar from './TopBar.tsx';

describe('TopBar', () => {
  it('shows its items in a header, hidden when printing', () => {
    render(
      <TopBar id="top">
        <button>One</button>
        <button>Two</button>
      </TopBar>,
    );
    const bar = screen.getByRole('button', { name: 'One' }).closest('header')!;
    expect(bar).toHaveAttribute('id', 'top');
    expect(bar).toHaveTextContent(/^OneTwo$/);
    expect(screen.getByRole('button', { name: 'One' }).closest('.no-print')).toContainElement(
      screen.getByRole('button', { name: 'Two' }),
    );
  });

  it('puts the start content on the left, printed (a page title), before the items', () => {
    render(
      <TopBar start={<h1>Title</h1>}>
        <button>One</button>
      </TopBar>,
    );
    const title = screen.getByRole('heading', { name: 'Title' });
    const right = screen.getByRole('button', { name: 'One' });
    expect(title.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(title.closest('header')).toBe(right.closest('header'));
    expect(title.closest('.no-print')).toBeNull();
  });
});
