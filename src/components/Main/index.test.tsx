import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Main from './index';
import type { QuizSettings } from '../../types';

const setup = () => {
  const startQuiz = vi.fn<(settings: QuizSettings) => void>();
  render(<Main startQuiz={startQuiz} />);
  return {
    startQuiz,
    practice: () => fireEvent.click(screen.getByRole('radio', { name: /Exersare/ })),
    type: (label: string, value: string) =>
      fireEvent.change(screen.getByRole('spinbutton', { name: new RegExp(label) }), { target: { value } }),
    start: () => fireEvent.click(screen.getByRole('button', { name: 'Începe testul' }))
  };
};

describe('Main', () => {
  it('starts a mock exam by default: 40 different questions in 40 minutes', () => {
    const { startQuiz, start } = setup();
    expect(screen.getByText('Promovezi cu 28 de răspunsuri corecte din 40')).toBeInTheDocument();
    start();

    const { questions, seconds, linear } = startQuiz.mock.calls[0][0];
    expect(new Set(questions.map(q => q.id)).size).toBe(40);
    expect(seconds).toBe(2400);
    expect(linear).toBe(false);
  });

  it('gives practice tests a minute per question unless told otherwise', () => {
    const { startQuiz, practice, type, start } = setup();
    practice();
    type('Număr de întrebări', '3');
    expect(screen.getByText('Promovezi cu 3 răspunsuri corecte din 3')).toBeInTheDocument();
    start();
    expect(startQuiz.mock.calls[0][0].questions).toHaveLength(3);
    expect(startQuiz.mock.calls[0][0].seconds).toBe(180);

    type('Timp, în minute', '65');
    type('Număr de întrebări', '5');
    start();
    expect(startQuiz.mock.calls[1][0].questions).toHaveLength(5);
    expect(startQuiz.mock.calls[1][0].seconds).toBe(3900);
  });

  it('passes on the choice of not going back', () => {
    const { startQuiz, start } = setup();
    fireEvent.click(screen.getByRole('checkbox', { name: /Fără revenire/ }));
    start();
    expect(startQuiz.mock.calls[0][0].linear).toBe(true);
  });

  it.each(['', '0', '51', '2.5'])('does not start with "%s" questions, and says why', value => {
    const { startQuiz, practice, type, start } = setup();
    practice();
    type('Număr de întrebări', value);
    // Not while typing.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    start();

    expect(startQuiz).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Scrie un număr între 1 și 50');
    expect(screen.getByRole('spinbutton', { name: /Număr de întrebări/ })).toHaveFocus();
  });
});
