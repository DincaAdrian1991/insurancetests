const PATHS = {
  back: 'M19 12H5m6-6-6 6 6 6',
  next: 'M5 12h14m-6-6 6 6-6 6',
  flag: 'M6 21V4m0 0h11l-2.5 4L17 12H6',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  hide: 'm4 4 16 16M10 6.3A9.5 9.5 0 0 1 21 12a11 11 0 0 1-2.3 3M6.3 7.7A11.5 11.5 0 0 0 3 12a9.7 9.7 0 0 0 12.7 5.3M10 10a3 3 0 0 0 4 4',
  sheet: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  right: 'm5 12.5 4.5 4.5L19 7.5',
  wrong: 'm6.5 6.5 11 11m0-11-11 11',
  close: 'm6 6 12 12M18 6 6 18'
};

export type IconName = keyof typeof PATHS;

/** Decorative: whatever contains it must carry the text or label. */
const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

export default Icon;
