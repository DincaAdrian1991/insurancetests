import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Quiz from './index';
import { testQuestions, waitSeconds } from '../../testUtils';

const next = () => screen.getByRole('button', { name: 'Next' });
const setup = (countdownTime = 60) => {
  const endQuiz = vi.fn();
  render(<Quiz data={testQuestions} countdownTime={countdownTime} endQuiz={endQuiz} />);
  return endQuiz;
};

describe('Quiz', () => {
  beforeEach(() => void vi.useFakeTimers());

  it('shows the first question with its options', () => {
    setup();
    expect(screen.getByText('Question No.1 of 2')).toBeInTheDocument();
    expect(screen.getByText('Q. What is a premium?')).toBeInTheDocument();
    expect(screen.getByText('a) first')).toBeInTheDocument();
    expect(screen.getByText('b) second')).toBeInTheDocument();
  });

  it('needs an answer before moving on, for every question', () => {
    setup();
    expect(next()).toBeDisabled();

    fireEvent.click(screen.getByText('a) first'));
    expect(screen.getByText('a) first')).toHaveClass('active');
    expect(next()).toBeEnabled();

    fireEvent.click(next());
    expect(screen.getByText('Question No.2 of 2')).toBeInTheDocument();
    expect(next()).toBeDisabled();
  });

  it('reports the score, time and answers after the last question', () => {
    const endQuiz = setup();
    waitSeconds(4);
    fireEvent.click(screen.getByText('a) first'));
    fireEvent.click(next());
    expect(endQuiz).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('a) first'));
    fireEvent.click(next());

    expect(endQuiz).toHaveBeenCalledTimes(1);
    expect(endQuiz).toHaveBeenCalledWith({
      totalQuestions: 2,
      correctAnswers: 1,
      timeTaken: 4000,
      questionsAndAnswers: [
        { question: 'What is a premium?', user_answer: 'a', correct_answer: 'a) first', point: 1 },
        { question: 'What is a deductible?', user_answer: 'a', correct_answer: 'b) second', point: 0 }
      ]
    });
  });

  it('reports no time taken when finished before the first second', () => {
    const endQuiz = setup();
    fireEvent.click(screen.getByText('a) first'));
    fireEvent.click(next());
    fireEvent.click(screen.getByText('b) second'));
    fireEvent.click(next());

    expect(endQuiz).toHaveBeenCalledWith(expect.objectContaining({ correctAnswers: 2, timeTaken: 0 }));
  });

  it('ends with the answers given so far when time runs out', () => {
    const endQuiz = setup(3);
    fireEvent.click(screen.getByText('a) first'));
    fireEvent.click(next());
    waitSeconds(10);

    expect(endQuiz).toHaveBeenCalledTimes(1);
    expect(endQuiz).toHaveBeenCalledWith(
      expect.objectContaining({ totalQuestions: 2, correctAnswers: 1, timeTaken: 3000 })
    );
    expect(endQuiz.mock.calls[0][0].questionsAndAnswers).toHaveLength(1);
  });
});
