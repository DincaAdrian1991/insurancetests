import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

import AnswerSheet, { type Cell } from '../AnswerSheet';
import Legend from '../AnswerSheet/Legend';
import Countdown from '../Countdown';
import useCountdown from '../Countdown/useCountdown';
import Dialog from '../Dialog';
import Icon from '../Icon';
import FinishDialog from './FinishDialog';
import { optionLetter, optionText } from '../../utils';
import type { QuestionResult, QuizResult, QuizSettings } from '../../types';
import './styles.css';

interface QuizProps extends QuizSettings {
  endQuiz: (result: QuizResult) => void;
}

interface Entry extends QuestionResult {
  seen: boolean;
}

const toCell = ({ selected, flagged, seen }: Entry): Cell => {
  if (selected !== null) return { state: 'answered', letter: optionLetter(selected), flagged };
  return { state: seen ? 'seen' : 'new', flagged };
};

const Quiz = ({ questions, seconds, linear, endQuiz }: QuizProps) => {
  const [index, setIndex] = useState(0);
  const [entries, setEntries] = useState<Entry[]>(() =>
    questions.map((question, i) => ({ question, selected: null, flagged: false, seen: i === 0 }))
  );
  const [dialog, setDialog] = useState<'sheet' | 'finish' | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const finish = (timedOut: boolean) =>
    endQuiz({
      answers: entries.map(({ question, selected, flagged }) => ({ question, selected, flagged })),
      timeTaken: timeTaken(),
      timedOut
    });

  const { remaining, timeTaken } = useCountdown(seconds, () => finish(true));

  // Starts every question at its text, for the eyes and for screen readers.
  // Before the browser draws it, so that a key pressed right away is not lost.
  useLayoutEffect(() => heading.current?.focus(), [index]);

  // Answers live in memory only, so a reload or a stray Back would lose the test.
  useEffect(() => {
    const askFirst = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', askFirst);
    return () => window.removeEventListener('beforeunload', askFirst);
  }, []);

  const update = (position: number, change: Partial<Entry>) =>
    setEntries(all => all.map((entry, i) => (i === position ? { ...entry, ...change } : entry)));

  const goTo = (position: number) => {
    setDialog(null);
    setIndex(position);
    update(position, { seen: true });
  };

  const { question, selected, flagged } = entries[index];
  const isLast = index === questions.length - 1;
  const answered = entries.filter(entry => entry.selected !== null).length;
  const toggleFlag = () => update(index, { flagged: !flagged });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isLast) goTo(index + 1);
    else if (linear) finish(false);
    else setDialog('finish');
  };

  // Only works while focus is inside the question, so it cannot surprise anyone elsewhere on the page.
  const handleKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === 'm' && !linear) return toggleFlag();

    const position = question.options.findIndex((_, i) => key === optionLetter(i).toLowerCase() || key === `${i + 1}`);
    if (position === -1) return;
    update(index, { selected: position });
    // Moves focus along, so Enter goes to the next question.
    e.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]')[position].focus();
  };

  const sheet = (
    <>
      <AnswerSheet cells={entries.map(toCell)} current={index} onSelect={linear ? undefined : goTo} />
      <Legend
        items={[['answered', 'Cu răspuns'], ['seen', 'Fără răspuns'], ['new', 'Nevăzută']]}
        flagged={!linear}
      />
      <button type="button" className="button quiz__finish" onClick={() => setDialog('finish')}>
        Încheie testul
      </button>
    </>
  );

  return (
    <div className="quiz">
      <header className="quiz__bar">
        <div className="quiz__bar-inner">
          <p className="quiz__position">
            <span className="quiz__position-label">Întrebarea </span><strong>{index + 1}</strong> din {questions.length}
          </p>
          <Countdown remaining={remaining} total={seconds} />
        </div>
        <progress
          className="quiz__progress"
          aria-label="Întrebări cu răspuns"
          value={answered}
          max={questions.length}
        />
      </header>

      <main className="quiz__body">
        <form className="question" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
          <div className="question__tools">
            <p>Alege un răspuns</p>
            {!linear && (
              <button
                type="button"
                className={`button button--quiet flag ${flagged ? 'flag--on' : ''}`}
                aria-pressed={flagged}
                onClick={toggleFlag}
              >
                <Icon name="flag" /> {flagged ? 'Marcată' : 'Marchează'}
              </button>
            )}
          </div>

          <fieldset>
            <legend>
              <h1 ref={heading} tabIndex={-1} className="question__text">
                <span className="visually-hidden">Întrebarea {index + 1} din {questions.length}: </span>
                {question.question}
              </h1>
            </legend>
            {question.options.map((option, i) => (
              <label key={`${question.id}-${i}`} className={`option ${selected === i ? 'option--on' : ''}`}>
                <input
                  type="radio"
                  name="answer"
                  className="visually-hidden"
                  checked={selected === i}
                  onChange={() => update(index, { selected: i })}
                />
                <span className="option__letter">{optionLetter(i)}</span>
                <span className="option__text">{optionText(option.text)}</span>
              </label>
            ))}
          </fieldset>

          <div className="quiz__nav">
            {!linear && (
              <button type="button" className="button" disabled={index === 0} onClick={() => goTo(index - 1)}>
                <Icon name="back" /> <span>Înapoi</span>
              </button>
            )}
            <button
              type="button"
              className="button quiz__open-sheet"
              aria-label={`Formular de răspuns, ${answered} din ${questions.length} completate`}
              onClick={() => setDialog('sheet')}
            >
              <Icon name="sheet" /> {answered}/{questions.length}
            </button>
            <button type="submit" className="button button--primary" disabled={linear && selected === null}>
              {isLast ? 'Încheie testul' : <>Următoarea <Icon name="next" /></>}
            </button>
          </div>
          <p className="question__keys">
            Din tastatură: {question.options.map((_, i) => <Fragment key={i}><kbd>{optionLetter(i)}</kbd> </Fragment>)}
            alege răspunsul, <kbd>Enter</kbd> trece mai departe
            {!linear && <>, <kbd>M</kbd> marchează</>}.
          </p>
        </form>

        <aside className="quiz__sheet" aria-label="Formular de răspuns">
          <div className="quiz__sheet-header">
            <h2>Formular de răspuns</h2>
            <p>{answered} din {questions.length}</p>
          </div>
          {sheet}
        </aside>
      </main>

      {dialog === 'sheet' && (
        <Dialog title="Formular de răspuns" onClose={() => setDialog(open => (open === 'sheet' ? null : open))}>
          {sheet}
        </Dialog>
      )}
      {dialog === 'finish' && (
        <FinishDialog
          answers={entries}
          onSelect={linear ? undefined : goTo}
          onFinish={() => finish(false)}
          onClose={() => setDialog(open => (open === 'finish' ? null : open))}
        />
      )}
    </div>
  );
};

export default Quiz;
