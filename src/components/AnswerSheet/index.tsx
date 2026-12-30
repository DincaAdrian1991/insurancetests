import { useRef, type KeyboardEvent } from 'react';

import './styles.css';

export type CellState = 'new' | 'seen' | 'answered' | 'right' | 'wrong' | 'blank';

export interface Cell {
  state: CellState;
  /** Letter of the chosen option. */
  letter?: string;
  flagged?: boolean;
}

interface AnswerSheetProps {
  cells: Cell[];
  /** Position of the question on screen. */
  current?: number;
  /** Makes the boxes clickable. */
  onSelect?: (index: number) => void;
}

const STATE_LABELS: Record<CellState, string> = {
  new: 'nevăzută',
  seen: 'fără răspuns',
  answered: 'răspuns',
  right: 'corect, răspuns',
  wrong: 'greșit, răspuns',
  blank: 'fără răspuns'
};

const describe = ({ state, letter, flagged }: Cell, index: number) =>
  [
    `Întrebarea ${index + 1}`,
    letter ? `${STATE_LABELS[state]} ${letter}` : STATE_LABELS[state],
    flagged && 'marcată'
  ].filter(Boolean).join(', ');

/** The numbered boxes of a paper answer form, one per question. */
const AnswerSheet = ({ cells, current, onSelect }: AnswerSheetProps) => {
  const grid = useRef<HTMLDivElement>(null);

  // One Tab stop for the whole sheet, arrows inside it, so Tab does not take 40 presses to get past.
  const handleKeyDown = (e: KeyboardEvent) => {
    const boxes = [...grid.current!.querySelectorAll('button')];
    const from = boxes.indexOf(e.target as HTMLButtonElement);
    const columns = boxes.filter(box => box.offsetTop === boxes[0].offsetTop).length;
    const to = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from - columns,
      ArrowDown: from + columns,
      Home: 0,
      End: boxes.length - 1
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    boxes[to]?.focus();
  };

  const contents = cells.map((cell, i) => {
    const className = [
      'cell',
      `cell--${cell.state}`,
      cell.flagged && 'cell--flagged',
      i === current && 'cell--current'
    ].filter(Boolean).join(' ');
    const inner = (
      <>
        <span className="cell__number">{i + 1}</span>
        <span className="cell__letter">{cell.letter}</span>
      </>
    );

    return onSelect ? (
      <button
        key={i}
        type="button"
        className={className}
        tabIndex={i === (current ?? 0) ? 0 : -1}
        aria-label={describe(cell, i)}
        aria-current={i === current ? 'step' : undefined}
        onClick={() => onSelect(i)}
      >
        {inner}
      </button>
    ) : (
      <span
        key={i}
        className={className}
        role="listitem"
        aria-label={describe(cell, i)}
        aria-current={i === current ? 'step' : undefined}
      >
        {inner}
      </span>
    );
  });

  return onSelect ? (
    <div ref={grid} className="sheet" role="toolbar" aria-label="Întrebări" onKeyDown={handleKeyDown}>
      {contents}
    </div>
  ) : (
    <div className="sheet" role="list" aria-label="Întrebări">{contents}</div>
  );
};

export default AnswerSheet;
