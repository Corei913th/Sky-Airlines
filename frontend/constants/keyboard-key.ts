export const KeyboardKey = {
  ESCAPE: 'Escape',
} as const;
export type KeyboardKey = (typeof KeyboardKey)[keyof typeof KeyboardKey];
