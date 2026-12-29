import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Layout from './index';

describe('Layout', () => {
  it('shows the header above the page content', () => {
    render(<Layout><p>Page content</p></Layout>);

    const main = screen.getByRole('main');
    const title = screen.getByRole('heading', { name: 'QuizApp' });
    expect(within(main).getByText('Page content')).toBeInTheDocument();
    expect(main).not.toContainElement(title);
    expect(title.compareDocumentPosition(main)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
