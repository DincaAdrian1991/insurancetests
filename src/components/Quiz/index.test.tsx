import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Quiz from './index';
import { testQuestions, waitSeconds } from '../../testUtils';

const setup = ({ seconds = 60, linear = false } = {}) => {
  const endQuiz = vi.fn();
  render(<Quiz questions={testQuestions} seconds={seconds} linear={linear} endQuiz={endQuiz} />);
  return endQuiz;
};
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const choose = (letter: 'A' | 'B') => fireEvent.click(screen.getAllByRole('radio')['AB'.indexOf(letter)]);
const heading = () => screen.getByRole('heading', { level: 1 });
const box = (name: string) => screen.getByRole('button', { name });
// The last question has a second button that does the same.
const openFinishDialog = () => fireEvent.click(screen.getAllByRole('button', { name: 'Încheie testul' })[0]);
const finish = () => {
  openFinishDialog();
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Încheie testul' }));
};

describe('Quiz', () => {
  beforeEach(() => void vi.useFakeTimers());

  it('shows the first question with its options, lettered once', () => {
    setup();
    expect(heading()).toHaveTextContent('Întrebarea 1 din 2: What is a premium?');
    expect(heading()).toHaveFocus();
    expect(screen.getAllByRole('radio').map(radio => radio.closest('label')!.textContent)).toEqual(['Afirst', 'Bsecond']);
  });

  it('allows skipping a question, coming back and changing the answer', () => {
    const endQuiz = setup();
    choose('B');
    click('Următoarea');
    expect(heading()).toHaveTextContent('What is a deductible?');

    click('Înapoi');
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
    choose('A');
    waitSeconds(4);
    finish();

    expect(endQuiz).toHaveBeenCalledTimes(1);
    expect(endQuiz).toHaveBeenCalledWith({
      answers: [
        { question: testQuestions[0], selected: 0, flagged: false },
        { question: testQuestions[1], selected: null, flagged: false }
      ],
      timeTaken: 4000,
      timedOut: false
    });
  });

  it('tracks every question on the answer sheet, which also opens them', () => {
    setup();
    expect(box('Întrebarea 1, fără răspuns')).toHaveAttribute('aria-current', 'step');
    choose('B');
    click('Marchează');
    expect(box('Întrebarea 1, răspuns B, marcată')).toBeInTheDocument();

    fireEvent.click(box('Întrebarea 2, nevăzută'));
    expect(heading()).toHaveTextContent('What is a deductible?');
    expect(box('Întrebarea 2, fără răspuns')).toHaveAttribute('aria-current', 'step');
  });

  it('moves around the answer sheet with the arrow keys, as a single Tab stop', () => {
    setup();
    const [first, second] = [box('Întrebarea 1, fără răspuns'), box('Întrebarea 2, nevăzută')];
    expect([first.tabIndex, second.tabIndex]).toEqual([0, -1]);
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'Home' });
    expect(first).toHaveFocus();
  });

  it('answers and marks from the keyboard, leaving browser shortcuts alone', () => {
    setup();
    fireEvent.keyDown(heading(), { key: 'b', ctrlKey: true });
    expect(screen.getAllByRole('radio')[1]).not.toBeChecked();

    fireEvent.keyDown(heading(), { key: 'b' });
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
    expect(screen.getAllByRole('radio')[1]).toHaveFocus();
    fireEvent.keyDown(heading(), { key: '1' });
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    fireEvent.keyDown(heading(), { key: 'm' });
    expect(screen.getByRole('button', { name: 'Marcată' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('points out blank and marked questions before ending', () => {
    const endQuiz = setup();
    choose('A');
    click('Marchează');
    click('Următoarea');
    openFinishDialog();

    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText(/Ai 1 întrebare fără răspuns, care nu aduce puncte/)).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Întrebarea 1' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(heading()).toHaveTextContent('What is a premium?');
    expect(endQuiz).not.toHaveBeenCalled();
  });

  it('only goes forward in linear mode, and needs an answer each time', () => {
    const endQuiz = setup({ linear: true });
    expect(screen.queryByRole('button', { name: 'Înapoi' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Marchează' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Întrebarea/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Următoarea' })).toBeDisabled();

    choose('A');
    click('Următoarea');
    choose('B');
    fireEvent.submit(heading().closest('form')!);
    expect(endQuiz).toHaveBeenCalledTimes(1);
    expect(endQuiz.mock.calls[0][0].answers.map((a: { selected: number }) => a.selected)).toEqual([0, 1]);
  });

  it('ends when time runs out and keeps the answer still on screen', () => {
    const endQuiz = setup({ seconds: 3 });
    choose('A');
    waitSeconds(10);

    expect(endQuiz).toHaveBeenCalledTimes(1);
    expect(endQuiz).toHaveBeenCalledWith(expect.objectContaining({ timeTaken: 3000, timedOut: true }));
    expect(endQuiz.mock.calls[0][0].answers[0].selected).toBe(0);
  });

  it('asks before leaving the page, but not after the test', () => {
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const { unmount } = render(<Quiz questions={testQuestions} seconds={60} linear={false} endQuiz={vi.fn()} />);
    expect(leave()).toBe(true);
    unmount();
    expect(leave()).toBe(false);
  });
});
