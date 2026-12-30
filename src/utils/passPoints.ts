import { PASS_PERCENT } from '../constants';

/** Correct answers needed to pass a test with this many questions. */
const passPoints = (totalQuestions: number): number => Math.ceil((totalQuestions * PASS_PERCENT) / 100);

export default passPoints;
