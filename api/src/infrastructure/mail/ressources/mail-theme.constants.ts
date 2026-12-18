/**
 * Centralized design tokens for all outgoing emails.
 */
export const MAIL_THEME = {
  COLORS: {
    PRIMARY: '#0b1b3a', // Brand Navy
    PRIMARY_DARK: '#061126', // Deep Navy
    SECONDARY: '#0b1b3a', // Navy Heading
    BACKGROUND: '#f4f6fb', // Cool Slate Background
    SURFACE: '#ffffff', // Pure White
    SURFACE_SUNKEN: '#eef2f8', // Soft Navy Tint
    TEXT_MAIN: '#0b1b3a', // Navy Text
    TEXT_BODY: '#475569', // Slate Body Text
    TEXT_ON_PRIMARY: '#ffffff', // White on Navy
    BORDER: '#e2e8f0', // Subtle Slate Border
    ERROR: '#dc2626', // Status Red
    ERROR_LIGHT: '#fef2f2', // Status Red Background
  },
  TYPOGRAPHY: {
    FONT_FAMILY: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    TRACKING_HEADLINE: '-0.02em',
    TRACKING_BODY: '-0.01em',
    TRACKING_LABEL: '0.05em',
  },
  SPACING: {
    DEFAULT: '40px',
    COMPACT: '24px',
  },
  RADIUS: {
    DEFAULT: '12px',
    PILL: '24px',
  },
} as const;
