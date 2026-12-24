export type Tone = 'success' | 'warning' | 'danger' | 'neutral';

// One meaning per colour, everywhere: green is settled, orange is under way, red needs someone.
export const TONE_CLASS: Record<Tone, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-destructive/30 bg-destructive/10 text-destructive',
  neutral: 'border-border bg-muted text-muted-foreground',
};
