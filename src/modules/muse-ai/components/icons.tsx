import React from 'react';

/** Inline SVG icons: no icon font, no dependency, nothing fetched. All are decorative (aria-hidden). */
const PATHS: Record<string, string> = {
  send: 'M4 12l16-8-6 16-3-6-7-2z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  stop: 'M7 7h10v10H7z',
  speaker: 'M4 10v4h4l5 4V6L8 10H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  gauge: 'M4 16a8 8 0 1 1 16 0M12 16l4-6M4 20h16',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M14 6l-6 6 6 6',
  forward: 'M10 6l6 6-6 6',
  route: 'M6 19a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6',
  chevron: 'M6 9l6 6 6-6',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.500 5.600 12 3z',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  simplify: 'M5 7h14M5 12h9M5 17h5',
  open: 'M8 6h10v10M18 6L7 17',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  chat: 'M4 5h16v11H9l-5 4V5z',
  check: 'M5 12l5 5 9-10',
  retry: 'M5 12a7 7 0 1 1 2.2 5.1M5 18v-4h4',
  book: 'M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-4a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h4z',
  plus: 'M12 5v14M5 12h14',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 8h.01M11.5 12h.5v4.5',
  compass: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  future: 'M12 3a9 9 0 1 0 9 9M12 7v5l3 2M16 3h5v5',
};

export const Icon: React.FC<{ name: keyof typeof PATHS | string; size?: number }> = ({ name, size = 18 }) => (
  <svg
    className={`muse-icon${name === 'send' || name === 'back' || name === 'forward' || name === 'open' ? ' muse-icon--dir' : ''}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={PATHS[name]} />
  </svg>
);
