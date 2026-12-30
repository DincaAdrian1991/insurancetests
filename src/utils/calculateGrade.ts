const GRADES: [minimum: number, grade: string][] = [
  [97, 'A+'], [93, 'A'], [90, 'A-'],
  [87, 'B+'], [83, 'B'], [80, 'B-'],
  [77, 'C+'], [73, 'C'], [70, 'C-'],
  [67, 'D+'], [63, 'D'], [60, 'D-']
];

const calculateGrade = (score: number): string =>
  GRADES.find(([minimum]) => score >= minimum)?.[1] ?? 'F';

export default calculateGrade;
