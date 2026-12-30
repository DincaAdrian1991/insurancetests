import { useState, type FormEvent } from 'react';
import { sampleSize } from 'lodash';

import data from '../../utils/finalData';
import { countOf, passPoints } from '../../utils';
import { EXAM, MAX_MINUTES, MAX_QUESTIONS } from '../../constants';
import type { QuizSettings } from '../../types';
import AnswerSheet, { type Cell } from '../AnswerSheet';
import NumberField from './NumberField';
import './styles.css';

interface MainProps {
  startQuiz: (settings: QuizSettings) => void;
}

const EMPTY_CELL: Cell = { state: 'new' };

const isBetween = (value: number, max: number) => Number.isInteger(value) && value >= 1 && value <= max;

const Main = ({ startQuiz }: MainProps) => {
  const [mode, setMode] = useState<'exam' | 'practice'>('exam');
  const [questionsInput, setQuestionsInput] = useState('10');
  const [minutesInput, setMinutesInput] = useState('10');
  const [minutesChosen, setMinutesChosen] = useState(false);
  const [linear, setLinear] = useState(false);
  // Waits until a field is left or the form is sent, so a half-typed number is not called wrong.
  const [showErrors, setShowErrors] = useState(false);

  const { questions, minutes } =
    mode === 'exam' ? EXAM : { questions: Number(questionsInput), minutes: Number(minutesInput) };

  const questionsValid = isBetween(questions, MAX_QUESTIONS);
  const minutesValid = isBetween(minutes, MAX_MINUTES);

  const handleQuestionsChange = (value: string) => {
    setQuestionsInput(value);
    // One minute per question, as in the exam, until the user picks a time.
    if (!minutesChosen && isBetween(Number(value), MAX_QUESTIONS)) setMinutesInput(value);
  };

  const handleMinutesChange = (value: string) => {
    setMinutesInput(value);
    setMinutesChosen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!questionsValid || !minutesValid) {
      setShowErrors(true);
      e.currentTarget.querySelector<HTMLElement>('input:invalid')?.focus();
      return;
    }
    startQuiz({ questions: sampleSize(data, questions), seconds: minutes * 60, linear });
  };

  return (
    <div className="page home">
      <form className="home__form" onSubmit={handleSubmit} noValidate>
        <h1>Înveți la asigurări cu Dincutz</h1>
        <p className="home__intro">
          {countOf(data.length, 'întrebare', 'întrebări')} grilă din asigurări. Rezolvi un test cu
          limită de timp, apoi vezi răspunsul corect la fiecare întrebare.
        </p>

        <fieldset className="home__modes">
          <legend>Alege testul</legend>
          <label className={`choice ${mode === 'exam' ? 'choice--on' : ''}`}>
            <input type="radio" name="mode" checked={mode === 'exam'} onChange={() => setMode('exam')} />
            <span>
              <strong>Simulare de examen</strong>
              <span className="choice__detail">
                {countOf(EXAM.questions, 'întrebare', 'întrebări')} în {countOf(EXAM.minutes, 'minut', 'minute')},
                ca la examenul ISF
              </span>
            </span>
          </label>
          <label className={`choice ${mode === 'practice' ? 'choice--on' : ''}`}>
            <input type="radio" name="mode" checked={mode === 'practice'} onChange={() => setMode('practice')} />
            <span>
              <strong>Exersare</strong>
              <span className="choice__detail">Alegi câte întrebări vrei și cât timp ai</span>
            </span>
          </label>
        </fieldset>

        {mode === 'practice' && (
          <div className="home__numbers" onBlur={() => setShowErrors(!questionsValid || !minutesValid)}>
            <NumberField
              label="Număr de întrebări"
              max={MAX_QUESTIONS}
              value={questionsInput}
              showError={showErrors && !questionsValid}
              onChange={handleQuestionsChange}
            />
            <NumberField
              label="Timp, în minute"
              max={MAX_MINUTES}
              value={minutesInput}
              showError={showErrors && !minutesValid}
              onChange={handleMinutesChange}
            />
          </div>
        )}

        <label className="home__linear">
          <input type="checkbox" checked={linear} onChange={e => setLinear(e.target.checked)} />
          <span>
            Fără revenire la întrebări
            <span className="choice__detail">
              Ca la examenul online: după ce treci mai departe, nu te mai poți întoarce
            </span>
          </span>
        </label>

        <div className="home__start">
          <button type="submit" className="button button--primary button--large">Începe testul</button>
          {questionsValid && (
            <p>
              Promovezi cu {countOf(passPoints(questions), 'răspuns corect', 'răspunsuri corecte')} din {questions}
            </p>
          )}
        </div>
      </form>

      {questionsValid && (
        <div className="home__preview" aria-hidden="true">
          <p>Formular de răspuns</p>
          <AnswerSheet cells={Array<Cell>(questions).fill(EMPTY_CELL)} />
        </div>
      )}
    </div>
  );
};

export default Main;
