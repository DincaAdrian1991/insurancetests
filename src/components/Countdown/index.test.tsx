import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Countdown from './index';
import useCountdown from './useCountdown';
import { waitSeconds } from '../../testUtils';

describe('Countdown', () => {
  it('shows the time left, with hours only when there are any', () => {
    const { rerender } = render(<Countdown remaining={3725} total={7200} />);
    expect(screen.getByRole('timer')).toHaveTextContent('1:02:05');

    rerender(<Countdown remaining={125} total={130} />);
    expect(screen.getByRole('timer')).toHaveTextContent('02:05');
  });

  it.each([
    [2400, 601, ''], [2400, 600, 'Ultimele 10 minute'], [2400, 60, 'Ultimul minut'],
    [600, 180, 'Ultimele 3 minute'], [60, 60, ''], [60, 10, 'Ultimele 10 secunde'],
    [10800, 2700, 'Ultimele 45 de minute']
  ])('in a test of %i s with %i s left warns "%s"', (total, remaining, warning) => {
    render(<Countdown remaining={remaining} total={total} />);
    expect(screen.getByRole('status')).toHaveTextContent(new RegExp(`^${warning}$`));
  });

  it('can hide the clock but keeps the warnings', () => {
    render(<Countdown remaining={60} total={2400} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ascunde timpul' }));
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Ultimul minut');

    fireEvent.click(screen.getByRole('button', { name: 'Arată timpul' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
  });
});

describe('useCountdown', () => {
  let timeTaken: () => number;
  const Clock = ({ onExpire }: { onExpire: () => void }) => {
    const countdown = useCountdown(5, onExpire);
    timeTaken = countdown.timeTaken;
    return <p>{countdown.remaining}</p>;
  };

  beforeEach(() => void vi.useFakeTimers());

  it('counts down and expires exactly once', () => {
    const onExpire = vi.fn();
    render(<Clock onExpire={onExpire} />);

    waitSeconds(4);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(timeTaken()).toBe(4000);
    expect(onExpire).not.toHaveBeenCalled();

    waitSeconds(10);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(timeTaken()).toBe(5000);
  });

  it('gives no extra time when the browser slows timers down in a background tab', () => {
    const onExpire = vi.fn();
    render(<Clock onExpire={onExpire} />);

    // An hour passes with a single tick at the end of it.
    vi.setSystemTime(Date.now() + 3600000);
    act(() => void vi.advanceTimersByTime(250));
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('stops ticking after it is removed', () => {
    const { unmount } = render(<Clock onExpire={vi.fn()} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
