import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Result from './index';

const setup = () => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const resetQuiz = vi.fn();
  render(
    <Result
      totalQuestions={1}
      correctAnswers={1}
      timeTaken={5000}
      questionsAndAnswers={[
        { question: 'What is a premium?', user_answer: 'a', correct_answer: 'a) first', point: 1 }
      ]}
      resetQuiz={resetQuiz}
    />
  );
  return resetQuiz;
};

describe('Result', () => {
  it('opens on the stats', () => {
    setup();
    expect(screen.getByText('Your Score: 100%')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('switches between the stats and the answers', () => {
    setup();
    fireEvent.click(screen.getByText('QNA'));
    expect(screen.getByRole('table')).toHaveTextContent('What is a premium?');
    expect(screen.queryByText('Your Score: 100%')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Stats'));
    expect(screen.getByText('Your Score: 100%')).toBeInTheDocument();
  });

  it('passes the reset action to the stats', () => {
    const resetQuiz = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Back to Home' }));
    expect(resetQuiz).toHaveBeenCalledTimes(1);
  });
});
