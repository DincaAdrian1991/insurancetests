import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from './index';
import { testQuestions, waitSeconds } from '../../testUtils';

vi.mock('../../utils/finalData', async () => ({
  default: (await import('../../testUtils')).testQuestions
}));

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

// Questions are shown in random order, so look up which one is on screen.
const answerCurrentQuestion = (correctly: boolean) => {
  const current = testQuestions.find(q => screen.queryByRole('heading', { name: new RegExp(q.question.replace('?', '\\?')) }))!;
  const position = current.options.findIndex(o => (o.id === current.answers[0].id) === correctly);
  fireEvent.click(screen.getAllByRole('radio')[position]);
};

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<App />);
  });

  it('opens on the start screen', () => {
    expect(screen.getByRole('button', { name: 'Începe testul' })).toBeInTheDocument();
  });

  it('goes from start to test to result and back, without waiting in between', () => {
    click('Începe testul');
    waitSeconds(3);
    answerCurrentQuestion(true);
    click('Următoarea');
    answerCurrentQuestion(false);
    fireEvent.click(screen.getAllByRole('button', { name: 'Încheie testul' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Încheie testul' }).at(-1)!);

    expect(screen.getByRole('heading', { name: 'Respins' })).toHaveFocus();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('3 s')).toBeInTheDocument();

    click('Test nou');
    expect(screen.getByRole('button', { name: 'Începe testul' })).toBeInTheDocument();
  });

  it('starts a new test from the questions that were missed', () => {
    click('Începe testul');
    answerCurrentQuestion(true);
    fireEvent.click(screen.getAllByRole('button', { name: 'Încheie testul' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Încheie testul' }).at(-1)!);

    click('Repetă întrebările ratate (1)');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Întrebarea 1 din 1');
    expect(screen.getByRole('timer')).toHaveTextContent('01:00');
  });
});
