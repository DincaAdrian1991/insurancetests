import Icon from '../Icon';
import { isRightOption, optionLetter, optionText, outcomeOf, type Outcome } from '../../utils';
import type { QuestionResult } from '../../types';

export type Filter = 'all' | Outcome;

interface ReviewProps {
  answers: QuestionResult[];
  filter: Filter;
  onFilter: (filter: Filter) => void;
}

const FILTERS: [Filter, string][] = [
  ['all', 'Toate'],
  ['wrong', 'Greșite'],
  ['blank', 'Fără răspuns'],
  ['right', 'Corecte']
];

const OUTCOME_LABELS: Record<Outcome, string> = {
  right: 'Corect',
  wrong: 'Greșit',
  blank: 'Fără răspuns'
};

const Review = ({ answers, filter, onFilter }: ReviewProps) => {
  const items = answers.map((answer, index) => ({ ...answer, index, outcome: outcomeOf(answer) }));
  const matching = (name: Filter) => items.filter(({ outcome }) => name === 'all' || outcome === name);

  return (
    <section className="review" aria-labelledby="review-title">
      <h2 id="review-title">Răspunsuri</h2>
      <div className="review__filters" role="group" aria-label="Arată întrebările">
        {FILTERS.map(([name, label]) => {
          const count = matching(name).length;
          return (
            <button
              key={name}
              type="button"
              className="button"
              aria-pressed={filter === name}
              disabled={count === 0}
              onClick={() => onFilter(name)}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      <ol className="review__list">
        {matching(filter).map(({ question, selected, outcome, index }) => (
          <li key={index} id={`review-${index}`} tabIndex={-1} className="review__item">
            <p className="review__meta">
              Întrebarea {index + 1}
              <span className={`tag tag--${outcome}`}>{OUTCOME_LABELS[outcome]}</span>
            </p>
            <h3>{question.question}</h3>
            <ul>
              {question.options.map((option, i) => {
                const right = isRightOption(question, i);
                const chosen = selected === i;
                const state = right ? 'right' : chosen ? 'wrong' : 'other';
                return (
                  <li key={i} className={`answer answer--${state}`}>
                    <span className="answer__letter">{optionLetter(i)}</span>
                    <span>
                      {optionText(option.text)}
                      {(right || chosen) && (
                        <span className="answer__note">
                          <Icon name={right ? 'right' : 'wrong'} />
                          {[chosen && 'Răspunsul tău', right && 'Răspuns corect'].filter(Boolean).join(', ')}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Review;
