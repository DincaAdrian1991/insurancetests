const split = (seconds: number) => ({
  hours: Math.floor(seconds / 3600),
  minutes: Math.floor(seconds / 60) % 60,
  seconds: seconds % 60
});

const pad = (value: number) => String(value).padStart(2, '0');

/** For a running clock: "09:05", or "1:09:05" from an hour up. */
export const formatClock = (totalSeconds: number): string => {
  const { hours, minutes, seconds } = split(totalSeconds);
  return `${hours ? `${hours}:` : ''}${pad(minutes)}:${pad(seconds)}`;
};

/** For a finished test: "1 h 2 min 5 s", without the empty units in front. */
export const formatDuration = (milliseconds: number): string => {
  const { hours, minutes, seconds } = split(Math.floor(milliseconds / 1000));
  if (hours) return `${hours} h ${minutes} min ${seconds} s`;
  return minutes ? `${minutes} min ${seconds} s` : `${seconds} s`;
};
