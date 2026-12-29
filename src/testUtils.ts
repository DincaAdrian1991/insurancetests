import { act } from '@testing-library/react';
import { vi } from 'vitest';

import type { Question } from './types';

const options = [
  { id: 'a', text: 'a) first' },
  { id: 'b', text: 'b) second' }
];

// The right answer is "a" for the first question and "b" for the second.
export const testQuestions: Question[] = [
  { id: 1, question: 'What is a premium?', options, answers: [options[0]] },
  { id: 2, question: 'What is a deductible?', options, answers: [options[1]] }
];

// Moves fake timers forward one second at a time, because the countdown only
// schedules its next tick after re-rendering.
export const waitSeconds = (seconds: number) => {
  for (let i = 0; i < seconds; i++) act(() => void vi.advanceTimersByTime(1000));
};
