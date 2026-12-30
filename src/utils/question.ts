import type { Question, QuestionResult } from '../types';

// Options are lettered by position, because a few questions in the bank repeat an option id.
export const optionLetter = (index: number): string => String.fromCharCode(65 + index);

/** The option without the "a) " that the question bank puts in front. */
export const optionText = (text: string): string => text.replace(/^[a-z]\)\s*/, '');

// Compares texts rather than ids for the same reason: a repeated id would accept a wrong option.
export const isRightOption = ({ options, answers }: Question, index: number): boolean =>
  options[index].text === answers[0].text;

export type Outcome = 'right' | 'wrong' | 'blank';

export const outcomeOf = ({ question, selected }: QuestionResult): Outcome => {
  if (selected === null) return 'blank';
  return isRightOption(question, selected) ? 'right' : 'wrong';
};
