import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from './index';
import { testQuestions, waitSeconds } from '../../testUtils';

vi.mock('../../utils/finalData', async () => ({
  default: (await import('../../testUtils')).testQuestions
}));

// Questions are shown in random order, so look up which one is on screen.
const answerCurrentQuestion = (correctly: boolean) => {
  const current = testQuestions.find(q => screen.queryByText(`Q. ${q.question}`))!;
  const option = current.options.find(o => (o.id === current.answers[0].id) === correctly)!;
  fireEvent.click(screen.getByText(option.text));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
};

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    render(<App />);
  });

  it('opens on the home screen', () => {
    expect(screen.getByRole('button', { name: 'Play Now' })).toBeInTheDocument();
    expect(screen.queryByText('Just one second')).not.toBeInTheDocument();
  });

  it('goes from home to quiz to result and back home', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Play Now' }));
    expect(screen.getByText('Just one second')).toBeInTheDocument();

    waitSeconds(1);
    expect(screen.queryByText('Just one second')).not.toBeInTheDocument();
    expect(screen.getByText('Question No.1 of 2')).toBeInTheDocument();

    waitSeconds(3);
    answerCurrentQuestion(true);
    answerCurrentQuestion(false);
    expect(screen.getByText('Just one second')).toBeInTheDocument();

    waitSeconds(2);
    expect(screen.getByText('Your Score: 50%')).toBeInTheDocument();
    expect(screen.getByText('Time Taken: 0h 0m 3s')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Back to Home' }));
    waitSeconds(1);
    expect(screen.getByRole('button', { name: 'Play Now' })).toBeInTheDocument();
  });

  it('shows the result when the quiz is finished in under a second', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Play Now' }));
    waitSeconds(1);
    answerCurrentQuestion(true);
    answerCurrentQuestion(true);
    waitSeconds(2);

    expect(screen.getByText('Your Score: 100%')).toBeInTheDocument();
    expect(screen.getByText('Time Taken: 0h 0m 0s')).toBeInTheDocument();
  });
});
