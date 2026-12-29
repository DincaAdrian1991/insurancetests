import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Loader from './index';

describe('Loader', () => {
  it('shows a loading message with a spinning icon', () => {
    const { container } = render(<Loader />);
    expect(screen.getByText('Just one second')).toBeInTheDocument();
    expect(screen.getByText('We are fetching that content for you.')).toBeInTheDocument();
    expect(container.querySelector('i.loading.icon')).toBeInTheDocument();
  });
});
