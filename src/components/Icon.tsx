import type { IconName } from '../content/types';

type UiIcon =
  | 'home' | 'grid' | 'flask' | 'repeat' | 'book' | 'chart' | 'check' | 'x' | 'arrow-right'
  | 'arrow-left' | 'clock' | 'play' | 'bookmark' | 'menu' | 'alert' | 'info' | 'bulb'
  | 'flag' | 'trophy' | 'download' | 'upload' | 'trash' | 'chevron-down' | 'command'
  | 'layers' | 'eye' | 'wrench' | 'zap' | 'external' | 'reset';

export type AnyIcon = IconName | UiIcon;

const paths: Record<AnyIcon, string> = {
  shield: 'M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6l8-3z M9 12l2 2 4-4',
  network: 'M12 3v4 M5 17v-3h14v3 M12 7v7 M3 17h4v4H3z M10 17h4v4h-4z M17 17h4v4h-4z M9 3h6v4H9z',
  key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2 M13.2 10.8L21 3 M17 7l2 2 M19 5l2 2',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9 M12 3C9.5 5.7 8.2 8.7 8.2 12s1.3 6.3 3.8 9',
  terminal: 'M4 5h16v14H4z M7 9l3 3-3 3 M12 15h5',
  windows: 'M3 5.5l7.5-1v7H3z M12.5 4.2L21 3v8.5h-8.5z M3 12.5h7.5v7L3 18.5z M12.5 12.5H21V21l-8.5-1.2z',
  cloud: 'M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z',
  car: 'M5 16H3v-3l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v3h-2 M5 16a2 2 0 1 0 4 0 2 2 0 0 0-4 0z M15 16a2 2 0 1 0 4 0 2 2 0 0 0-4 0z M9 16h6 M4.5 12h15',
  chip: 'M7 7h10v10H7z M10 10h4v4h-4z M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4',
  factory: 'M3 21V10l5 3V10l5 3V5h3l1 6h4v10z M7 17h2 M12 17h2 M17 17h2',
  phone: 'M7 3h10v18H7z M11 18h2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  bug: 'M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z M12 9v9 M4 11h4 M16 11h4 M4 17l4-1 M20 17l-4-1 M5 5l3 3 M19 5l-3 3',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M15.5 15.5L21 21',
  radar: 'M12 12L19 5 M12 3a9 9 0 1 0 9 9 M12 7a5 5 0 1 0 5 5 M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  brain: 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1',
  scale: 'M12 3v18 M7 21h10 M5 7h14 M5 7l-3 7a3 3 0 0 0 6 0z M19 7l-3 7a3 3 0 0 0 6 0z',
  radio: 'M12 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M12 12v9 M8.5 7.5a5 5 0 0 0 0 5 M15.5 7.5a5 5 0 0 1 0 5 M5.5 4.5a9 9 0 0 0 0 11 M18.5 4.5a9 9 0 0 1 0 11',
  code: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
  fire: 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 0 0 6 6z',
  home: 'M3 11l9-8 9 8 M5 10v11h5v-6h4v6h5V10',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  flask: 'M9 3h6 M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3 M7 15h10',
  repeat: 'M17 2l4 4-4 4 M3 12V10a4 4 0 0 1 4-4h14 M7 22l-4-4 4-4 M21 12v2a4 4 0 0 1-4 4H3',
  book: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5',
  chart: 'M3 3v18h18 M7 15l4-4 3 3 6-7',
  check: 'M4 12l5 5L20 6',
  x: 'M6 6l12 12 M18 6L6 18',
  'arrow-right': 'M5 12h14 M13 6l6 6-6 6',
  'arrow-left': 'M19 12H5 M11 6l-6 6 6 6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2',
  play: 'M7 4l13 8-13 8z',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  alert: 'M12 3L2 20h20z M12 9v5 M12 17h.01',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v6 M12 7.5h.01',
  bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  flag: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  trophy: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4a3 3 0 0 0 3 4 M17 6h3a3 3 0 0 1-3 4',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 21h16',
  upload: 'M12 21V9 M7 14l5-5 5 5 M4 3h16',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14',
  'chevron-down': 'M6 9l6 6 6-6',
  command: 'M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
  zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  reset: 'M3 12a9 9 0 1 0 3-6.7 M3 4v5h5',
};

export function Icon({ name, size = 18, className }: { name: AnyIcon; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
