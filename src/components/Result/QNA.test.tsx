import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import QNA from './QNA';

describe('QNA', () => {
  beforeEach(() => void vi.spyOn(console, 'log').mockImplementation(() => {}));

  it('lists every question with the given answer, right answer and points', () => {
    render(
      <QNA
        questionsAndAnswers={[
          { question: 'What is a premium?', user_answer: 'a', correct_answer: 'a) first', point: 1 },
          { question: 'What is a deductible?', user_answer: 'a', correct_answer: 'b) second', point: 0 }
        ]}
      />
    );

    const [header, ...rows] = screen.getAllByRole('row').map(row =>
      [...within(row).queryAllByRole('columnheader'), ...within(row).queryAllByRole('cell')].map(c => c.textContent)
    );
    expect(header).toEqual(['No.', 'Questions', 'Your Answers', 'Correct Answers', 'Points']);
    expect(rows).toEqual([
      ['1', 'What is a premium?', 'a', 'a) first', '1'],
      ['2', 'What is a deductible?', 'a', 'b) second', '0']
    ]);
  });

  it('shows only the header when nothing was answered', () => {
    render(<QNA questionsAndAnswers={[]} />);
    expect(screen.getAllByRole('row')).toHaveLength(1);
  });
});
