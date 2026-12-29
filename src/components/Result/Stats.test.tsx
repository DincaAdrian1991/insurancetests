import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Stats from './Stats';

const setup = (totalQuestions: number, correctAnswers: number, timeTaken = 0) => {
  const resetQuiz = vi.fn();
  render(
    <Stats
      totalQuestions={totalQuestions}
      correctAnswers={correctAnswers}
      timeTaken={timeTaken}
      resetQuiz={resetQuiz}
    />
  );
  return resetQuiz;
};

describe('Stats', () => {
  it('shows the totals, score and time taken', () => {
    setup(3, 2, 3725000);
    expect(screen.getByText('Total Questions: 3')).toBeInTheDocument();
    expect(screen.getByText('Correct Answers: 2')).toBeInTheDocument();
    expect(screen.getByText('Your Score: 66.67%')).toBeInTheDocument();
    expect(screen.getByText('Time Taken: 1h 2m 5s')).toBeInTheDocument();
  });

  it.each([
    [100, 'A+'], [97, 'A+'], [96, 'A'], [93, 'A'], [92, 'A-'], [90, 'A-'],
    [89, 'B+'], [87, 'B+'], [86, 'B'], [83, 'B'], [82, 'B-'], [80, 'B-'],
    [79, 'C+'], [77, 'C+'], [76, 'C'], [73, 'C'], [72, 'C-'], [70, 'C-'],
    [69, 'D+'], [67, 'D+'], [66, 'D'], [63, 'D'], [62, 'D-'], [60, 'D-']
  ])('passes %i%% with grade %s', (correct, grade) => {
    setup(100, correct);
    expect(screen.getByText('Congratulations, YOU PASSED!')).toBeInTheDocument();
    expect(screen.getByText(`Grade: ${grade}`)).toBeInTheDocument();
  });

  it.each([[59], [0]])('fails %i%% with grade F', correct => {
    setup(100, correct);
    expect(screen.getByText('Sorry, YOU FAILED!')).toBeInTheDocument();
    expect(screen.getByText('Grade: F')).toBeInTheDocument();
  });

  it('goes back home on request', () => {
    const resetQuiz = setup(1, 1);
    fireEvent.click(screen.getByRole('button', { name: 'Back to Home' }));
    expect(resetQuiz).toHaveBeenCalledTimes(1);
  });
});
