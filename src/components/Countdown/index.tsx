import { useState } from 'react';

import Icon from '../Icon';
import { countOf, formatClock } from '../../utils';
import './styles.css';

interface CountdownProps {
  /** Seconds left. */
  remaining: number;
  /** Seconds the test started with. */
  total: number;
}

// The last quarter matches the ISF rule of announcing the last 10 of the 40 minutes.
const warningTimes = (total: number) => ({
  low: total >= 180 ? Math.max(60, Math.round(total / 240) * 60) : 0,
  critical: Math.min(60, Math.max(10, Math.round(total / 100) * 10))
});

const lastStretch = (seconds: number) => {
  if (seconds < 60) return `Ultimele ${countOf(seconds, 'secundă', 'secunde')}`;
  return seconds === 60 ? 'Ultimul minut' : `Ultimele ${countOf(seconds / 60, 'minut', 'minute')}`;
};

const Countdown = ({ remaining, total }: CountdownProps) => {
  const [hidden, setHidden] = useState(false);
  const { low, critical } = warningTimes(total);

  let level = 'normal';
  let warning = '';
  if (remaining <= critical) {
    level = 'critical';
    warning = lastStretch(critical);
  } else if (remaining <= low) {
    level = 'low';
    warning = lastStretch(low);
  }

  return (
    <div className={`countdown countdown--${level}`}>
      <span className="countdown__warning" role="status">{warning}</span>
      {!hidden && (
        <span className="countdown__clock" role="timer" aria-label="Timp rămas">
          {formatClock(remaining)}
        </span>
      )}
      <button
        type="button"
        className="button button--quiet button--icon"
        aria-label={hidden ? 'Arată timpul' : 'Ascunde timpul'}
        title={hidden ? 'Arată timpul' : 'Ascunde timpul'}
        onClick={() => setHidden(!hidden)}
      >
        <Icon name={hidden ? 'clock' : 'hide'} />
      </button>
    </div>
  );
};

export default Countdown;
