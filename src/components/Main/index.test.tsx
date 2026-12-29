import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Main from './index';
import type { Question } from '../../types';

const setup = () => {
  const startQuiz = vi.fn<(questions: Question[], countdownTime: number) => void>();
  const { container } = render(<Main startQuiz={startQuiz} />);
  const choose = (dropdown: string, text: string) => {
    const element = container.querySelector<HTMLElement>(`[name="${dropdown}"]`)!;
    fireEvent.click(element);
    fireEvent.click(within(element).getByRole('option', { name: text }));
  };
  return { startQuiz, choose, play: screen.getByRole('button', { name: 'Play Now' }) };
};

describe('Main', () => {
  it('starts with 10 different questions and 2 minutes by default', () => {
    const { startQuiz, play } = setup();
    fireEvent.click(play);

    expect(startQuiz).toHaveBeenCalledTimes(1);
    const [questions, time] = startQuiz.mock.calls[0];
    expect(new Set(questions.map(q => q.id)).size).toBe(10);
    expect(time).toBe(120);
  });

  it('uses the chosen number of questions and adds up the chosen time', () => {
    const { startQuiz, choose, play } = setup();
    choose('numOfQ', '3');
    choose('hours', '1');
    choose('minutes', '5');
    choose('seconds', '30');
    fireEvent.click(play);

    const [questions, time] = startQuiz.mock.calls[0];
    expect(questions).toHaveLength(3);
    expect(time).toBe(3600 + 300 + 30);
  });

  it('cannot start without any time on the clock', () => {
    const { startQuiz, choose, play } = setup();
    choose('minutes', '0');
    expect(play).toBeDisabled();

    fireEvent.click(play);
    expect(startQuiz).not.toHaveBeenCalled();
  });
});
