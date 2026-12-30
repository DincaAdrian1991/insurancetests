import type { CellState } from './index';

interface LegendProps {
  items: [state: CellState, label: string][];
  flagged: boolean;
}

/** Explains the boxes of an answer sheet to whoever sees them; each box also has a label. */
const Legend = ({ items, flagged }: LegendProps) => (
  <ul className="legend" aria-hidden="true">
    {items.map(([state, label]) => (
      <li key={state}><span className={`cell cell--${state}`} /> {label}</li>
    ))}
    {flagged && <li><span className="cell cell--new cell--flagged" /> Marcată</li>}
  </ul>
);

export default Legend;
