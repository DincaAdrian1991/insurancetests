import { describe, expect, it } from 'vitest';

import { calculateGrade, countOf, isRightOption, optionText, passPoints } from './index';
import data from './finalData';

describe('utils', () => {
  it.each([
    [100, 'A+'], [97, 'A+'], [96.9, 'A'], [93, 'A'], [92, 'A-'], [90, 'A-'],
    [89, 'B+'], [87, 'B+'], [86, 'B'], [83, 'B'], [82, 'B-'], [80, 'B-'],
    [79, 'C+'], [77, 'C+'], [76, 'C'], [73, 'C'], [72, 'C-'], [70, 'C-'],
    [69, 'D+'], [67, 'D+'], [66, 'D'], [63, 'D'], [62, 'D-'], [60, 'D-'],
    [59.9, 'F'], [0, 'F']
  ])('grades %d%% as %s', (score, grade) => expect(calculateGrade(score)).toBe(grade));

  it.each([[40, 28], [10, 7], [3, 3], [1, 1], [50, 35]])('needs, out of %i, %i to pass', (total, needed) =>
    expect(passPoints(total)).toBe(needed)
  );

  it.each([[1, '1 punct'], [2, '2 puncte'], [19, '19 puncte'], [20, '20 de puncte'], [101, '101 puncte'], [604, '604 puncte']])(
    'counts %i in Romanian',
    (count, text) => expect(countOf(count, 'punct', 'puncte')).toBe(text)
  );

  it('drops only the letter the question bank puts in front', () => {
    expect(optionText('b) riscuri (naturale)')).toBe('riscuri (naturale)');
    expect(optionText('fără literă')).toBe('fără literă');
  });

  it('has a right option for every question in the bank', () => {
    expect(data.filter(q => !q.options.some((_, i) => isRightOption(q, i)))).toEqual([]);
  });

  it('does not accept a wrong option that repeats the id of the right one', () => {
    const question = data.find(q => q.id === 124)!;
    expect(question.options.filter(o => o.id === question.answers[0].id)).toHaveLength(2);
    expect(question.options.filter((_, i) => isRightOption(question, i))).toHaveLength(1);
  });
});
