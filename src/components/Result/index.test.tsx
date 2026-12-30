import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Result from './index';
import { testQuestions } from '../../testUtils';

const setup = (selected: (number | null)[]) => {
  const startQuiz = vi.fn();
  const goHome = vi.fn();
  render(
    <Result
      answers={selected.map((choice, i) => ({ question: testQuestions[i], selected: choice, flagged: false }))}
      timeTaken={5000}
      timedOut={false}
      startQuiz={startQuiz}
      goHome={goHome}
    />
  );
  return { startQuiz, goHome };
};

describe('Result', () => {
  beforeEach(() => void vi.useFakeTimers());

  it('opens on the mistakes and jumps to any question from the sheet', () => {
    setup([0, 0]);
    expect(screen.getByRole('heading', { name: 'What is a deductible?' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'What is a premium?' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Întrebarea 1, corect, răspuns A' }));
    act(() => void vi.runAllTimers());
    expect(screen.getByRole('heading', { name: 'What is a premium?' }).closest('li')).toHaveFocus();
  });

  it('repeats wrong and blank questions, a minute each', () => {
    const { startQuiz } = setup([1, null]);
    fireEvent.click(screen.getByRole('button', { name: 'Repetă întrebările ratate (2)' }));
    expect(startQuiz).toHaveBeenCalledWith({ questions: testQuestions, seconds: 120, linear: false });
  });

  it('shows everything and has nothing to repeat after a perfect test', () => {
    const { goHome } = setup([0, 1]);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Repetă/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Test nou' }));
    expect(goHome).toHaveBeenCalledTimes(1);
  });
});
