// Plain SVG, not emoji: an emoji's look depends on the OS/browser font (often missing entirely on a
// server's headless Chromium, rendering as a blank box) and Sky Airlines has no say over its style.

export const airplaneIcon = (size: number, color: string): string =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M5 9L22 2L15 22L11 13L2 12Z"/></svg>`;

export const shieldIcon = (size: number, color: string): string =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="1.6" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z"/></svg>`;
