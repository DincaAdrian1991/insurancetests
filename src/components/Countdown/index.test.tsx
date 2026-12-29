import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Countdown from './index';
import { waitSeconds } from '../../testUtils';

const shownTime = () => screen.getAllByRole('button').slice(0, 3).map(b => b.textContent).join(':');

describe('Countdown', () => {
  beforeEach(() => void vi.useFakeTimers());

  it('shows hours, minutes and seconds', () => {
    render(<Countdown countdownTime={3725} timeOver={vi.fn()} setTimeTaken={vi.fn()} />);
    expect(shownTime()).toBe('01:02:05');
  });

  it('counts down every second and reports the time taken', () => {
    const setTimeTaken = vi.fn();
    render(<Countdown countdownTime={61} timeOver={vi.fn()} setTimeTaken={setTimeTaken} />);

    waitSeconds(2);
    expect(shownTime()).toBe('00:00:59');
    expect(setTimeTaken).toHaveBeenLastCalledWith(2000);
  });

  it('shows a popup when time runs out, then ends the quiz when it closes', () => {
    const timeOver = vi.fn();
    render(<Countdown countdownTime={2} timeOver={timeOver} setTimeTaken={vi.fn()} />);

    waitSeconds(2);
    expect(shownTime()).toBe('00:00:00');
    expect(screen.queryByText(`Your Time's Up`)).not.toBeInTheDocument();

    waitSeconds(1);
    expect(screen.getByText(`Your Time's Up`)).toBeInTheDocument();
    expect(timeOver).not.toHaveBeenCalled();

    waitSeconds(6);
    expect(timeOver).toHaveBeenCalledTimes(1);
    expect(timeOver).toHaveBeenCalledWith(2000);
  });

  it('stops ticking after it is removed', () => {
    const { unmount } = render(<Countdown countdownTime={10} timeOver={vi.fn()} setTimeTaken={vi.fn()} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
