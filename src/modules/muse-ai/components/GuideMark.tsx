import React from 'react';

/**
 * MUSE's mark in the museum's Guide family: an ink square with the letter in the background
 * colour. Decorative — the name is always written next to it.
 */
export const GuideMark: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => (
  <span className={`muse-mark muse-mark--${size}`} aria-hidden="true">
    M
  </span>
);
