import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { calculateGrade, calculateScore, countOf, formatDuration, outcomeOf, passPoints } from '../../utils';
import type { QuizResult } from '../../types';

interface StatsProps extends QuizResult {
  /** What to do next. */
  children?: ReactNode;
}

const Stats = ({ answers, timeTaken, timedOut, children }: StatsProps) => {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const total = answers.length;
  const points = answers.filter(answer => outcomeOf(answer) === 'right').length;
  const blank = answers.filter(({ selected }) => selected === null).length;
  const needed = passPoints(total);
  const passed = points >= needed;
  const score = calculateScore(total, points);

  return (
    <section className={`stats ${passed ? 'stats--passed' : 'stats--failed'}`}>
      {timedOut && (
        <p className="stats__notice">Timpul a expirat. Am punctat răspunsurile date până atunci.</p>
      )}
      <h1 ref={heading} tabIndex={-1}>{passed ? 'Admis' : 'Respins'}</h1>
      <p className="stats__points">
        <strong>{points}</strong> din {countOf(total, 'punct', 'puncte')}
      </p>

      <div
        className="stats__scale"
        style={{ '--score': `${score}%`, '--needed': `${(needed / total) * 100}%` } as CSSProperties}
        aria-hidden="true"
      >
        <span className="stats__fill" />
        <span className="stats__mark" />
      </div>
      <p className="stats__verdict">
        {passed
          ? `Ai trecut pragul de ${countOf(needed, 'punct', 'puncte')}.`
          : `Îți mai ${needed - points === 1 ? 'trebuia' : 'trebuiau'} ${countOf(needed - points, 'punct', 'puncte')} ca să ajungi la pragul de ${needed}.`}
      </p>

      <dl className="stats__list">
        <div><dt>Scor</dt><dd>{score.toLocaleString('ro')}%</dd></div>
        <div><dt>Calificativ</dt><dd>{calculateGrade(score)}</dd></div>
        <div><dt>Timp folosit</dt><dd>{formatDuration(timeTaken)}</dd></div>
        <div><dt>Fără răspuns</dt><dd>{blank}</dd></div>
      </dl>
      <div className="stats__actions">{children}</div>
    </section>
  );
};

export default Stats;
