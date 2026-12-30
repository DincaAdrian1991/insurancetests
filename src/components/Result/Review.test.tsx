import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Review from './Review';
import { testQuestions } from '../../testUtils';

const answers = [
  { question: testQuestions[0], selected: 0, flagged: false },
  { question: testQuestions[1], selected: 0, flagged: false },
  { question: testQuestions[1], selected: null, flagged: false }
];
const items = () => screen.getAllByRole('heading', { level: 3 }).map(h => h.closest('li')!);

describe('Review', () => {
  it('shows every option, with the given and the right answer pointed out', () => {
    render(<Review answers={answers} filter="all" onFilter={vi.fn()} />);
    const options = items().map(item => within(item).getAllByRole('listitem').map(option => option.textContent));
    expect(options).toEqual([
      ['AfirstRăspunsul tău, Răspuns corect', 'Bsecond'],
      ['AfirstRăspunsul tău', 'BsecondRăspuns corect'],
      ['Afirst', 'BsecondRăspuns corect']
    ]);
    expect(items().map(item => item.querySelector('.tag')!.textContent)).toEqual(['Corect', 'Greșit', 'Fără răspuns']);
  });

  it('filters by outcome and keeps the question numbers', () => {
    const onFilter = vi.fn();
    render(<Review answers={answers} filter="wrong" onFilter={onFilter} />);
    expect(items()).toHaveLength(1);
    expect(screen.getByText('Întrebarea 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Greșite (1)' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Toate (3)' }));
    expect(onFilter).toHaveBeenCalledWith('all');
  });
});
