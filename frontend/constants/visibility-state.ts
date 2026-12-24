export const VisibilityState = {
  VISIBLE: 'visible',
  HIDDEN: 'hidden',
} as const satisfies Record<string, DocumentVisibilityState>;
export type VisibilityState = (typeof VisibilityState)[keyof typeof VisibilityState];
