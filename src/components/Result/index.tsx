import { useState } from 'react';

import AnswerSheet from '../AnswerSheet';
import Legend from '../AnswerSheet/Legend';
import Review, { type Filter } from './Review';
import Stats from './Stats';
import { optionLetter, outcomeOf } from '../../utils';
import type { QuizResult, QuizSettings } from '../../types';
import './styles.css';

interface ResultProps extends QuizResult {
  startQuiz: (settings: QuizSettings) => void;
  goHome: () => void;
}

const Result = ({ answers, timeTaken, timedOut, startQuiz, goHome }: ResultProps) => {
  const outcomes = answers.map(outcomeOf);
  const missed = answers.filter((_, i) => outcomes[i] !== 'right').map(({ question }) => question);
  // Opens on the mistakes, which are what there is to learn from.
  const [filter, setFilter] = useState<Filter>(outcomes.includes('wrong') ? 'wrong' : 'all');

  const showQuestion = (index: number) => {
    if (filter !== 'all' && filter !== outcomes[index]) setFilter('all');
    // Waits for the list to be drawn, in case the filter just changed.
    setTimeout(() => document.getElementById(`review-${index}`)?.focus());
  };

  return (
    <div className="page result">
      <Stats answers={answers} timeTaken={timeTaken} timedOut={timedOut}>
        {missed.length > 0 && (
          <button
            type="button"
            className="button button--primary button--large"
            onClick={() => startQuiz({ questions: missed, seconds: missed.length * 60, linear: false })}
          >
            Repetă întrebările ratate ({missed.length})
          </button>
        )}
        <button
          type="button"
          className={`button button--large ${missed.length === 0 ? 'button--primary' : ''}`}
          onClick={goHome}
        >
          Test nou
        </button>
      </Stats>

      <aside className="result__sheet" aria-label="Formularul tău">
        <h2>Formularul tău</h2>
        <AnswerSheet
          cells={answers.map(({ selected, flagged }, i) => ({
            state: outcomes[i],
            letter: selected === null ? undefined : optionLetter(selected),
            flagged
          }))}
          onSelect={showQuestion}
        />
        <Legend
          items={[['right', 'Corect'], ['wrong', 'Greșit'], ['blank', 'Fără răspuns']]}
          flagged={answers.some(({ flagged }) => flagged)}
        />
      </aside>

      <Review answers={answers} filter={filter} onFilter={setFilter} />
    </div>
  );
};

export default Result;
