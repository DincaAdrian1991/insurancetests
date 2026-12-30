import Dialog from '../Dialog';
import { countOf } from '../../utils';
import type { QuestionResult } from '../../types';

interface FinishDialogProps {
  answers: QuestionResult[];
  /** Opens a question. Left out when the test does not allow going back. */
  onSelect?: (index: number) => void;
  onFinish: () => void;
  onClose: () => void;
}

const FinishDialog = ({ answers, onSelect, onFinish, onClose }: FinishDialogProps) => {
  const positions = (matches: (answer: QuestionResult) => boolean) =>
    answers.flatMap((answer, i) => (matches(answer) ? [i] : []));
  const blank = positions(({ selected }) => selected === null);
  const flagged = positions(answer => answer.flagged);
  const complete = blank.length === 0;

  const list = (label: string, indexes: number[]) =>
    onSelect && indexes.length > 0 && (
      <div className="finish__list">
        <h3>{label}</h3>
        {indexes.map(i => (
          <button key={i} type="button" className="button" aria-label={`Întrebarea ${i + 1}`} onClick={() => onSelect(i)}>
            {i + 1}
          </button>
        ))}
      </div>
    );

  return (
    <Dialog title="Închei testul?" onClose={onClose}>
      <p>
        {complete
          ? 'Ai răspuns la toate întrebările.'
          : `Ai ${countOf(blank.length, 'întrebare', 'întrebări')} fără răspuns, care nu ${blank.length === 1 ? 'aduce' : 'aduc'} puncte.`}{' '}
        După ce închei, nu mai poți schimba nimic.
      </p>
      {list('Fără răspuns', blank)}
      {list('Marcate', flagged)}
      <div className="finish__actions">
        {/* Highlights the safer choice while there is something left to answer. */}
        <button type="button" className={`button ${complete ? '' : 'button--primary'}`} onClick={onClose}>
          Înapoi la test
        </button>
        <button type="button" className={`button ${complete ? 'button--primary' : ''}`} onClick={onFinish}>
          Încheie testul
        </button>
      </div>
    </Dialog>
  );
};

export default FinishDialog;
