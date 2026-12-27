import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TopBar from './TopBar.tsx';

describe('TopBar', () => {
  it('shows its items in a bar hidden when printing', () => {
    render(
      <TopBar id="top">
        <button>One</button>
        <button>Two</button>
      </TopBar>,
    );
    const bar = screen.getByRole('button', { name: 'One' }).parentElement!;
    expect(bar).toHaveClass('no-print');
    expect(bar).toHaveAttribute('id', 'top');
    expect([...bar.children].map((c) => c.textContent)).toEqual(['One', 'Two']);
  });
});
