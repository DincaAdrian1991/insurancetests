import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Stats from './Stats';
import { testQuestions } from '../../testUtils';

const setup = ({ total, right, blank = 0, timeTaken = 0, timedOut = false }: {
  total: number; right: number; blank?: number; timeTaken?: number; timedOut?: boolean;
}) =>
  render(
    <Stats
      answers={Array.from({ length: total }, (_, i) => ({
        question: testQuestions[0],
        selected: i < right ? 0 : i < right + blank ? null : 1,
        flagged: false
      }))}
      timeTaken={timeTaken}
      timedOut={timedOut}
    />
  );
const stat = (name: string) => screen.getByText(name).nextSibling!.textContent;

describe('Stats', () => {
  it('shows the points, score, time and blanks', () => {
    setup({ total: 3, right: 2, blank: 1, timeTaken: 3725000 });
    expect(screen.getByText('din 3 puncte')).toHaveTextContent('2 din 3 puncte');
    expect(stat('Scor')).toBe('66,67%');
    expect(stat('Timp folosit')).toBe('1 h 2 min 5 s');
    expect(stat('Fără răspuns')).toBe('1');
  });

  it('passes from 28 of 40 points, like the exam', () => {
    setup({ total: 40, right: 28 });
    expect(screen.getByRole('heading', { name: 'Admis' })).toBeInTheDocument();
    expect(screen.getByText('Ai trecut pragul de 28 de puncte.')).toBeInTheDocument();
  });

  it('fails below that and says how much was missing', () => {
    setup({ total: 40, right: 27 });
    expect(screen.getByRole('heading', { name: 'Respins' })).toBeInTheDocument();
    expect(screen.getByText('Îți mai trebuia 1 punct ca să ajungi la pragul de 28.')).toBeInTheDocument();
  });

  it('explains a test cut short by the clock', () => {
    setup({ total: 1, right: 0, timedOut: true });
    expect(screen.getByText(/Timpul a expirat/)).toBeInTheDocument();
  });
});
